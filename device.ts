import * as N from "expo-notifications";
import * as K from "expo-secure-store";
import { File, Paths } from "expo-file-system";
import * as C from "expo-crypto";
import * as D from "expo-document-picker";
import * as P from "expo-print";
import * as S from "expo-sharing";
import { fromByteArray, toByteArray } from "base64-js";
import { open, seal } from "./vault";
import {
  confirmedTest,
  initial,
  State,
  sync,
  validateSnapshot,
  refreshClock,
} from "./core";
const file = (name: string) => new File(Paths.document, name);
import * as Auth from "expo-local-authentication";
import {
  assertFresh,
  finishReset,
  copies,
  readCopy,
  writeCopy,
  persist,
  recover,
  Store,
} from "./journal";
export async function authenticate(prompt: string) {
  return (await Auth.authenticateAsync({ promptMessage: prompt })).success;
}
const io: Store = {
  exists: (n) => file(n).exists,
  read: (n) => file(n).text(),
  write: (n, v) => file(n).write(v),
  move: (a, b) => file(a).move(file(b)),
  remove: (n) => {
    if (file(n).exists) file(n).delete();
  },
};
export let recovered = false;
const decode = async (v: string) => validateSnapshot(await open(v, key));
export const hasProtection = () => io.exists("protect");
export const rollback = async () => decode(await io.read("protect"));
let key: Uint8Array;
const completeReset = () =>
  finishReset(io, async (text) => {
    const state = await decode(text);
    return JSON.stringify(state) === JSON.stringify({ ...initial, schema: 2 });
  });
