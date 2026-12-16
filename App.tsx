import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  TextInput,
  Image,
  Alert,
  Platform,
  AppState,
  LayoutAnimation,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import * as D from "./device";
import * as Picker from "expo-image-picker";
import { randomUUID } from "expo-crypto";
import {
  initial,
  State,
  Med,
  rows,
  change,
  mark,
  valid,
  day,
  shift,
  key,
  due,
  csv,
} from "./core";
const web = Platform.OS === "web";
function blank(): Med {
  return {
    name: "",
    strength: "",
    dose: "",
    group: "",
    times: "",
    start: day(),
    end: shift(day(), 29),
    days: [0, 1, 2, 3, 4, 5, 6],
    stock: 0,
    low: 0,
    id: randomUUID(),
  };
}
export default function App() {
  let [s, set] = useState(initial),
    [p, page] = useState(0),
    [m, edit] = useState(blank),
    [q, search] = useState(""),
    [pw, pass] = useState(""),
    [date, pick] = useState(day()),
    [n, span] = useState(1),
    [now, time] = useState(Date.now()),
    [msg, note] = useState(""),
    [busy, lock] = useState(true),
    [limit, more] = useState(30);
  let t = (a: string, b: string) => (s.ar ? a : b),
    dir: "rtl" | "ltr" = s.ar ? "rtl" : "ltr",
    ink = s.dark ? "#edfff7" : "#143d35",
    bg = s.dark ? "#092823" : "#eff7f4",
    paper = s.dark ? "#163e37" : "white",
    green = s.dark ? "#a0f6cf" : "#006755";
  let titles = s.ar
    ? [
        "الرئيسية",
        "اليوم",
        "الأدوية",
        "التقويم",
        "السجل",
        "المخزون",
        "التقارير",
        "الإعدادات",
        "الخصوصية",
        "التفاصيل",
        "بيانات الدواء",
      ]
    : [
        "Home",
        "Today",
        "Medicines",
        "Calendar",
        "History",
        "Stock",
        "Reports",
        "Settings",
        "Privacy",
        "Details",
        "Medicine form",
      ];
  let states = s.ar
    ? ["مجدولة", "مأخوذة", "فائتة", "متخطاة"]
    : ["Scheduled", "Taken", "Missed", "Skipped"];
  function nav(i: number) {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    page(i);
    pass("");
    more(30);
  }
  function warn(v: string) {
    web ? window.alert(v) : Alert.alert(v);
  }
  function confirm(v: string, f: () => void) {
    if (web) {
      if (window.confirm(v)) f();
    } else
      Alert.alert(v, undefined, [
        { text: t("إلغاء", "Cancel") },
        { text: t("تأكيد", "Confirm"), onPress: f },
      ]);
  }
  async function refresh(x: State, ask = false) {
    try {
      let r = await D.schedule(x, ask);
      note(
        r === "denied"
          ? t(
              "الإذن مرفوض. راجع إعدادات النظام",
              "Permission denied. Check system settings",
            )
          : r === "limit"
            ? t("تمت جدولة أول 60 فقط", "First 60 scheduled only")
            : "",
      );
    } catch {
      note(t("فشلت مزامنة التنبيهات", "Reminder sync failed"));
    }
  }
  async function save(x: State, i = p, ask = false) {
    lock(true);
    try {
      await D.save(x);
      set(x);
      if (i !== p) nav(i);
      await refresh(x, ask);
    } catch {
      warn(t("تعذر الحفظ", "Save failed"));
    } finally {
      lock(false);
    }
  }
  useEffect(() => {
    D.load()
      .then(async (x) => {
        set(x);
        await refresh(x);
        lock(false);
      })
      .catch(() => note("Storage unavailable • تعذر فتح البيانات"));
    let id = setInterval(() => time(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    let sub = AppState.addEventListener("change", (a) => {
      if (a === "active" && !busy) {
        time(Date.now());
        void refresh(s);
      }
    });
    return () => sub.remove();
  }, [s, busy]);
  const l = (v: string, size = 17, color = ink) => (
    <Text
      style={{
        color,
        fontSize: size,
        lineHeight: size * 1.5,
        fontWeight: size > 18 ? "700" : "500",
        writingDirection: dir,
        textAlign: s.ar ? "right" : "left",
      }}
    >
      {v}
    </Text>
  );
  const b = (v: string, f: () => unknown, on = false) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={v}
      disabled={busy}
      key={v}
      onPress={() =>
        Promise.resolve()
          .then(f)
          .catch(() =>
            warn(
              t(
                "تعذرت العملية. تحقق من البيانات والأذونات",
                "Operation failed. Check data and permissions",
              ),
            ),
          )
      }
      style={({ pressed }) => ({
        backgroundColor: on ? "#006755" : s.dark ? "#225348" : "#d9efe6",
        padding: 13,
        minHeight: 48,
        borderRadius: 16,
        opacity: busy || pressed ? 0.55 : 1,
      })}
    >
      {l(v, 16, on ? "white" : green)}
    </Pressable>
  );
  const row = (...c: React.ReactNode[]) => (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {c.map((child, i) => (
        <React.Fragment key={i}>{child}</React.Fragment>
      ))}
    </View>
  );
  const box = (...c: React.ReactNode[]) => (
    <View
      style={{ padding: 18, gap: 12, borderRadius: 23, backgroundColor: paper }}
    >
      {c.map((child, i) => (
        <React.Fragment key={i}>{child}</React.Fragment>
      ))}
    </View>
  );
  const input = (
    v: string,
    x: string,
    f: (a: string) => void,
    secure = false,
  ) => (
    <View>
      {l(v, 15)}
      <TextInput
        accessibilityLabel={v}
        secureTextEntry={secure}
        style={{
          padding: 13,
          fontSize: 18,
          backgroundColor: bg,
          color: ink,
          borderRadius: 12,
          textAlign: s.ar ? "right" : "left",
        }}
        multiline={Platform.OS === "ios" && !secure}
        submitBehavior="blurAndSubmit"
        defaultValue={x}
        autoCorrect={false}
        autoCapitalize="none"
        spellCheck={false}
        onChangeText={f}
      />
    </View>
  );
  let today = day(new Date(now)),
    month = date.slice(0, 7) + "-01",
    start = n === 30 ? month : date,
    end =
      n === 30
        ? shift(shift(month, 32).slice(0, 7) + "-01", -1)
        : shift(date, n - 1);
  let data = React.useMemo(
    () =>
      p === 4 || p === 6
        ? rows(s, "0001-01-01", today, now)
            .filter((e) => due(e) <= now || e.status)
            .reverse()
        : p === 3
          ? rows(s, start, end, now)
          : rows(s, today, today, now),
    [s, p, start, end, now],
  );
  let taken = data.filter((e) => e.status === 1).length,
    total = data.filter((e) => e.status).length;
  let report = [
    s.ar
      ? ["التاريخ", "الوقت", "الدواء", "الجرعة", "الحالة"]
      : ["Date", "Time", "Medicine", "Dose", "Status"],
    ...data.map((e) => [e.date, e.time, e.name, e.dose, states[e.status]]),
  ];
  let low = s.meds.filter((x) => x.stock <= x.low);
  let lang = b(t("English", "العربية"), () => save({ ...s, ar: !s.ar })),
    add = b(
      t("＋ إضافة دواء", "＋ Add medicine"),
      () => {
        edit(blank());
        nav(10);
      },
      true,
    );
  let info = t(
    "للتنظيم فقط. اتبع تعليمات الطبيب أو الصيدلي. التطبيق لا يصف جرعات ولا يغني عن الاستشارة الطبية.",
    "For organization only. Follow your clinician or pharmacist. This app does not prescribe or replace medical advice.",
  );
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: bg, direction: dir }}>
        <ScrollView
          key={p}
          automaticallyAdjustKeyboardInsets={true}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            width: "100%",
            maxWidth: 680,
            alignSelf: "center",
            padding: 20,
            gap: 15,
            paddingBottom: 70,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <Image
              source={require("./assets/icon.png")}
              style={{ width: 50, height: 50, borderRadius: 16 }}
            />
            {l(t("دوائي", "MediTime"), 25, green)}
            <View style={{ flex: 1 }} />
            {s.ready ? b(titles[p ? 0 : 7], () => nav(p ? 0 : 7)) : lang}
          </View>
          {web &&
            l(
              t(
                "معاينة مؤقتة • بيانات تجريبية فقط",
                "Session preview • synthetic data only",
              ),
              14,
            )}
          {!!msg && l(msg)}
          {!s.ready ? (
            box(
              l(t("مواعيدك في مكان واحد", "Your schedule in one place"), 25),
              l(info),
              l(
                t(
                  "تُحفظ بيانات الهاتف محلياً. قد تمنع قيود النظام وصول التنبيهات.",
                  "Mobile data stays local. System limits can prevent alerts.",
                ),
              ),
              b(
                t("ابدأ", "Get started"),
                () => save({ ...s, ready: true }),
                true,
              ),
            )
          ) : (
            <>
              {p !== 0 && l(titles[p], 27)}
              {p === 0 && (
                <>
                  <View
                    style={{
                      padding: 23,
                      backgroundColor: "#006755",
                      borderRadius: 26,
                      gap: 10,
                    }}
                  >
                    {l(today, 16, "#bcffe1")}
                    {l(t("جرعات اليوم", "Today’s doses"), 26, "white")}
                    {l(
                      t("تم أخذ ", "Taken ") +
                        taken +
                        t(" من ", " / ") +
                        data.length,
                      21,
                      "white",
                    )}
                    <View
                      style={{
                        height: 8,
                        backgroundColor: "#398879",
                        borderRadius: 6,
                      }}
                    >
                      <View
                        style={{
                          height: 8,
                          backgroundColor: "#aaffda",
                          borderRadius: 6,
                          width: `${(100 * taken) / (data.length || 1)}%`,
                        }}
                      />
                    </View>
                  </View>
                  {add}
                  {row(
                    ...titles.slice(1, 7).map((v, i) => b(v, () => nav(i + 1))),
                  )}
                  {!!low.length &&
                    b(
                      t("مخزون منخفض • ", "Low stock • ") +
                        low.map((x) => x.name).join(", "),
                      () => nav(5),
                    )}
                  {!web &&
                    !s.enabled &&
                    b(t("تشغيل التنبيهات", "Enable reminders"), () => nav(7))}
                </>
              )}
              {p === 3 &&
                box(
                  row(
                    ...[1, 7, 30].map((x, i) =>
                      b(
                        (s.ar
                          ? ["يوم", "أسبوع", "شهر"]
                          : ["Day", "Week", "Month"])[i],
                        () => span(x),
                        n === x,
                      ),
                    ),
                  ),
                  l(start + " — " + end),
                  row(
                    ...[-1, 1].map((x) =>
                      b(
                        x < 0 ? t("السابق", "Previous") : t("التالي", "Next"),
                        () =>
                          pick(
                            n === 30
                              ? shift(month, x < 0 ? -1 : 32).slice(0, 7) +
                                  "-01"
                              : shift(date, n * x),
                          ),
                      ),
                    ),
                    b(titles[1], () => pick(today)),
                  ),
                )}
              {[0, 1, 3, 4].includes(p) &&
                (!data.length
                  ? box(
                      l(
                        t(
                          "لا توجد جرعات في هذه الفترة",
                          "No doses in this period",
                        ),
                      ),
                    )
                  : data
                      .slice(0, limit)
                      .map((e) => (
                        <View key={key(e)}>
                          {box(
                            l(
                              e.date +
                                " • " +
                                e.time +
                                (e.until
                                  ? " → " +
                                    new Date(e.until).toLocaleTimeString()
                                  : ""),
                              16,
                              green,
                            ),
                            l(e.name + " · " + e.dose, 21),
                            l(states[e.status]),
                            due(e) <= now &&
                              row(
                                ...[1, 2, 3]
                                  .filter((x) => x !== e.status)
                                  .map((x) =>
                                    b(
                                      states[x],
                                      () => save(mark(s, e, x)),
                                      x === 1,
                                    ),
                                  ),
                                !e.status &&
                                  s.enabled &&
                                  due(e) > now - 3600000 &&
                                  b(t("تأجيل 10 دقائق", "Snooze 10 min"), () =>
                                    save(mark(s, e, 0, Date.now() + 600000)),
                                  ),
                              ),
                          )}
                        </View>
                      )))}
              {[0, 1, 3, 4].includes(p) &&
                data.length > limit &&
                b(t("المزيد", "More"), () => more(limit + 30))}
              {p === 2 &&
                box(
                  add,
                  input(
                    t("بحث بالاسم أو التصنيف", "Search by name or category"),
                    q,
                    search,
                  ),
                )}
              {[2, 5].includes(p) &&
                s.meds
                  .filter(
                    (x) =>
                      p === 5 ||
                      (x.name + " " + x.group)
                        .toLowerCase()
                        .includes(q.toLowerCase()),
                  )
                  .map((x) => (
                    <View key={x.id}>
                      {box(
                        x.photo && (
                          <Image
                            source={{ uri: x.photo }}
                            style={{ height: 120 }}
                          />
                        ),
                        l(x.name + " " + x.strength, 21),
                        l(x.group + " · " + x.times),
                        l(
                          (x.stock <= x.low ? "⚠ " : "") +
                            t("جرعات متبقية ", "Doses left ") +
                            x.stock,
                        ),
                        b(titles[9], () => {
                          edit(x);
                          nav(9);
                        }),
                      )}
                    </View>
                  ))}
              {p === 9 &&
                box(
                  l(m.name + " " + m.strength, 22),
                  l(m.dose + " · " + m.times),
                  l(m.start + " — " + m.end),
                  l(t("المخزون ", "Stock ") + m.stock),
                  b(t("تعديل", "Edit"), () => nav(10), true),
                  b(t("حذف", "Delete"), () =>
                    confirm(
                      t("حذف مع الاحتفاظ بالسجل؟", "Delete and keep history?"),
                      () => save(change(s, m.id), 2),
                    ),
                  ),
                )}
              {p === 10 &&
                box(
                  ...(
                    [
                      "name",
                      "strength",
                      "dose",
                      "group",
                      "start",
                      "end",
                      "times",
                      "stock",
                      "low",
                    ] as const
                  ).map((k, i) =>
                    input(
                      (s.ar
                        ? [
                            "الاسم",
                            "التركيز",
                            "الجرعة حسب الوصفة",
                            "التصنيف",
                            "البداية YYYY-MM-DD",
                            "النهاية YYYY-MM-DD",
                            "الأوقات 08:00,20:00",
                            "المخزون بالجرعات",
                            "حد التنبيه",
                          ]
                        : [
                            "Name",
                            "Strength",
                            "Prescribed dose",
                            "Category",
                            "Start YYYY-MM-DD",
                            "End YYYY-MM-DD",
                            "Times 08:00,20:00",
                            "Stock in doses",
                            "Low threshold",
                          ])[i],
                      String(m[k]),
                      (v) => edit((old) => ({ ...old, [k]: v })),
                    ),
                  ),
                  row(
                    ...(s.ar
                      ? [
                          "أحد",
                          "إثنين",
                          "ثلاثاء",
                          "أربعاء",
                          "خميس",
                          "جمعة",
                          "سبت",
                        ]
                      : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
                    ).map((v, i) =>
                      b(
                        v,
                        () =>
                          edit({
                            ...m,
                            days: m.days.includes(i)
                              ? m.days.filter((d) => d !== i)
                              : [...m.days, i],
                          }),
                        m.days.includes(i),
                      ),
                    ),
                  ),
                  m.photo
                    ? b(t("إزالة الصورة", "Remove photo"), () =>
                        edit({ ...m, photo: undefined }),
                      )
                    : b(t("اختيار صورة", "Choose photo"), async () => {
                        let r = await Picker.launchImageLibraryAsync({
                          base64: true,
                          quality: 0.35,
                        });
                        if (!r.canceled && r.assets[0].base64) {
                          if (r.assets[0].base64.length > 1500000)
                            throw Error();
                          edit({
                            ...m,
                            photo:
                              "data:image/jpeg;base64," + r.assets[0].base64,
                          });
                        }
                      }),
                  b(
                    t("حفظ", "Save"),
                    () => {
                      let x = {
                        ...m,
                        times: m.times.replace(/،/g, ",").replace(/ /g, ""),
                        stock: Number(m.stock),
                        low: Number(m.low),
                      };
                      if (
                        !valid(x) ||
                        s.meds.some(
                          (y) =>
                            x.id !== y.id &&
                            x.name.trim().toLowerCase() ===
                              y.name.trim().toLowerCase() &&
                            x.strength === y.strength,
                        )
                      )
                        return warn(
                          t(
                            "تحقق من الاسم المكرر والجرعة والتواريخ والأوقات والمخزون",
                            "Check duplicate name, dose, dates, times and stock",
                          ),
                        );
                      search("");
                      return save(change(s, m.id, x), 2);
                    },
                    true,
                  ),
                )}
              {p === 6 &&
                box(
                  l(
                    t("الالتزام", "Adherence") +
                      " · " +
                      (total ? Math.round((taken * 100) / total) + "%" : "—"),
                    24,
                  ),
                  l(
                    t(
                      "مأخوذة من الجرعات المحسومة",
                      "Taken out of resolved doses",
                    ) +
                      " " +
                      taken +
                      "/" +
                      total,
                  ),
                  l(
                    t(
                      "تُصنف الجرعة فائتة بعد ساعة لأغراض السجل فقط. التقارير غير مشفرة.",
                      "Unmarked doses count as missed after one hour for reporting only. Reports are unencrypted.",
                    ),
                  ),
                  b("CSV", () => D.send("report.csv", csv(report))),
                  !web &&
                    b("PDF", () =>
                      D.send(
                        "pdf",
                        '<html dir="' +
                          dir +
                          '"><meta charset="utf-8"><body><table>' +
                          report
                            .map(
                              (r) =>
                                "<tr>" +
                                r
                                  .map(
                                    (v) =>
                                      "<td>" +
                                      v
                                        .replaceAll("&", "&amp;")
                                        .replaceAll("<", "&lt;") +
                                      "</td>",
                                  )
                                  .join("") +
                                "</tr>",
                            )
                            .join("") +
                          "</table></body></html>",
                      ),
                    ),
                )}
              {p === 7 &&
                box(
                  lang,
                  b(
                    s.dark ? t("نهاري", "Light mode") : t("ليلي", "Dark mode"),
                    () => save({ ...s, dark: !s.dark }),
                  ),
                  !web &&
                    b(
                      s.enabled
                        ? t("إيقاف التذكيرات", "Disable reminders")
                        : t("تفعيل التذكيرات", "Enable reminders"),
                      () => save({ ...s, enabled: !s.enabled }, 7, !s.enabled),
                    ),
                  l(
                    t(
                      "افتح التطبيق يومياً وبعد تغيير المنطقة الزمنية لتحديث أقرب 60 تذكيراً خلال 30 يوماً. قد تمنع قيود النظام وصول التنبيه.",
                      "Open daily and after time zone changes to refresh up to 60 reminders over 30 days. System limits may block delivery.",
                    ),
                  ),
                  b(titles[8], () => nav(8)),
                  l(info),
                )}
              {p === 8 &&
                box(
                  !web &&
                    input(
                      t(
                        "كلمة مرور النسخة • 12 حرفاً على الأقل",
                        "Backup password • 12 characters minimum",
                      ),
                      pw,
                      pass,
                      true,
                    ),
                  !web &&
                    pw.length >= 12 &&
                    row(
                      b(t("نسخ مشفر", "Encrypted backup"), async () => {
                        await D.backup(s, pw);
                        pass("");
                      }),
                      b(t("استعادة", "Restore"), async () => {
                        let x = await D.restore(pw);
                        if (!x) return;
                        if (!x.meds.every(valid) || !x.log) throw Error();
                        confirm(
                          t("استبدال كل البيانات؟", "Replace all data?"),
                          () => save({ ...x, enabled: false }, 0),
                        );
                      }),
                    ),
                  b(t("مسح كل البيانات", "Erase all data"), () =>
                    confirm(t("مسح نهائي؟", "Erase permanently?"), () => {
                      edit(blank());
                      search("");
                      pass("");
                      return save(initial, 0);
                    }),
                  ),
                )}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
