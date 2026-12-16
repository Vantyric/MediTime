export type Med = {
  id: string;
  name: string;
  strength: string;
  dose: string;
  group: string;
  start: string;
  end: string;
  times: string;
  days: number[];
  stock: number;
  low: number;
  photo?: string;
};
export type Entry = {
  id: string;
  name: string;
  dose: string;
  date: string;
  time: string;
  status: number;
  until?: number;
  deducted?: boolean;
};
export type State = {
  meds: Med[];
  log: Record<string, Entry>;
  ar: boolean;
  dark: boolean;
  enabled: boolean;
  ready: boolean;
};
export const initial: State = {
  meds: [],
  log: {},
  ar: true,
  dark: false,
  enabled: false,
  ready: false,
};
export function day(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function shift(s: string, n: number) {
  let d = new Date(s + "T12:00");
  d.setDate(d.getDate() + n);
  return day(d);
}
export function valid(m: Med) {
  let t = m.times.split(",");
  return !!(
    m.name.trim() &&
    m.dose.trim() &&
    m.days.length &&
    m.days.every((x) => Number.isInteger(x) && x >= 0 && x < 7) &&
    [m.start, m.end].every(
      (s) => /^\d{4}-\d\d-\d\d$/.test(s) && shift(s, 0) === s,
    ) &&
    m.start <= m.end &&
    m.end <= shift(m.start, 3660) &&
    [m.stock, m.low].every((x) => Number.isSafeInteger(x) && x >= 0) &&
    t.length === new Set(t).size &&
    t.every((x) => /^([01]\d|2[0-3]):[0-5]\d$/.test(x))
  );
}
export const key = (e: Entry) => [e.id, e.date, e.time].join("/");
export const due = (e: Entry) =>
  e.until || new Date(e.date + "T" + e.time).getTime();
export function rows(s: State, from: string, to = from, now = Date.now()) {
  let out = new Map<string, Entry>();
  for (let e of Object.values(s.log))
    if (e.date >= from && e.date <= to) out.set(key(e), e);
  for (let m of s.meds) {
    for (
      let date = m.start > from ? m.start : from;
      date <= to && date <= m.end;
      date = shift(date, 1)
    ) {
      if (!m.days.includes(new Date(date + "T12:00").getDay())) continue;
      for (let time of m.times.split(",")) {
        let e = { id: m.id, name: m.name, dose: m.dose, date, time, status: 0 };
        if (!out.has(key(e))) out.set(key(e), e);
      }
    }
  }
  return [...out.values()]
    .map((e) => (!e.status && due(e) + 3600000 < now ? { ...e, status: 2 } : e))
    .sort((a, b) => due(a) - due(b));
}
export function mark(s: State, e: Entry, status: number, until?: number) {
  let before = !!s.log[key(e)]?.deducted;
  let deducted =
    status === 1 &&
    (before || s.meds.some((m) => m.id === e.id && m.stock > 0));
  let diff = Number(before) - Number(deducted);
  return {
    ...s,
    log: { ...s.log, [key(e)]: { ...e, status, until, deducted } },
    meds: s.meds.map((m) =>
      m.id === e.id ? { ...m, stock: m.stock + diff } : m,
    ),
  };
}
export function change(s: State, id: string, m?: Med, now = Date.now()) {
  let log = { ...s.log };
  for (let k in log) if (log[k].id === id && !log[k].status) delete log[k];
  let old = s.meds.find((x) => x.id === id);
  if (old)
    for (let e of rows(
      { ...s, meds: [old] },
      old.start,
      day(new Date(now)),
      now,
    ))
      if (e.id === id && due(e) < now) log[key(e)] = e;
  return {
    ...s,
    log,
    meds: [...s.meds.filter((x) => x.id !== id), ...(m ? [m] : [])],
  };
}
export async function sync(
  s: State,
  api: {
    clear: () => Promise<void>;
    allowed: () => Promise<boolean>;
    add: (id: string, time: number) => Promise<unknown>;
  },
  now = Date.now(),
) {
  await api.clear();
  if (!s.enabled) return "";
  if (!(await api.allowed())) return "denied";
  let d = day(new Date(now)),
    list = rows(s, shift(d, -1), shift(d, 30), now).filter(
      (e) => !e.status && due(e) > now && s.meds.some((m) => m.id === e.id),
    );
  for (let e of list.slice(0, 60)) await api.add(key(e), due(e));
  return list.length > 60 ? "limit" : "";
}
export function csv(data: string[][]) {
  return (
    "\ufeff" +
    data
      .map((r) =>
        r
          .map(
            (x) =>
              '"' +
              (/^[\s]*[=+@-]/.test(x) ? "'" : "") +
              x.replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\r\n")
  );
}
