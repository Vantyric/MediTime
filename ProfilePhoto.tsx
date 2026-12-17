import { Image } from "react-native";
import * as Picker from "expo-image-picker";
import type { Controls } from "./Controls";
import type { State } from "./core";

export function ProfilePhoto({
  s,
  current,
  save,
  authorize,
  b,
  t,
  box,
}: Pick<Controls, "b" | "t" | "box"> & {
  s: State;
  current: string;
  save: (s: State) => unknown;
  authorize: () => Promise<boolean>;
}) {
  const label = t("صورة الملف الشخصي", "Profile photo");
  return box(
    s.portrait && (
      <Image
        accessible
        accessibilityLabel={label + " • " + current}
        source={{ uri: s.portrait }}
        style={{ width: 96, height: 96, borderRadius: 48, alignSelf: "center" }}
      />
    ),
    b(
      s.portrait
        ? t("تغيير صورة الملف", "Change profile photo")
        : t("إضافة صورة للملف", "Add profile photo"),
      async () => {
        if (!(await authorize())) return;
        const r = await Picker.launchImageLibraryAsync({
          base64: true,
          quality: 0.35,
        });
        if (r.canceled) return;
        const jpeg = r.assets[0].base64;
        if (!jpeg?.startsWith("/9j/") || jpeg.length > 1500000) throw Error();
        return save({ ...s, portrait: "data:image/jpeg;base64," + jpeg });
      },
    ),
    s.portrait &&
      b(t("إزالة صورة الملف", "Remove profile photo"), async () => {
        if (await authorize()) return save({ ...s, portrait: undefined });
      }),
  );
}
