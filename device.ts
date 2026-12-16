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
let key: Uint8Array;
export async function load(): Promise<State> {
  let raw = await K.getItemAsync("meditime");
  if (!raw) {
    if (file("data").exists || file("prev").exists) throw Error();
    raw = fromByteArray(C.getRandomBytes(32));
    await K.setItemAsync("meditime", raw, {
      keychainAccessible: K.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  }
  key = toByteArray(raw);
  for (let name of ["data", "prev"])
    if (file(name).exists)
      return validateSnapshot(await open(await file(name).text(), key));
  return initial;
}
export async function save(s: State) {
  let temp = file("tmp");
  temp.write(await seal(s, key, C.getRandomBytes(24)));
  if (file("data").exists) {
    if (file("prev").exists) file("prev").delete();
    file("data").move(file("prev"));
  }
  temp.move(file("data"));
  if (file("prev").exists) file("prev").delete();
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
  if (ask) {
    await N.setNotificationChannelAsync("default", {
      name: "MediTime",
      importance: N.AndroidImportance.HIGH,
    });
    await N.requestPermissionsAsync();
  }
  return sync(s, {
    clear: N.cancelAllScheduledNotificationsAsync,
    allowed: async () => (await N.getPermissionsAsync()).granted,
    add: (identifier, date) =>
      N.scheduleNotificationAsync({
        identifier,
        content: {
          title: "MediTime",
          body: s.ar ? "تحقق من جدولك" : "Check your schedule",
          sound: "default",
        },
        trigger: {
          type: N.SchedulableTriggerInputTypes.DATE,
          date,
          channelId: "default",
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
  f.write(value);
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
    return validateSnapshot(await open(await f.text(), p));
  } finally {
    if (f.uri.startsWith(Paths.cache.uri)) f.delete();
  }
}
