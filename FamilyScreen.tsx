import { ProfilePhoto } from "./ProfilePhoto";
import type { Controls } from "./Controls";
import { type State, switchPerson } from "./core";
export function FamilyScreen({
  s,
  current,
  t,
  b,
  l,
  row,
  box,
  input,
  activate,
  authorize,
  confirm,
  save,
  familyName,
  rename,
}: Controls & {
  s: State;
  current: string;
  activate: (s: State) => unknown;
  authorize: () => Promise<boolean>;
  confirm: (v: string, f: () => void) => void;
  save: (s: State) => unknown;
  familyName: string;
  rename: (v: string) => void;
}) {
  return box(
    l(current, 22),
    <ProfilePhoto {...{ s, current, save, authorize, b, t, box }} />,
    l(
      t(
        "ملفات محلية مشتركة تحت قفل الجهاز نفسه. تنبيهات الجميع عامة.",
        "Shared local profiles under one device lock. Alerts cover everyone.",
      ),
    ),
    ...(s.family ?? []).map((x, i) =>
      row(
        b(x.name || t("أنا", "Me"), () => activate(switchPerson(s, i))),
        b(t("حذف ", "Delete ") + (x.name || t("أنا", "Me")), async () => {
          if (await authorize())
            confirm(
              t("حذف هذا الملف وسجلّه؟", "Delete this profile and history?"),
              () =>
                save({
                  ...s,
                  family: s.family?.filter((_, j) => j !== i),
                }),
            );
        }),
      ),
    ),
    input(t("اسم جديد", "New name"), familyName, rename),
    b(
      t("إنشاء وفتح", "Create and switch"),
      () => {
        const name = familyName.trim();
        if (!name || name === current || s.family?.some((x) => x.name === name))
          throw Error();
        const family = [...(s.family ?? []), { name, meds: [], log: {} }];
        return activate(switchPerson({ ...s, family }, family.length - 1));
      },
      true,
    ),
  );
}
