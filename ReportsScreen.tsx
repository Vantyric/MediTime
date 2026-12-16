import type { Controls } from "./Controls";
import { type State, type Entry, csv, dateRange, localDigits } from "./core";
import React from "react";
import { View, Platform } from "react-native";
const web = Platform.OS === "web";
export function ReportsScreen({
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
}: Controls & {
  s: State;
  current: string;
  states: string[];
  data: Entry[];
  period: number;
  range: (i: number) => void;
  filter: string;
  filterBy: (id: string) => void;
  share: (f: string, v: string) => Promise<void>;
  today: string;
  dir: string;
  custom?: [string, string];
  setCustom: (v?: [string, string]) => void;
}) {
  const [from, setFrom] = React.useState(custom?.[0] ?? today),
    [to, setTo] = React.useState(custom?.[1] ?? today),
    [error, setError] = React.useState(false);
  const taken = data.filter((e) => !e.manual && e.status === 1).length,
    total = data.filter((e) => !e.manual && e.status).length;
  let report = [
    s.ar
      ? ["التاريخ", "الوقت", "الدواء", "الجرعة", "الحالة"]
      : ["Date", "Time", "Medicine", "Dose", "Status"],
    ...data.map((e) => [
      e.date,
      e.time,
      e.name,
      e.dose,
      states[e.status] + (e.manual ? t(" · يدوي", " · Manual") : ""),
    ]),
  ];
  return box(
    l(
      t("الالتزام", "Adherence") +
        " · " +
        (total ? Math.round((taken * 100) / total) + "%" : "—"),
      24,
    ),
    l(
      t("مأخوذة من الجرعات المحسومة", "Taken out of resolved doses") +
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
    data.some((e) => e.manual) &&
      l(
        t(
          "التسجيلات اليدوية ضمن العدد وخارج نسبة الالتزام",
          "Manual records count in totals but not adherence",
        ),
      ),
    row(
      ...[0, 1, 7, 30].map((i) =>
        b(
          i ? String(i) + t(" يوم", " days") : t("الكل", "All"),
          () => {
            setCustom(undefined);
            range(i);
          },
          !custom && period === i,
        ),
      ),
    ),
    row(
      ...s.meds.map((x) =>
        b(x.name, () => filterBy(filter === x.id ? "" : x.id), filter === x.id),
      ),
    ),
    ...states.map((v, i) => {
      const count = data.filter((e) => e.status === i).length;
      return box(
        l(v + " · " + count),
        <View
          accessible={false}
          style={{ backgroundColor: "#bad8ce", height: 9, borderRadius: 5 }}
        >
          <View
            style={{
              backgroundColor: "#00725e",
              height: 9,
              borderRadius: 5,
              width: ((data.length ? (100 * count) / data.length : 0) +
                "%") as `${number}%`,
            }}
          />
        </View>,
      );
    }),
    input(t("من تاريخ", "From date"), from, setFrom),
    input(t("إلى تاريخ", "Through date"), to, setTo),
    b(
      t("تطبيق الفترة", "Apply dates"),
      () => {
        const a = localDigits(from),
          z = localDigits(to);
        if (!dateRange(a, z, today)) {
          setError(true);
          return;
        }
        setError(false);
        setCustom([a, z]);
      },
      !!custom,
    ),
    error &&
      l(
        t(
          "تحقق من التاريخين بصيغة YYYY-MM-DD حتى اليوم",
          "Check dates in YYYY-MM-DD through today",
        ),
      ),
    custom && l(custom.join(" — ")),

    l(
      current +
        " · " +
        today +
        " · " +
        t("السجل لا يثبت التناول الفعلي", "Records do not prove intake"),
      15,
    ),
    ...report.slice(1, 4).map((r) => l(r.join(" · "), 14)),
    b("JSON", () =>
      share(
        "report.json",
        JSON.stringify({ generated: today, entries: report }),
      ),
    ),
    b("CSV", () => share("report.csv", csv(report))),
    !web &&
      b("PDF", () =>
        share(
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
                        v.replaceAll("&", "&amp;").replaceAll("<", "&lt;") +
                        "</td>",
                    )
                    .join("") +
                  "</tr>",
              )
              .join("") +
            "</table></body></html>",
        ),
      ),
  );
}
