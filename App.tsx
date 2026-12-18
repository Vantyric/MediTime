import { ReportsScreen } from "./ReportsScreen";
import { FamilyScreen } from "./FamilyScreen";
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
  Linking,
  AppState,
  LayoutAnimation,
  AccessibilityInfo,
  useColorScheme,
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
  waitForAlerts,
  authorizeSession,
  activeBackup,
  recordManual,
  mergeProfile,
  localDigits,
  refreshClock,
  wallTime,
  switchPerson,
  Visit,
  validateSnapshot,
} from "./core";
import { Navigation } from "./Navigation";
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
function warn(v: string) {
  web ? window.alert(v) : Alert.alert(v);
}
export default function App() {
  const [state, set] = useState(initial),
    scheme = useColorScheme(),
    [testResult, setTestResult] = useState<"denied" | "registered" | "failed" | "checking">(),
    [blocked, hide] = useState(false),
    [reduced, reduce] = useState(false),
    [familyName, rename] = useState(""),
    [period, range] = useState(0),
    [custom, setCustom] = useState<[string, string]>(),
    [loadError, failLoad] = useState(false),
    [importName, setImportName] = useState(""),
    [stock, refill] = useState(""),
    [alerts, reportAlerts] = useState<{
      allowed: boolean;
      count: number;
      last?: number;
      background?: boolean;
      renewal?: boolean;
    }>(),
    [showArchive, archive] = useState(false),
    [filter, filterBy] = useState(""),
    [visit, appointment] = useState<Visit>({
      id: "",
      name: "",
      notes: "",
      date: day(),
      time: "",
      done: false,
      lead: 30,
    });
  const s = React.useMemo(
    () => (state.auto ? { ...state, dark: scheme === "dark" } : state),
    [state, scheme],
  );
  const writing = React.useRef(false);
  const [checkpointReady, setReady] = useState(false);
  const authorize = async () =>
    authorizeSession(!!s.biometric, () => D.authenticate("MediTime"));
  async function share(name: string, data: string) {
    if (await authorize())
      confirm(
        t("تصدير بيانات صحية غير مشفرة؟", "Export unencrypted health data?"),
        () => {
          D.send(name, data).catch(() =>
            warn(t("تعذر التصدير", "Export failed")),
          );
        },
      );
  }
  const replace = (x: State) => {
    setCustom(undefined);
    range(0);
    edit(blank());
    search("");
    filterBy("");
    appointment({ ...visit, name: "", id: "", notes: "", time: "" });
    pass("");
    return save(
      { ...x, enabled: false, biometric: s.biometric },
      0,
      false,
      true,
    );
  };
  let [p, page] = useState(0),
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
    if (!reduced)
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    page(i);
    refill("");
    pass("");
    setImportName("");
    more(30);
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
  const refreshToken = React.useRef(0);
  const lastRefresh = React.useRef(0);
  const refresh = React.useCallback(async (x: State, ask = false) => {
    const t = (a: string, b: string) => (x.ar ? a : b);
    const token = ++refreshToken.current;
    try {
      lastRefresh.current = Date.now();
      const { r, status } = await waitForAlerts(
        (async () => {
          const r = await D.schedule(x, ask);
          return { r, status: web ? undefined : await D.status() };
        })(),
        ask ? 45000 : 10000,
      );
      if (refreshToken.current !== token) return;
      if (status) reportAlerts(status);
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
      if (refreshToken.current !== token) return;
      reportAlerts(undefined);
      note(
        t(
          "فشلت مزامنة التنبيهات. راجع الإذن وأعد تشغيل الجهاز ثم حدّث التذكيرات.",
          "Reminder sync failed. Check permission, restart the device and refresh reminders.",
        ),
      );
    }
  }, []);
  async function save(x: State, i = p, ask = false, protect = false) {
    if (writing.current) return;
    writing.current = true;
    lock(true);
    try {
      await D.save(x, protect);
      set(x);
      if (!x.ready) setTestResult(undefined);
      if (i !== p) nav(i);
      await refresh(x, ask);
    } catch {
      if (x === initial) failLoad(true);
      warn(t("تعذر الحفظ", "Save failed"));
    } finally {
      writing.current = false;
      lock(false);
    }
  }
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(reduce);
    const sub = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      reduce,
    );
    D.load()
      .then(async (x) => {
        hide(!!x.biometric);
        set(x);
        await refresh(x);
        if (D.recovered)
          warn(
            "استُخدمت نسخة احتياطية محلية. تحقق من أحدث السجلات. • Recovered local copy. Review recent records.",
          );
        lock(false);
      })
      .catch(() => failLoad(true));
    const id = setInterval(() => {
      if (AppState.currentState === "active") time(Date.now());
    }, 30000);
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [refresh]);
  useEffect(() => {
    let sub = AppState.addEventListener("change", (a) => {
      if (a === "background") {
        if (s.biometric) hide(true);
        pass("");
        setImportName("");
      }
      if (a === "active" && !busy) {
        refreshClock();
        time(Date.now());
        void refresh(s);
      }
    });
    return () => sub.remove();
  }, [s, busy, refresh]);
  // Replenish dense schedules while the app stays open. Reuse the UI clock.
  useEffect(() => {
    if (
      web ||
      !s.enabled ||
      busy ||
      writing.current ||
      AppState.currentState !== "active"
    )
      return;
    const elapsed = now - lastRefresh.current;
    if (elapsed >= 15 * 60000 || elapsed < -60000) void refresh(s);
  }, [now, s, busy, refresh]);
  const l = (v: string, size = 17, color = ink) => (
    <Text
      accessibilityLanguage={s.ar ? "ar" : "en"}
      style={{
        color,
        fontSize: s.senior ? size + 4 : size,
        lineHeight: (size + (s.senior ? 4 : 0)) * 1.5,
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
      accessibilityLanguage={s.ar ? "ar" : "en"}
      disabled={busy}
      accessibilityState={{ disabled: busy, selected: on }}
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
        minHeight: s.senior ? 60 : 48,
        borderRadius: 16,
        opacity: busy || pressed ? 0.55 : 1,
      })}
    >
      {l(v, 16, on ? "white" : green)}
    </Pressable>
  );
  const row = (...c: React.ReactNode[]) => (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {React.Children.map(c, (child) => (
        <React.Fragment>{child}</React.Fragment>
      ))}
    </View>
  );
  const box = (...c: React.ReactNode[]) => (
    <View
      style={{ padding: 18, gap: 12, borderRadius: 23, backgroundColor: paper }}
    >
      {React.Children.map(c, (child) => (
        <React.Fragment>{child}</React.Fragment>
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
        accessibilityLanguage={s.ar ? "ar" : "en"}
        style={{
          padding: 13,
          fontSize: s.senior ? 22 : 18,
          minHeight: s.senior ? 60 : 48,
          writingDirection: dir,
          backgroundColor: bg,
          color: ink,
          borderRadius: 12,
          textAlign: s.ar ? "right" : "left",
        }}
        multiline={Platform.OS === "ios" && !secure}
        submitBehavior="blurAndSubmit"

        {...(secure ? { value: x } : { defaultValue: x })}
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
        ? rows(
            s,
            p === 6 && custom
              ? custom[0]
              : p === 6 && period
                ? shift(today, 1 - period)
                : "0001-01-01",
            p === 6 && custom ? custom[1] : today,
            now,
          )
            .filter(
              (e) =>
                (due(e) <= now || e.status) &&
                (p !== 6 || !filter || e.id === filter),
            )
            .reverse()
        : p === 3
          ? rows(s, start, end, now)
          : p === 0 || p === 1
            ? rows(s, today, today, now)
            : [],
    [s, p, start, end, now, period, filter, today, custom],
  );
  const taken = data.filter((e) => e.status === 1).length;
  const upcoming = React.useMemo(
    () =>
      p === 0
        ? rows(s, today, shift(today, 30), now).find(
            (e) => !e.status && due(e) > now,
          )
        : undefined,
    [s, p, today, now],
  );
  const visits = [...(s.visits ?? [])].sort((a, b) =>
    (a.date + a.time).localeCompare(b.date + b.time),
  );
  const nextVisit = visits.find(
    (v) => !v.done && wallTime(v.date, v.time) > now,
  );
  const low = s.meds.filter(
    (x) =>
      !x.archived &&
      (x.stock <= x.low || (x.expires && x.expires <= shift(today, 30))),
  );
  const current = s.name || t("أنا", "Me");
  const coverage = alerts
    ? (alerts.allowed
        ? t("الإذن متاح", "Allowed")
        : t("الإذن مغلق", "Denied")) +
      " · " +
      alerts.count +
      t(" تنبيه", " alerts") +
      (alerts.last
        ? " · " + t("حتى ", "until ") + new Date(alerts.last).toLocaleString()
        : "") +
      (s.enabled &&
      alerts.allowed &&
      alerts.renewal &&
      alerts.last &&
      alerts.last - now < 86400000
        ? t(
            " • التغطية أقل من يوم. افتح التطبيق مجددًا قبل آخر موعد.",
            " • Less than a day covered. Reopen before the last alert.",
          )
        : "")
    : "";
  const activate = (x: State) => {
    setCustom(undefined);
    range(0);
    edit(blank());
    search("");
    filterBy("");
    rename("");
    archive(false);
    appointment({
      name: "",
      notes: "",
      time: "",
      date: day(),
      id: "",
      lead: 30,
      done: false,
    });
    return save(x, 0);
  };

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
    "للتنظيم فقط. لا تعتمد على التنبيه وحده. اتبع تعليمات الطبيب أو الصيدلي. التطبيق لا يصف جرعات ولا يغني عن الاستشارة الطبية.",
    "For organization only. Do not rely on reminders alone. Follow your clinician or pharmacist. This app does not prescribe or replace medical advice.",
  );
  if (loadError)
    return (
      <SafeAreaProvider>
        <SafeAreaView
          style={{
            flex: 1,
            padding: 24,
            backgroundColor: bg,
            justifyContent: "center",
          }}
        >
          {l("تعذر فتح السجل • Storage unavailable", 22)}
          {l(
            "افتح قفل الجهاز وتحقق من المساحة ثم أعد فتح التطبيق. لا تحذف التطبيق. عند فقدان المفتاح استعد ملفًا مشفرًا مستقلًا على جهاز آخر.",
          )}
          {l(
            "Unlock the device, check free space and reopen. Do not uninstall. If the key is lost, restore a portable backup on another device.",
          )}
        </SafeAreaView>
      </SafeAreaProvider>
    );
  if (blocked)
    return (
      <SafeAreaProvider>
        <SafeAreaView
          style={{
            flex: 1,
            backgroundColor: bg,
            justifyContent: "center",
            padding: 25,
          }}
        >
          {b(
            t("فتح دوائي", "Unlock MediTime"),
            async () => {
              if (await authorize()) hide(false);
            },
            true,
          )}
        </SafeAreaView>
      </SafeAreaProvider>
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
          <View
            style={{
              flexWrap: "wrap",
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
            }}
          >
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
          {!!msg && <View accessibilityLiveRegion="polite">{l(msg)}</View>}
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
              {p !== 0 &&
                l(
                  titles[p] ??
                    (p === 11
                      ? t("العائلة", "Family")
                      : t("المراجعات", "Appointments")),
                  27,
                )}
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
                    {l(current + "  ·  " + today, 16, "#bcffe1")}
                    {upcoming &&
                      l(
                        t("التالي  ", "Next  ") +
                          upcoming.name +
                          "  ·  " +
                          Math.ceil((due(upcoming) - now) / 60000) +
                          t(" د", " min"),
                        18,
                        "white",
                      )}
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
                  {row(
                    b(t("العائلة", "Family"), () => nav(11)),
                    b(t("المراجعات", "Appointments"), () => nav(12)),
                  )}
                  {nextVisit &&
                    b(
                      nextVisit.name +
                        " · " +
                        nextVisit.date +
                        " " +
                        nextVisit.time,
                      () => nav(12),
                    )}
                  {!!coverage && (
                    <View accessibilityLiveRegion="polite">
                      {l(coverage, 15, green)}
                    </View>
                  )}
                  {add}
                  {row(
                    ...titles.slice(1, 7).map((v, i) => b(v, () => nav(i + 1))),
                  )}
                  {!!low.length &&
                    b(
                      t(
                        "راجع المخزون والصلاحية • ",
                        "Check stock and expiry • ",
                      ) + low.map((x) => x.name).join(", "),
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
                  n === 30 &&
                    row(
                      ...Array.from({ length: Number(end.slice(8)) }, (_, i) =>
                        b(
                          String(i + 1),
                          () => {
                            pick(shift(start, i));
                            span(1);
                          },
                          shift(start, i) === today,
                        ),
                      ),
                    ),
                  ...visits
                    .filter((v) => v.date >= start && v.date <= end)
                    .map((v) => l(v.date + " · " + v.time + " · " + v.name)),
                  ...s.meds
                    .filter(
                      (x) =>
                        x.expires && x.expires >= start && x.expires <= end,
                    )
                    .map((x) =>
                      l(t("صلاحية ", "Expiry ") + x.name + " · " + x.expires),
                    ),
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
                            l(
                              states[e.status] +
                                (e.manual ? t(" · يدوي", " · Manual") : ""),
                            ),
                            e.status === 2 &&
                              l(
                                t(
                                  "راجع تعليمات المختص أو الصيدلي.",
                                  "Refer to your clinician or pharmacist’s instructions.",
                                ),
                                15,
                              ),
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
                                ...(!e.status &&
                                s.enabled &&
                                alerts?.allowed &&
                                due(e) > now - 3600000
                                  ? [5, 10, 15, 30, 60].map((min) =>
                                      b(
                                        t("تأجيل ", "Snooze ") +
                                          min +
                                          t(" د", " min"),
                                        () =>
                                          save(
                                            mark(
                                              s,
                                              e,
                                              0,
                                              Date.now() + min * 60000,
                                            ),
                                          ),
                                      ),
                                    )
                                  : []),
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
                  b(
                    showArchive
                      ? t("الأدوية النشطة", "Active medicines")
                      : t("الأرشيف", "Archive"),
                    () => archive(!showArchive),
                  ),
                  input(
                    t("بحث بالاسم أو التصنيف", "Search by name or category"),
                    q,
                    search,
                  ),
                )}
              {[2, 5].includes(p) &&
                [...s.meds]
                  .filter((x) => !!x.archived === (p === 2 && showArchive))
                  .sort(
                    (a, b) =>
                      Number(!!b.favorite) - Number(!!a.favorite) ||
                      a.name.localeCompare(b.name),
                  )
                  .filter(
                    (x) =>
                      p === 5 ||
                      [
                        x.name,
                        x.group,
                        x.scientific,
                        x.strength,
                        x.maker,
                        x.form,
                      ]
                        .join(" ")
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
                        l(
                          [
                            x.group,
                            x.form,
                            x.dose,
                            x.asNeeded ? t("عند الحاجة", "As needed") : x.times,
                            x.paused ? t("التنبيه متوقف", "Paused") : "",
                          ]
                            .filter(Boolean)
                            .join(" · "),
                        ),
                        x.expires && l(t("الصلاحية ", "Expiry ") + x.expires),
                        p === 5 &&
                          !x.asNeeded &&
                          l(
                            t(
                              "تقدير النفاد حسب الجدول خلال سنة • ",
                              "Estimated depletion within one year • ",
                            ) +
                              (x.stock === 0
                                ? today
                                : (rows(
                                    { ...s, meds: [x] },
                                    today,
                                    shift(today, 365),
                                    now,
                                  ).filter((e) => !e.status && e.id === x.id)[
                                    Math.max(
                                      0,
                                      Math.floor(x.stock / (x.quantity ?? 1)) -
                                        1,
                                    )
                                  ]?.date ?? "—")),
                            15,
                          ),
                        l(
                          (x.stock <= x.low ? "⚠ " : "") +
                            (x.unit || t("الرصيد", "Stock")) +
                            " " +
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
                  l(
                    m.dose +
                      " · " +
                      (m.asNeeded ? t("عند الحاجة", "As needed") : m.times),
                  ),
                  m.asNeeded &&
                    !m.archived &&
                    m.start <= today &&
                    today <= m.end &&
                    b(t("تسجيل ما تم أخذه الآن", "Log intake now"), () => {
                      confirm(
                        t(
                          "هل أخذته بالفعل؟ سيُحفظ الوقت ويُحدّث الرصيد.",
                          "Already taken? Record this time and update stock.",
                        ),
                        () => {
                          try {
                            void save(recordManual(s, m.id), 0);
                          } catch {
                            warn(
                              t(
                                "تعذر التسجيل. تحقق من التاريخ أو من تسجيل سابق في الدقيقة نفسها",
                                "Check the date or an existing entry this minute",
                              ),
                            );
                          }
                        },
                      );
                    }),
                  l(m.start + " — " + m.end),
                  l(t("المخزون ", "Stock ") + m.stock),
                  b(t("تعديل", "Edit"), () => nav(10), true),
                  l(
                    [m.notes, m.scientific, m.maker, m.form]
                      .filter(Boolean)
                      .join(" · "),
                  ),
                  row(
                    b(
                      m.favorite
                        ? t("إزالة التفضيل", "Unfavorite")
                        : t("تفضيل", "Favorite"),
                      () =>
                        save(
                          change(s, m.id, { ...m, favorite: !m.favorite }),
                          2,
                        ),
                    ),
                    !m.asNeeded &&
                      b(
                        m.paused
                          ? t("استئناف", "Resume")
                          : t("إيقاف التنبيهات", "Pause alerts"),
                        () =>
                          save(change(s, m.id, { ...m, paused: !m.paused }), 2),
                      ),
                    b(
                      m.archived
                        ? t("استرجاع", "Unarchive")
                        : t("أرشفة", "Archive"),
                      () => {
                        archive(false);
                        return save(
                          change(s, m.id, {
                            ...m,
                            archived: !m.archived,
                            start:
                              m.archived && m.start < today && m.end >= today
                                ? today
                                : m.start,
                          }),
                          2,
                        );
                      },
                    ),
                  ),
                  input(t("كمية التعبئة", "Refill quantity"), stock, refill),
                  b(t("إضافة للمخزون", "Add stock"), () => {
                    if (!(Number(localDigits(stock)) > 0)) throw Error();
                    return save(
                      change(s, m.id, {
                        ...m,
                        stock: Number(
                          (m.stock + Number(localDigits(stock))).toFixed(3),
                        ),
                      }),
                      5,
                    );
                  }),
                  b(
                    t("حذف", "Delete"),
                    async () =>
                      (await authorize()) &&
                      confirm(
                        t(
                          "حذف مع الاحتفاظ بالسجل؟",
                          "Delete and keep history?",
                        ),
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
                  ...(
                    [
                      "form",
                      "unit",
                      "quantity",
                      "scientific",
                      "maker",
                      "expires",
                      "notes",
                      "interval",
                    ] as const
                  ).map((k, i) =>
                    input(
                      (s.ar
                        ? [
                            "الشكل الدوائي",
                            "الوحدة",
                            "وحدات المخزون لكل تسجيل",
                            "الاسم العلمي",
                            "الشركة",
                            "الصلاحية YYYY-MM-DD",
                            "ملاحظات",
                            "كل كم يوم",
                          ]
                        : [
                            "Form",
                            "Unit",
                            "Stock units per entry",
                            "Scientific name",
                            "Manufacturer",
                            "Expiry YYYY-MM-DD",
                            "Notes",
                            "Every N days",
                          ])[i],
                      String(
                        m[k] ?? (["quantity", "interval"].includes(k) ? 1 : ""),
                      ),
                      (v) => edit((old) => ({ ...old, [k]: v })),
                    ),
                  ),
                  b(
                    t("عند الحاجة دون تذكيرات", "As needed without reminders"),
                    () => edit({ ...m, asNeeded: !m.asNeeded }),
                    !!m.asNeeded,
                  ),
                  m.asNeeded &&
                    l(
                      t(
                        "التسجيل يدوي فقط. لن تُستخدم الساعات أو أيام التكرار.",
                        "Manual log only. Times and repeat days are ignored.",
                      ),
                    ),
                  !m.asNeeded &&
                    b(
                      t("شهريًا في يوم البداية", "Monthly on start day"),
                      () => edit({ ...m, monthly: !m.monthly }),
                      !!m.monthly,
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
                        days: m.asNeeded ? [0, 1, 2, 3, 4, 5, 6] : m.days,
                        monthly: m.asNeeded ? false : m.monthly,
                        times: m.asNeeded
                          ? ""
                          : localDigits(m.times).replace(/ /g, ""),
                        start: localDigits(m.start),
                        end: localDigits(m.end),
                        expires: m.expires && localDigits(m.expires),
                        quantity: Number(localDigits(String(m.quantity ?? 1))),
                        interval: m.asNeeded
                          ? 1
                          : Number(localDigits(String(m.interval ?? 1))),
                        stock: Number(localDigits(String(m.stock))),
                        low: Number(localDigits(String(m.low))),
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
              {p === 5 &&
                box(
                  l(t("حركات المخزون", "Stock history"), 20),
                  ...(s.movements ?? []).slice(0, limit).map((x) => l(x, 14)),
                  (s.movements ?? []).length > limit &&
                    b(t("المزيد", "More"), () => more(limit + 30)),
                )}
              {p === 6 && (
                <ReportsScreen
                  {...{
                    s,
                    current,
                    t,
                    b,
                    l,
                    row,
                    box,
                    input,
                    states,
                    data,
                    period,
                    range,
                    filter,
                    filterBy,
                    share,
                    today,
                    dir,
                    custom,
                    setCustom,
                  }}
                />
              )}
              {p === 11 && (
                <FamilyScreen
                  {...{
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
                  }}
                />
              )}
              {p === 12 && (
                <View key={visit.id}>
                  {box(
                    l(current, 20),
                    input(t("اسم الطبيب", "Clinician"), visit.name, (v) =>
                      appointment({ ...visit, name: v }),
                    ),
                    input("YYYY-MM-DD", visit.date, (v) =>
                      appointment({ ...visit, date: localDigits(v) }),
                    ),
                    input("HH:mm", visit.time, (v) =>
                      appointment({ ...visit, time: localDigits(v) }),
                    ),
                    input(
                      t(
                        "الاختصاص والعيادة والعنوان والهاتف والسبب",
                        "Specialty, clinic, address, phone and reason",
                      ),
                      visit.notes,
                      (v) => appointment({ ...visit, notes: v }),
                    ),
                    row(
                      ...[0, 30, 60, 1440].map((x) =>
                        b(
                          t("قبل ", "Before ") + x + t(" د", " min"),
                          () => appointment({ ...visit, lead: x }),
                          visit.lead === x,
                        ),
                      ),
                    ),
                    b(
                      t("حفظ الموعد", "Save appointment"),
                      () => {
                        if (!visit.name.trim()) throw Error();
                        const x = validateSnapshot({
                          ...s,
                          visits: [
                            ...visits.filter((v) => v.id !== visit.id),
                            { ...visit, id: visit.id || randomUUID() },
                          ],
                        });
                        return activate(x);
                      },
                      true,
                    ),
                    ...visits.map((v) =>
                      box(
                        l(v.date + " · " + v.time + " · " + v.name),
                        l(v.notes),
                        row(
                          b(t("تعديل", "Edit"), () => appointment(v)),
                          b(
                            v.done
                              ? t("إعادة فتح", "Reopen")
                              : t("تمت", "Completed"),
                            () =>
                              save({
                                ...s,
                                visits: visits.map((a) =>
                                  a.id === v.id ? { ...a, done: !a.done } : a,
                                ),
                              }),
                          ),
                          b(t("حذف", "Delete"), async () => {
                            if (await authorize())
                              confirm(t("حذف الموعد؟", "Delete visit?"), () =>
                                activate({
                                  ...s,
                                  visits: visits.filter((a) => a.id !== v.id),
                                }),
                              );
                          }),
                        ),
                      ),
                    ),
                  )}
                </View>
              )}
              {p === 7 &&
                box(
                  lang,
                  b(
                    s.dark ? t("نهاري", "Light mode") : t("ليلي", "Dark mode"),
                    () => save({ ...s, auto: false, dark: !s.dark }),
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
                      "تُحجز أقرب 60 لحظة. افتح التطبيق يوميًا وبعد السفر أو إعادة التشغيل. قد يوقف النظام التنبيهات أو يؤجل التجديد.",
                      "Queues the next 60 times. Open daily, after travel and after reboot. The system may delay renewal or block alerts.",
                    ),
                  ),
                  b(titles[8], () => nav(8)),
                  b(
                    t("مظهر النظام", "System theme"),
                    () => save({ ...s, auto: !s.auto }),
                    !!s.auto,
                  ),
                  b(
                    t("وضع كبار السن", "Large controls"),
                    () => save({ ...s, senior: !s.senior }),
                    !!s.senior,
                  ),
                  !web &&
                    box(
                      l(coverage || t("تعذرت القراءة", "Unknown")),
                      s.enabled &&
                        l(
                          alerts?.background
                            ? t(
                                "التجديد بالخلفية مسجّل",
                                "Background refresh registered",
                              )
                            : t(
                                "التجديد بالخلفية غير متاح",
                                "Background refresh unavailable",
                              ),
                          15,
                        ),
                      alerts?.renewal &&
                        l(
                          t(
                            "تنبيه تجديد التغطية مجدول",
                            "Coverage warning scheduled",
                          ),
                          15,
                        ),
                      s.enabled &&
                        b(
                          t("تحديث التذكيرات الآن", "Refresh reminders now"),
                          () => refresh(s, true),
                        ),

                      b(
                        t(
                          "تنبيه تجريبي بعد 10 ثوان",
                          "Test alert in 10 seconds",
                        ),
                        async () => {
                          if (testResult === "checking") return;
                          setTestResult("checking");
                          try {
                            setTestResult(await waitForAlerts(D.testAlert(), 45000));
                          } catch {
                            setTestResult("failed");
                          }
                        },
                      ),
                      testResult && (
                        <View accessibilityLiveRegion="polite" accessibilityRole="alert">
                          {l(testResult === "checking"
                            ? t("جارٍ التحقق من التسجيل…", "Checking registration…")
                            : testResult === "denied"
                            ? t("الإذن مرفوض. اسمح بالإشعارات ثم أعد الاختبار.", "Permission denied. Allow notifications and retry.")
                            : testResult === "registered"
                            ? t("سُجّل الاختبار. تحقق من ظهوره بعد عشر ثوانٍ.", "Test registered. Check for a banner in ten seconds.")
                            : t("لم يتأكد تسجيل الاختبار. لا تعتمد على التنبيهات. أعد تشغيل الجهاز ثم أعد الاختبار.", "Test not confirmed. Do not rely on alerts. Restart your device and retry."))}
                        </View>
                      ),
                      (testResult === "denied" || testResult === "failed" || alerts?.allowed === false) &&
                        b(t("فتح إعدادات التطبيق", "Open app settings"), () => Linking.openSettings()),
                      b(
                        t("صامت", "Silent"),
                        () => save({ ...s, silent: !s.silent }),
                        !!s.silent,
                      ),
                      ...(["lead", "follow"] as const).map((k, i) =>
                        box(
                          l(
                            i
                              ? t(
                                  "متابعة عند عدم التسجيل بالدقائق",
                                  "Follow-up minutes if unlogged",
                                )
                              : t("تنبيه مسبق بالدقائق", "Advance minutes"),
                          ),
                          row(
                            ...[0, 5, 10, 15, 30].map((n) =>
                              b(
                                n ? String(n) : t("إيقاف", "Off"),
                                () => save({ ...s, [k]: n }),
                                (s[k] ?? 0) === n,
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  l(info),
                )}
              {p === 8 &&
                box(
                  !web &&
                    b(
                      t(
                        "قفل الجهاز عند العودة",
                        "Device authentication on return",
                      ),
                      async () => {
                        if (await D.authenticate("MediTime"))
                          await save({ ...s, biometric: !s.biometric });
                      },
                      !!s.biometric,
                    ),
                  !web &&
                    box(
                      l(
                        t(
                          "نسخة على الجهاز فقط. حذف التطبيق أو فقدان المفتاح قد يفقدها.",
                          "Device copy only. Uninstalling or losing the key may remove access.",
                        ),
                        15,
                      ),
                      b(t("حفظ نسخة محلية", "Save device copy"), async () => {
                        if (await authorize())
                          confirm(
                            t(
                              "استبدال النسخة المحلية؟",
                              "Replace device copy?",
                            ),
                            async () => {
                              lock(true);
                              try {
                                await D.checkpoint(s);
                                setReady(true);
                                warn(t("تم الحفظ", "Saved"));
                              } catch {
                                warn(t("تعذر الحفظ", "Save failed"));
                              } finally {
                                lock(false);
                              }
                            },
                          );
                      }),
                      (checkpointReady || D.hasCheckpoint()) &&
                        b(
                          t("استعادة النسخة المحلية", "Restore device copy"),
                          async () => {
                            if (await authorize()) {
                              const x = await D.readCheckpoint();
                              confirm(
                                t(
                                  "استبدال الكل؟ عدد الأدوية في الملف النشط ",
                                  "Replace all? Active medicine count ",
                                ) + x.meds.length,
                                () => replace(x),
                              );
                            }
                          },
                        ),
                    ),
                  !web &&
                    D.hasLegacy() &&
                    b(
                      t("فحص نسخة قديمة معلّقة", "Inspect pending legacy copy"),
                      async () => {
                        if (await authorize()) {
                          const x = await D.legacy();
                          confirm(
                            t(
                              "استبدال الكل بهذه النسخة؟ ",
                              "Replace with this copy? ",
                            ) +
                              x.meds.length +
                              " · " +
                              Object.keys(x.log).length,
                            () => replace(x),
                          );
                        }
                      },
                    ),
                  !web &&
                    D.hasProtection() &&
                    b(
                      t("استعادة ما قبل الاستبدال", "Undo previous restore"),
                      async () => {
                        if (await authorize()) {
                          const x = await D.rollback();
                          confirm(t("استبدال السجل؟", "Replace records?"), () =>
                            replace(x),
                          );
                        }
                      },
                    ),
                  !web &&
                    l(
                      t(
                        "احتفظ بنسخة حديثة. لا يمكن استعادة كلمة المرور.",
                        "Keep a recent copy. Passwords cannot be recovered.",
                      ),
                    ),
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
                    input(
                      t(
                        "اسم جديد لاستيراد شخص دون استبدال",
                        "New name to import without replacing",
                      ),
                      importName,
                      setImportName,
                    ),
                  !web &&
                    pw.length >= 12 &&
                    importName.trim() !== "" &&
                    b(
                      t("استيراد شخص مستقل", "Import one profile"),
                      async () => {
                        if (!(await authorize())) return;
                        const copy = await D.restore(pw);
                        if (!copy) return;
                        const merged = mergeProfile(s, copy, importName);
                        confirm(
                          t(
                            "إضافة ملف محلي مع تذكيراته؟",
                            "Add local profile including its reminders?",
                          ),
                          () => save(merged, 11, false, true),
                        );
                      },
                    ),
                  !web &&
                    pw.length >= 12 &&
                    row(
                      b(
                        t("نسخة للشخص الحالي فقط", "Back up current person"),
                        async () => {
                          if (await authorize()) {
                            await D.backup(activeBackup(s), pw);
                            pass("");
                          }
                        },
                      ),
                      b(t("نسخ مشفر", "Encrypted backup"), async () => {
                        if (!(await authorize())) return;
                        await D.backup(s, pw);
                        pass("");
                      }),
                      b(t("استعادة", "Restore"), async () => {
                        if (!(await authorize())) return;
                        let x = await D.restore(pw);
                        if (!x) return;
                        if (!x.meds.every(valid) || !x.log) throw Error();
                        confirm(
                          t(
                            "استبدال كل البيانات؟ ملفات ",
                            "Replace all data? Profiles ",
                          ) +
                            (1 + (x.family?.length ?? 0)) +
                            t(" · أدوية الملف النشط ", " · Active medicines ") +
                            x.meds.length,
                          () => replace(x),
                        );
                      }),
                    ),
                  b(
                    t("مسح كل البيانات", "Erase all data"),
                    async () =>
                      (await authorize()) &&
                      confirm(t("مسح نهائي؟", "Erase permanently?"), () => {
                        edit(blank());
                        search("");
                        pass("");
                        setReady(false);
                        return activate(initial);
                      }),
                  ),
                )}
            </>
          )}
        </ScrollView>
        {s.ready && (
          <Navigation
            titles={titles}
            page={p}
            nav={nav}
            ink={ink}
            paper={paper}
            busy={busy}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
