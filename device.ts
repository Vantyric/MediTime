import * as N from "expo-notifications";
import * as K from "expo-secure-store";
import { File, Paths } from "expo-file-system";
import * as C from "expo-crypto";
import * as D from "expo-document-picker";
import * as P from "expo-print";
import * as S from "expo-sharing";
import { fromByteArray, toByteArray } from "base64-js";
import { open, seal } from "./vault";
import { initial, State, sync, validateSnapshot } from "./core";
const file = (name: string) => new File(Paths.document, name);
import * as Auth from "expo-local-authentication";
import { persist, recover, Store } from "./journal";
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
export async function load(): Promise<State> {
  let raw = await K.getItemAsync("meditime");
  if (!raw) {
    if (
      [
        "data",
        "prev",
        "tmp",
        "protect",
        "guard",
        "checkpoint",
        "checkpoint-prev",
      ].some(io.exists)
    )
      throw Error();
    raw = fromByteArray(C.getRandomBytes(32));
    await K.setItemAsync("meditime", raw, {
      keychainAccessible: K.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  }
  key = toByteArray(raw);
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
  if (s === initial)
    for (const n of [
      "checkpoint",
      "checkpoint-prev",
      "checkpoint-next",
      "legacy-pending",
    ])
      await io.remove(n);
}
export async function status() {
  const pending = (await N.getAllScheduledNotificationsAsync())
    .map((r) => r.identifier)
    .filter((x) => x.startsWith("mt-"))
    .map((x) => Number(x.split("-").pop()))
    .sort((a, b) => a - b);
  return {
    allowed: (await N.getPermissionsAsync()).granted,
    count: pending.length,
    last: pending.at(-1),
  };
}
export async function testAlert() {
  if (!(await N.requestPermissionsAsync()).granted) throw Error();
  return N.scheduleNotificationAsync({
    identifier: "test",
    content: { title: "MediTime", body: "اختبار • Test" },
    trigger: {
      type: N.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 10,
    },
  });
}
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
  pending = pending.catch(() => "").then(() => run(s, ask));
  return pending;
}
async function run(s: State, ask = false) {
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
  return sync(s, {
    pending: async () =>
      (await N.getAllScheduledNotificationsAsync()).map((n) => n.identifier),
    remove: N.cancelScheduledNotificationAsync,
    clear: N.cancelAllScheduledNotificationsAsync,
    allowed: async () => (await N.getPermissionsAsync()).granted,
    add: (identifier, date) =>
      N.scheduleNotificationAsync({
        identifier,
        content: {
          title: "MediTime",
          body: s.ar ? "تحقق من جدولك" : "Check your schedule",
          sound: s.silent ? false : "default",
        },
        trigger: {
          type: N.SchedulableTriggerInputTypes.DATE,
          date,
          channelId: s.silent ? "quiet" : "default",
        },
      }),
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
  await f.write(value);
  await share(f);
}
export async function backup(s: State, p: string) {
  await send("MediTime.mt", await seal(s, p, C.getRandomBytes(24)));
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
export const hasCheckpoint = () =>
  io.exists("checkpoint") || io.exists("checkpoint-prev");
export async function checkpoint(s: State) {
  const text = await seal({ ...s, schema: 2 }, key, C.getRandomBytes(24));
  await io.write("checkpoint-next", text);
  await decode(await io.read("checkpoint-next"));
  if (io.exists("checkpoint")) {
    await io.remove("checkpoint-prev");
    await io.move("checkpoint", "checkpoint-prev");
  }
  await io.move("checkpoint-next", "checkpoint");
}
export async function readCheckpoint() {
  return decode(
    await io.read(io.exists("checkpoint") ? "checkpoint" : "checkpoint-prev"),
  );
}

export const hasLegacy = () => io.exists("legacy-pending");
export const legacy = async () => decode(await io.read("legacy-pending"));