function clearExportCache() {
  for (const name of ["MediTime.mt", "report.csv", "report.json"]) {
    const f = new File(Paths.cache, name);
    if (f.exists) f.delete();
  }
}
export async function load(): Promise<State> {
  // A killed share sheet might never have reached its finally block.
  try { clearExportCache(); } catch { /* never block access to records */ }
  let raw = await K.getItemAsync("meditime");
  if (!raw) {
    assertFresh(io);
    raw = fromByteArray(C.getRandomBytes(32));
    await K.setItemAsync("meditime", raw, {
      keychainAccessible: K.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  }
  key = toByteArray(raw);
  if (key.length !== 32) throw Error("Invalid key");
  await completeReset();
  const result = await recover(io, decode);
  // An interrupted legacy write may have a different authenticated generation.
  if (
    io.exists("tmp") &&
    result?.name !== "tmp" &&
    !io.exists("legacy-pending")
  ) {
    const tmp = await io.read("tmp");
    try {
      await decode(tmp);
      await io.write("legacy-pending", tmp);
    } catch {
      /* keep the verified primary */
    }
  }
  recovered = !!result && result.name !== "data";
  return result?.value ?? initial;
}
export async function save(s: State, protect = false) {
  const data = validateSnapshot({ ...s, schema: 2 });
  await persist(
    io,
    await seal(data, key, C.getRandomBytes(24)),
    decode,
    protect,
    s === initial,
  );
  if (s === initial) clearExportCache();
}
export async function status() {
  const requests = await N.getAllScheduledNotificationsAsync();
  const pending = requests
    .map((r) => r.identifier)
    .filter((x) => x.startsWith("mt-"))
    .map((x) => Number(x.split("-").pop()))
    .filter((x) => Number.isFinite(x) && x > Date.now())
    .sort((a, b) => a - b);
  return {
    allowed: (await N.getPermissionsAsync()).granted,
    count: pending.length,
    background: await available().catch(() => false),
    renewal: requests.some((r) => r.identifier.startsWith("renew-")),
    last: pending.at(-1),
  };
}
let testing: Promise<"denied" | "registered"> | undefined;
export function testAlert() {
  testing ??= runTest().finally(() => { testing = undefined; });
  return testing;
}
async function runTest(): Promise<"denied" | "registered"> {
  await N.setNotificationChannelAsync("default", {
    name: "MediTime", importance: N.AndroidImportance.HIGH,
  });
  if (!(await N.requestPermissionsAsync()).granted) return "denied";
  await confirmedTest(
    () =>
      N.scheduleNotificationAsync({
        identifier: "test",
        content: { title: "MediTime", body: "اختبار • Test" },
        trigger: {
          type: N.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 10,
        },
      }),
    async () =>
      (await N.getAllScheduledNotificationsAsync()).map((x) => x.identifier),
    settle,
    () => N.cancelScheduledNotificationAsync("test"),
  );
  return "registered";
}
const settle = () => new Promise<void>((resolve) => setTimeout(resolve, 1200));
N.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});
let pending: Promise<string> = Promise.resolve("");
export function schedule(s: State, ask = false) {
  pending = pending
    .catch(() => "")
    .then(async () => {
      let result: string;
      try {
        result = await run(s, ask);
      } catch (error) {
        // A partial schedule still needs a future repair opportunity.
        await register(
          s.enabled && (await N.getPermissionsAsync()).granted,
        ).catch(() => {});
        throw error;
      }
      await register(s.enabled && result !== "denied").catch(() => {});
      return result;
    });
  return pending;
}
async function run(s: State, ask = false) {
  refreshClock();
  if (s.enabled)
    await N.setNotificationChannelAsync("quiet", {
      name: "Silent",
      importance: N.AndroidImportance.LOW,
      sound: null,
      enableVibrate: false,
    });
  if (ask) {
    await N.setNotificationChannelAsync("default", {
      name: "MediTime",
      importance: N.AndroidImportance.HIGH,
    });
    await N.requestPermissionsAsync();
  }
  const sendReminder = (identifier: string, date: number) =>
    N.scheduleNotificationAsync({
      identifier,
      content: {
        title: "MediTime",
        body: identifier.startsWith("renew-")
          ? s.ar
            ? "افتح دوائي لتجديد التذكيرات"
            : "Open MediTime to renew reminders"
          : s.ar
            ? "تحقق من جدولك"
            : "Check your schedule",
        sound: s.silent ? false : "default",
      },
      trigger: {
        type: N.SchedulableTriggerInputTypes.DATE,
        date,
        channelId: s.silent ? "quiet" : "default",
      },
    });
  return sync(s, {
    settle,
    pending: async () =>
      (await N.getAllScheduledNotificationsAsync()).map((n) => n.identifier),
    remove: N.cancelScheduledNotificationAsync,
    clear: N.cancelAllScheduledNotificationsAsync,
    allowed: async () => (await N.getPermissionsAsync()).granted,
    add: sendReminder,
    renew: sendReminder,
  });
}
async function share(f: File) {
  try {
    await S.shareAsync(f.uri);
  } finally {
    if (f.exists) f.delete();
  }
}
export async function send(name: string, value: string) {
  if (name === "pdf")
    return share(new File((await P.printToFileAsync({ html: value })).uri));
  let f = new File(Paths.cache, name);
  try {
    await f.write(value);
    if ((await f.text()) !== value)
      throw Error("Incomplete export");
    await share(f);
  } finally {
    if (f.exists) f.delete();
  }
}
export async function backup(s: State, p: string) {
  const payload = await seal(
    validateSnapshot({ ...s, schema: 2 }),
    p,
    C.getRandomBytes(24),
  );
  if (payload.length > 64 * 1024 * 1024)
    throw Error("Backup exceeds import limit");
  await send("MediTime.mt", payload);
}
export async function restore(p: string) {
  let r = await D.getDocumentAsync();
  if (r.canceled) return;
  let f = new File(r.assets[0].uri);
  try {
    if (f.size > 64 * 1024 * 1024) throw Error();
    return validateSnapshot(await open(await f.text(), p));
  } finally {
    if (f.uri.startsWith(Paths.cache.uri)) f.delete();
  }
}
export const hasCheckpoint = () => copies.some(io.exists);
export async function checkpoint(s: State) {
  await writeCopy(
    io,
    await seal(
      validateSnapshot({ ...s, schema: 2 }),
      key,
      C.getRandomBytes(24),
    ),
    decode,
  );
}
export const readCheckpoint = () => readCopy(io, decode);

export const hasLegacy = () => io.exists("legacy-pending");
export const legacy = async () => decode(await io.read("legacy-pending"));

import * as Background from "expo-background-task";
import * as Task from "expo-task-manager";
const taskName = "meditime-refresh-v1";
async function available() {
  return (
    (await Background.getStatusAsync()) ===
      Background.BackgroundTaskStatus.Available &&
    (await Task.isTaskRegisteredAsync(taskName))
  );
}
async function register(enabled: boolean) {
  const active = await Task.isTaskRegisteredAsync(taskName);
  if (!enabled && active) await Background.unregisterTaskAsync(taskName);
  if (
    enabled &&
    !active &&
    (await Background.getStatusAsync()) ===
      Background.BackgroundTaskStatus.Available
  )
    await Background.registerTaskAsync(taskName, { minimumInterval: 360 });
}
// Read only the committed generation. Locked or missing key never rotates data.
Task.defineTask(taskName, async () => {
  try {
    pending = pending
      .catch(() => "")
      .then(async () => {
        const raw = await K.getItemAsync("meditime");
        if (!raw) throw Error();
        const text = await io.read("data");
        const state = validateSnapshot(await open(text, toByteArray(raw)));
        return run(state);
      });
    await pending;
    return Background.BackgroundTaskResult.Success;
  } catch {
    return Background.BackgroundTaskResult.Failed;
  }
});
