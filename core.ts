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
  form?: string;
  unit?: string;
  notes?: string;
  expires?: string;
  scientific?: string;
  maker?: string;
  interval?: number;
  monthly?: boolean;
  asNeeded?: boolean;
  archived?: boolean;
  paused?: boolean;
  favorite?: boolean;
  quantity?: number;
};
export type Entry = {
  id: string;
  name: string;
  dose: string;
  date: string;
  time: string;
  status: number;
  until?: number;
  manual?: boolean;
  deducted?: boolean;
  amount?: number;
};
export type Visit = {
  id: string;
  name: string;
  date: string;
  time: string;
  notes: string;
  lead: number;
  done: boolean;
};
export type Person = {
  portrait?: string;
  meds: Med[];
  log: Record<string, Entry>;
  visits?: Visit[];
  name?: string;
  movements?: string[];
};
export type State = Person & {
  schema?: number;
  family?: Person[];
  senior?: boolean;
  auto?: boolean;
  lead?: number;
  follow?: number;
  silent?: boolean;
  biometric?: boolean;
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
// Hermes may keep the old Date offset while Intl already reflects travel.
// Use platform calendar fields only while the two disagree. Snoozes stay absolute.
let clock: Intl.DateTimeFormat | undefined;
const wallCache = new Map<string, number>();
function localFields(ms: number) {
  const fields: Record<string, string> = {};
  for (const { type, value } of clock!.formatToParts(ms)) fields[type] = value;
  const hour = fields.hour === "24" ? "00" : fields.hour;
  return (
    fields.year +
    "-" +
    fields.month +
    "-" +
    fields.day +
    "T" +
    hour +
    ":" +
    fields.minute
  );
}
export function refreshClock(zone?: string, now = Date.now()) {
  wallCache.clear();
  clock = undefined;
  try {
    clock = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      calendar: "gregory",
      numberingSystem: "latn",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    if (!zone && Math.abs(new Date(localFields(now)).getTime() - now) < 60000)
      clock = undefined;
  } catch {
    clock = undefined;
  }
}
export function wallTime(date: string, time: string) {
  const text = date + "T" + time;
  if (!clock) return new Date(text).getTime();
  const hit = wallCache.get(text);
  if (hit !== undefined) return hit;
  const target = Date.parse(text + "Z");
  // Match the native Date convention: first occurrence in a fold, move
  // forward by the size of a gap. Offset jumps need not be a whole hour.
  const offset = (at: number) => Date.parse(localFields(at) + "Z") - at;
  const prior = offset(target - 86400000),
    later = offset(target + 86400000);
  let ms = target - prior;
  if (prior !== later && localFields(ms) !== text) {
    const candidate = target - later;
    if (localFields(candidate) === text) ms = candidate;
  }
  if (wallCache.size < 2048) wallCache.set(text, ms);
  return ms;
}
export function day(d = new Date()) {
  if (clock && Number.isFinite(d.getTime()))
    return localFields(d.getTime()).slice(0, 10);
  return calendarDate(d);
}
function calendarDate(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function shift(s: string, n: number) {
  let d = new Date(s + "T12:00");
  d.setDate(d.getDate() + n);
  return calendarDate(d);
}
export const amountOK = (x: number) =>
  Number.isFinite(x) &&
  x >= 0 &&
  x <= Number.MAX_SAFE_INTEGER &&
  (Number.isSafeInteger(x) || Number(x.toFixed(3)) === x);
export const round = (x: number) => Number(x.toFixed(3));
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
    [m.stock, m.low, m.quantity ?? 1].every(amountOK) &&
    (m.quantity ?? 1) > 0 &&
    (m.interval === undefined ||
      (Number.isSafeInteger(m.interval) &&
        m.interval >= 1 &&
        m.interval <= 3660)) &&
    (!m.expires ||
      (/^\d{4}-\d\d-\d\d$/.test(m.expires) &&
        shift(m.expires, 0) === m.expires)) &&
    t.length === new Set(t).size &&
    (m.asNeeded
      ? m.times === ""
      : t.every((x) => /^([01]\d|2[0-3]):[0-5]\d$/.test(x)))
  );
}
export const key = (e: Entry) => [e.id, e.date, e.time].join("/");
export const due = (e: Entry) => e.until || wallTime(e.date, e.time);
function* occurrences(meds: Med[], from: string, to: string): Generator<Entry> {
  for (const m of meds) {
    if (m.archived || m.asNeeded) continue;
    const hours = m.times.split(",");
    for (
      let date = m.start > from ? m.start : from;
      date <= to && date <= m.end;
      date = shift(date, 1)
    ) {
      if (m.monthly && date.slice(8) !== m.start.slice(8)) continue;
      if (
        m.interval &&
        Math.round((Date.parse(date) - Date.parse(m.start)) / 86400000) %
          m.interval
      )
        continue;
      if (!m.days.includes(new Date(date + "T12:00").getDay())) continue;
      for (const time of hours) {
        let e = { id: m.id, name: m.name, dose: m.dose, date, time, status: 0 };
        yield e;
      }
    }
  }
}
export function rows(s: State, from: string, to = from, now = Date.now()) {
  let out = new Map<string, Entry>();
  for (let e of Object.values(s.log))
    if (e.date >= from && e.date <= to) out.set(key(e), e);
  for (const e of occurrences(s.meds, from, to))
    if (!out.has(key(e))) out.set(key(e), e);
  return [...out.values()]
    .map((e) => (!e.status && due(e) + 3600000 < now ? { ...e, status: 2 } : e))
    .sort((a, b) => due(a) - due(b));
}
export function mark(s: State, e: Entry, status: number, until?: number) {
  const old = s.log[key(e)];
  const med = s.meds.find((m) => m.id === e.id);
  const before = old?.deducted ? (old.amount ?? 1) : 0;
  const amount =
    status === 1
      ? before ||
        (med && med.stock >= (med.quantity ?? 1) ? (med.quantity ?? 1) : 0)
      : 0;
  const diff = round(before - amount);
  return {
    ...s,
    log: {
      ...s.log,
      [key(e)]: { ...e, status, until, deducted: amount > 0, amount },
    },
    movements:
      diff && med
        ? [
            new Date().toISOString() + " · " + med.name + " · " + diff,
            ...(s.movements ?? []),
          ]
        : s.movements,
    meds: s.meds.map((m) =>
      m.id === e.id ? { ...m, stock: round(m.stock + diff) } : m,
    ),
  };
}
export function person(s: Person): Person {
  return {
    name: s.name,
    portrait: s.portrait,
    meds: s.meds,
    log: s.log,
    visits: s.visits,
    movements: s.movements,
  };
}
export function switchPerson(s: State, i: number): State {
  const family = [...(s.family ?? [])];
  const target = family[i];
  if (!target) throw Error();
  family[i] = person(s);
  return { ...s, ...person(target), family };
}
export function change(s: State, id: string, m?: Med, now = Date.now()) {
  let log = { ...s.log };
  for (let k in log)
    if (
      log[k].id === id &&
      !log[k].status &&
      (!m ||
        m.archived ||
        !m.times.split(",").includes(log[k].time) ||
        log[k].date < m.start ||
        log[k].date > m.end ||
        !m.days.includes(new Date(log[k].date + "T12:00").getDay()))
    )
      delete log[k];
  let old = s.meds.find((x) => x.id === id);
  if (old && !old.archived)
    for (let e of rows(
      { ...s, meds: [old] },
      old.start,
      day(new Date(now)),
      now,
    ))
      if (e.id === id && due(e) < now) log[key(e)] = e;
  return {
    ...s,
    movements:
      m && m.stock !== (old?.stock ?? 0)
        ? [
            new Date().toISOString() +
              " · " +
              m.name +
              " · " +
              round(m.stock - (old?.stock ?? 0)),
            ...(s.movements ?? []),
          ]
        : s.movements,
    log,
    meds: [...s.meds.filter((x) => x.id !== id), ...(m ? [m] : [])],
  };
}
export function plan(s: State, now = Date.now(), horizon = 30) {
  const d = day(new Date(now)),
    times = new Set<number>();
  function insert(ms: number) {
    if (ms > now) times.add(ms);
  }
  for (const p of [person(s), ...(s.family ?? [])]) {
    // Stream only active occurrences and look up overrides by key. Neither
    // a full history scan nor sorting expanded rows is needed for alarms.
    const active = p.meds.filter(
      (m) => !m.paused && !m.archived && !m.asNeeded,
    );
    for (const slot of occurrences(active, shift(d, -1), shift(d, horizon))) {
      const e = p.log[key(slot)] ?? slot;
      if (e.status) continue;
      const ms = due(e);
      insert(ms);
      if (s.lead && !e.until) insert(ms - s.lead * 60000);
      if (s.follow) insert(ms + s.follow * 60000);
    }
    for (const v of p.visits ?? [])
      if (!v.done && v.date <= shift(d, horizon)) {
        const ms = wallTime(v.date, v.time);
        insert(ms);
        insert(ms - v.lead * 60000);
      }
  }
  return [...times].sort((a, b) => a - b);
}
// Keep only the nearest requests on the OS. A separate generic reminder
// prompts renewal before remaining entries fall outside this window.
export function windowPlan(s: State, now = Date.now()) {
  let times = plan(s, now);
  const profiles = [person(s), ...(s.family ?? [])];
  const extendsBeyond = (days: number) => {
    const edge = shift(day(new Date(now)), days);
    return profiles.some(
      (p) =>
        p.meds.some(
          (m) => !m.archived && !m.paused && !m.asNeeded && m.end > edge,
        ) || p.visits?.some((v) => !v.done && v.date > edge),
    );
  };
  let days = 30;
  // Expand only sparse calendars. Never generate a decade of dense history.
  if (times.length <= 60 && extendsBeyond(days)) {
    days = 366;
    times = plan(s, now, days);
  }
  const limited = times.length > 60;
  const slots = times.slice(0, 60);
  const last = slots.at(-1);
  const more = limited || extendsBeyond(days);
  const edge =
    last ?? new Date(shift(day(new Date(now)), days) + "T12:00").getTime();
  const span = edge - (slots[0] ?? now);
  let warning = more
    ? edge - Math.min(86400000, Math.max(60000, Math.floor(span / 4)))
    : undefined;
  // Do not compete with a scheduled dose. Dense minute-by-minute queues
  // can still use an off-minute instant.
  if (warning && slots.includes(warning)) warning -= 30000;
  if (warning && warning <= now && edge > now + 20000) warning = edge - 15000;
  return {
    slots,
    limited,
    warning: warning && warning > now ? warning : undefined,
  };
}
export function localDigits(text: string) {
  return text
    .replace(/[٠-٩۰-۹]/g, (ch) => String(ch.charCodeAt(0) % 16))
    .replaceAll("٫", ".")
    .replaceAll("،", ",");
}
export async function sync(
  s: State,
  api: {
    clear: () => Promise<unknown>;
    allowed: () => Promise<boolean>;
    add: (id: string, time: number) => Promise<unknown>;
    renew?: (id: string, time: number) => Promise<unknown>;
    pending?: () => Promise<string[]>;
    settle?: () => Promise<void>;
    remove?: (id: string) => Promise<unknown>;
  },
  now = Date.now(),
) {
  if (!s.enabled) {
    // Returning from the permission prompt also runs reconciliation.
    // A test explicitly requested from Settings is independent of the schedule.
    if (s.ready && api.pending && api.remove) {
      for (const id of await api.pending())
        if (id !== "test") await api.remove(id);
    } else await api.clear();
    return "";
  }
  if (!(await api.allowed())) {
    await api.clear();
    return "denied";
  }
  const { slots: times, limited, warning } = windowPlan(s, now);
  const desired = new Map(
    times
      .slice(0, 60)
      .map(
        (ms) =>
          ["mt-" + Number(s.ar) + Number(!!s.silent) + "-" + ms, ms] as const,
      ),
  );
  if (warning && api.renew)
    desired.set(
      "renew-" + Number(s.ar) + Number(!!s.silent) + "-" + warning,
      warning,
    );
  // Verify what survived OS registration, including the renewal request.
  // Only repair missing IDs. Never churn confirmed reminders on a partial write.
  const reconcile = !!(api.pending && api.remove);
  if (!reconcile) await api.clear();
  let existing = new Set(reconcile ? await api.pending!() : []);
  const stale = (id: string) => id !== "test" && !desired.has(id);
  for (let attempt = 0; attempt < (reconcile ? 2 : 1); attempt++) {
    let failed = false;
    for (const id of existing)
      if (stale(id)) {
        try {
          await api.remove!(id);
        } catch {
          failed = true;
        }
      }
    for (const [id, ms] of desired) {
      if (existing.has(id)) continue;
      try {
        await (id.startsWith("renew-") && api.renew ? api.renew : api.add)(
          id,
          ms,
        );
      } catch {
        failed = true;
      }
    }
    if (!reconcile) {
      if (failed) throw Error("Partial reminder refresh");
      break;
    }
    existing = new Set(await api.pending!());
    if (
      ![...existing].some(stale) &&
      [...desired.keys()].every((id) => existing.has(id))
    )
      break;
    if (attempt === 1) throw Error("Partial reminder refresh");
    if (api.settle) {
      await api.settle();
      existing = new Set(await api.pending!());
    }
  }
  return limited ? "limit" : "";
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

// Authentication protects the bytes. Validate the schema separately before replacement.
export function validateSnapshot(raw: unknown): State {
  const s = raw as State;
  const idOK = (v: string) =>
    typeof v === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(v);
  const isRecord = (v: unknown) =>
    !!v && typeof v === "object" && !Array.isArray(v);
  if (
    !isRecord(s) ||
    !Array.isArray(s.meds) ||
    !isRecord(s.log) ||
    ![s.ready, s.ar, s.dark, s.enabled].every((v) => typeof v === "boolean")
  )
    throw Error("Invalid snapshot");
  if (s.schema !== undefined && s.schema !== 2) throw Error();
  for (const x of [s.senior, s.auto, s.silent, s.biometric])
    if (x !== undefined && typeof x !== "boolean") throw Error();
  for (const x of [s.follow, s.lead])
    if (x !== undefined && (!Number.isInteger(x) || x < 0 || x > 60))
      throw Error();
  if (s.family !== undefined) {
    if (!Array.isArray(s.family)) throw Error();
    for (const p of s.family) {
      if (
        !p ||
        p === s ||
        "family" in p ||
        !Array.isArray(p.meds) ||
        !isRecord(p.log)
      )
        throw Error();
      validateSnapshot({ ...initial, ...p });
    }
  }
  if (
    (s.portrait !== undefined &&
      (typeof s.portrait !== "string" ||
        s.portrait.length > 1500100 ||
        !/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+={0,2}$/.test(
          s.portrait,
        ))) ||
    (s.name !== undefined && typeof s.name !== "string") ||
    (s.movements !== undefined &&
      (!Array.isArray(s.movements) ||
        s.movements.some((x) => typeof x !== "string")))
  )
    throw Error();
  if (
    s.visits !== undefined &&
    (!Array.isArray(s.visits) ||
      s.visits.some(
        (v) =>
          !idOK(v.id) ||
          typeof v.name !== "string" ||
          typeof v.notes !== "string" ||
          typeof v.done !== "boolean" ||
          !Number.isInteger(v.lead) ||
          v.lead < 0 ||
          v.lead > 1440 ||
          !/^\d{4}-\d\d-\d\d$/.test(v.date) ||
          shift(v.date, 0) !== v.date ||
          !/^([01]\d|2[0-3]):[0-5]\d$/.test(v.time),
      ))
  )
    throw Error();
  const seen = new Set<string>();
  for (const m of s.meds) {
    if (
      !isRecord(m) ||
      !idOK(m.id) ||
      seen.has(m.id) ||
      ![m.strength, m.group, m.name, m.dose, m.times, m.start, m.end].every(
        (v) => typeof v === "string",
      ) ||
      !Array.isArray(m.days) ||
      !valid(m.interval === 0 ? { ...m, interval: 1 } : m) ||
      [m.form, m.unit, m.notes, m.expires, m.scientific, m.maker].some(
        (x) => x !== undefined && typeof x !== "string",
      ) ||
      [m.archived, m.paused, m.favorite, m.monthly, m.asNeeded].some(
        (x) => x !== undefined && typeof x !== "boolean",
      ) ||
      new Set(m.days).size !== m.days.length ||
      (m.photo !== undefined &&
        (typeof m.photo !== "string" ||
          m.photo.length > 1500100 ||
          !/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(m.photo)))
    )
      throw Error("Invalid medicine");
    seen.add(m.id);
  }
  for (const [k, e] of Object.entries(s.log)) {
    if (
      !isRecord(e) ||
      !idOK(e.id) ||
      k !== key(e) ||
      (e.manual !== undefined && typeof e.manual !== "boolean") ||
      (e.amount !== undefined && !amountOK(e.amount)) ||
      ![e.name, e.dose, e.date, e.time].every((v) => typeof v === "string") ||
      !/^\d{4}-\d\d-\d\d$/.test(e.date) ||
      shift(e.date, 0) !== e.date ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(e.time) ||
      ![0, 1, 2, 3].includes(e.status) ||
      (e.until !== undefined &&
        (!Number.isSafeInteger(e.until) ||
          !Number.isFinite(new Date(e.until).getTime()))) ||
      (e.deducted !== undefined && typeof e.deducted !== "boolean")
    )
      throw Error("Invalid history");
  }
  return s;
}

export function activeBackup(s: State): State {
  return validateSnapshot({
    ...initial,
    ...person(s),
    ar: s.ar,
    dark: s.dark,
    ready: true,
    schema: 2,
  });
}
export function mergeProfile(s: State, copy: State, name: string): State {
  const checked = validateSnapshot(copy);
  const label = name.trim();
  if (
    !label ||
    checked.family?.length ||
    label === s.name ||
    s.family?.some((x) => x.name === label)
  )
    throw Error("Choose a unique profile and a single-person file");
  return validateSnapshot({
    ...s,
    family: [...(s.family ?? []), { ...person(checked), name: label }],
  });
}
export function dateRange(from: string, to: string, today: string) {
  return (
    [from, to].every((x) => /^\d{4}-\d\d-\d\d$/.test(x) && shift(x, 0) === x) &&
    from <= to &&
    to <= today
  );
}

// A retrospective log entry only. It never creates a future scheduled event.
export function recordManual(s: State, id: string, now = Date.now()) {
  const m = s.meds.find((m) => m.id === id);
  const date = day(new Date(now));
  if (!m?.asNeeded || m.archived || date < m.start || date > m.end)
    throw Error("Inactive");
  const ts = new Date(now);
  const time = clock
    ? localFields(now).slice(-5)
    : String(ts.getHours()).padStart(2, "0") +
      ":" +
      String(ts.getMinutes()).padStart(2, "0");
  const entry = {
    id,
    name: m.name,
    dose: m.dose,
    date,
    time,
    status: 1,
    manual: true,
  };
  if (s.log[key(entry)]) throw Error("Already recorded this minute");
  return mark(s, entry, 1);
}

// Only bound the UI wait. Native scheduling remains serialized even if late.
export async function waitForAlerts<T>(
  operation: Promise<T>,
  ms = 10000,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      operation,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(Error("Reminder timeout")), ms);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

export async function confirmedTest(
  submit: () => Promise<unknown>,
  pending: () => Promise<string[]>,
  wait: () => Promise<void>,
  cancelPrevious?: () => Promise<unknown>,
) {
  if (cancelPrevious && (await pending()).includes("test")) {
    await cancelPrevious();
    if ((await pending()).includes("test"))
      throw Error("Previous test still pending");
  }
  for (let i = 0; i < 2; i++) {
    try {
      await submit();
    } catch {
      /* A rejected call can still have registered. */
    }
    if ((await pending()).includes("test")) return;
    if (i === 0) {
      await wait();
      if ((await pending()).includes("test")) return;
    }
  }
  throw Error("Test notification not registered");
}
export async function authorizeSession(
  required: boolean,
  authenticate: () => Promise<boolean>,
) {
  if (!required) return true;
  try {
    return (await authenticate()) === true;
  } catch {
    return false;
  }
}
