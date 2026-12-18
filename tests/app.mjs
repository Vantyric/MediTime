import test from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  valid,
  rows,
  mark,
  change,
  sync,
  day,
  due,
  csv,
} from "../core.ts";
import { open, seal } from "../vault.ts";
const d = "2026-12-16",
  now = new Date(d + "T06:00").getTime();
const m = {
  name: "Sample",
  strength: "",
  dose: "Example",
  group: "",
  times: "08:00,20:00",
  start: d,
  end: "2026-12-31",
  days: [3],
  stock: 5,
  low: 2,
  id: "x",
};
let s = change({ ...initial, enabled: true }, "x", m, now),
  e = rows(s, d, d, now)[0];
test("weekly inclusive", () => {
  assert.ok(valid(m));
  assert.equal(rows(s, d, m.end).length, 6);
});
test("duplicates", () => assert.ok(!valid({ ...m, times: "08:00,08:00" })));
test("bad date", () => assert.ok(!valid({ ...m, end: "2026-02-30" })));
test("stock correction", () => {
  let a = mark(mark(s, e, 1), e, 1);
  assert.equal(a.meds[0].stock, 4);
  assert.equal(mark(a, e, 3).meds[0].stock, 5);
});
test("edit, delete and retain past", () => {
  let a = change(s, "x", { ...m, name: "B" }, now);
  assert.equal(a.meds[0].name, "B");
  assert.equal(rows(change(a, "x", undefined, now + 10800000), d).length, 1);
});
test("permission denial and cancellation", async () => {
  let calls = [];
  let api = {
    clear: async () => calls.splice(0),
    allowed: async () => true,
    add: async (id) => calls.push(id),
  };
  await sync(s, api, now);
  await sync(s, api, now);
  assert.equal(calls.length, 6);
  assert.equal(
    await sync(s, { ...api, allowed: async () => false }, now),
    "denied",
  );
  assert.equal(calls.length, 0);
});
test("timezone wall clock", () => {
  let old = process.env.TZ;
  process.env.TZ = "UTC";
  let a = due(e);
  process.env.TZ = "Asia/Baghdad";
  assert.equal(a - due(e), 10800000);
  if (old) process.env.TZ = old;
  else delete process.env.TZ;
});
test("encrypted offline roundtrip and wrong password", async () => {
  let data = await seal(
    s,
    "sample-password",
    crypto.getRandomValues(new Uint8Array(24)),
  );
  assert.deepEqual(await open(data, "sample-password"), s);
  await assert.rejects(open(data, "wrong"));
});
test("csv formula", () => assert.ok(csv([["=1"]]).includes("'=")));
test("year benchmark", () => {
  let a = {
    ...s,
    meds: Array.from({ length: 20 }, (_, i) => ({
      ...m,
      id: String(i),
      days: [0, 1, 2, 3, 4, 5, 6],
      end: "2027-12-15",
    })),
  };
  let h = process.memoryUsage().heapUsed;
  assert.equal(rows(a, d, "2027-12-15").length, 14600);
  console.log("heap delta", process.memoryUsage().heapUsed - h);
});
test("snooze reschedules exactly once and skipped doses stay silent", async () => {
  const later = now + 130 * 60000;
  const a = mark(s, e, 0, later);
  let calls = [];
  let api = {
    clear: async () => {
      calls = [];
    },
    allowed: async () => true,
    add: async (id, time) => calls.push(time),
  };
  await sync(a, api, now);
  assert.equal(calls[0], later);
  assert.equal(calls.length, 6);
  await sync(mark(a, e, 3), api, now);
  assert.equal(calls.length, 5);
});
test("empty stock never becomes negative or increases on correction", () => {
  let a = mark({ ...s, meds: [{ ...m, stock: 0 }] }, e, 1);
  assert.equal(a.meds[0].stock, 0);
  assert.equal(mark(a, e, 2).meds[0].stock, 0);
});
test("device key ciphertext survives process restart", async () => {
  const { spawnSync } = await import("node:child_process");
  const key = crypto.getRandomValues(new Uint8Array(32));
  const data = await seal(s, key, crypto.getRandomValues(new Uint8Array(24)));
  const r = spawnSync(
    process.execPath,
    [
      "--experimental-strip-types",
      "--input-type=module",
      "-e",
      `
import {open} from './vault.ts'
import {readFileSync} from 'node:fs'
let [d,k]=JSON.parse(readFileSync(0,'utf8'))
console.log(JSON.stringify(await open(d,Uint8Array.from(k))))`,
    ],
    { input: JSON.stringify([data, [...key]]), encoding: "utf8" },
  );
  assert.equal(r.status, 0);
  assert.deepEqual(JSON.parse(r.stdout), s);
  await assert.rejects(open(data.slice(0, -8) + "AAAAAAAA", key));
});

import { validateSnapshot } from "../core.ts";
test("validate restored state and reject corrupt history", () => {
  const state = JSON.parse(JSON.stringify(mark(s, e, 1)));
  assert.deepEqual(validateSnapshot(JSON.parse(JSON.stringify(state))), state);
  for (const bad of [
    null,
    { ...s, meds: [m, m] },
    { ...s, log: { bad: e } },
    { ...s, dark: "false" },
    { ...s, meds: [{ ...m, photo: "https://example.org" }] },
  ])
    assert.throws(() => validateSnapshot(bad));
});
test("invalid envelope rejected before decryption", async () => {
  await assert.rejects(
    open("MT1.bad.data.extra", "password"),
    /Invalid envelope/,
  );
});
test("spring and fall transitions preserve local calendar days", () => {
  const old = process.env.TZ;
  try {
    process.env.TZ = "America/New_York";
    for (const [start, end, hours] of [
      ["2026-03-07", "2026-03-09", 47],
      ["2026-10-31", "2026-11-02", 49],
    ]) {
      let list = rows(
        {
          ...s,
          meds: [
            { ...m, start, end, days: [0, 1, 2, 3, 4, 5, 6], times: "08:00" },
          ],
        },
        start,
        end,
      );
      assert.equal(list.length, 3);
      assert.equal(due(list[2]) - due(list[0]), hours * 3600000);
    }
  } finally {
    if (old) process.env.TZ = old;
    else delete process.env.TZ;
  }
});
import { recover, persist } from "../journal.ts";
import { plan, switchPerson } from "../core.ts";
function memory(files) {
  return {
    exists: (n) => n in files,
    read: async (n) => files[n],
    write: (n, t) => (files[n] = t),
    remove: (n) => delete files[n],
    move: (n, k) => {
      files[k] = files[n];
      delete files[n];
    },
  };
}
const decode = async (v) => JSON.parse(v);
test("corrupt primary never overwrites previous", async () => {
  let files = { data: "bad", prev: "42" },
    io = memory(files);
  assert.equal((await recover(io, decode)).value, 42);
  await persist(io, "43", decode, true);
  assert.equal(files.protect, "42");
  assert.equal(files.prev, "42");
  assert.equal(files.data, "43");
});
test("interrupted promotion rolls back", async () => {
  let io = memory({ data: "42" }),
    move = io.move;
  io.move = (a, b) => {
    if (a === "tmp") throw Error();
    move(a, b);
  };
  await assert.rejects(persist(io, "99", decode));
  assert.equal((await recover(io, decode)).value, 42);
});
test("failed verification keeps current, wipe clears generations", async () => {
  let f = { data: "1", protect: "0" },
    io = memory(f);
  await assert.rejects(persist(io, "bad", decode));
  assert.equal(f.data, "1");
  await persist(io, "2", decode, false, true);
  assert.deepEqual(f, { data: "2" });
});
test("unreadable snapshots block saves", async () => {
  await assert.rejects(persist(memory({ data: "bad" }), "1", decode));
});
test("profiles keep separate history and deduplicate alerts", () => {
  const x = { ...s, family: [{ meds: [m], log: {}, name: "B" }] };
  const y = switchPerson(mark(x, e, 1), 0);
  assert.equal(y.meds[0].stock, 5);
  assert.deepEqual(y.log, {});
  assert.equal(switchPerson(y, 0).meds[0].stock, 4);
  assert.equal(plan(x, now).length, 6);
});
test("fractional reversal survives quantity edit", () => {
  let a = mark({ ...s, meds: [{ ...m, quantity: 0.125 }] }, e, 1);
  assert.equal(a.meds[0].stock, 4.875);
  a.meds[0].quantity = 0.5;
  assert.equal(mark(a, e, 3).meds[0].stock, 5);
});
test("queue reconciliation retains good alarms through failure", async () => {
  const ids = new Set(["stale"]),
    api = {
      pending: async () => [...ids],
      remove: async (id) => ids.delete(id),
      allowed: async () => true,
      add: async (id) => ids.add(id),
      clear: async () => ids.clear(),
    };
  await sync(s, api, now);
  assert.equal(ids.size, 6);
  await sync(s, { ...api, add: async () => assert.fail() }, now);
  ids.delete([...ids][0]);
  await assert.rejects(
    sync(
      s,
      {
        ...api,
        add: async () => {
          throw Error();
        },
      },
      now,
    ),
  );
  assert.equal(ids.size, 5);
  await sync(change(s, m.id, undefined, now), api, now);
  assert.equal(ids.size, 0);
});
test("archive, pause, lead and follow up", () => {
  assert.equal(plan({ ...s, lead: 10, follow: 15 }, now).length, 18);
  for (let k of ["archived", "paused"])
    assert.equal(plan({ ...s, meds: [{ ...m, [k]: true }] }, now).length, 0);
});
test("visit and 60 request ceiling", async () => {
  const x = {
    ...s,
    meds: [{ ...m, days: [0, 1, 2, 3, 4, 5, 6], end: "2027-02-01" }],
    visits: [
      {
        id: "v",
        name: "sample",
        notes: "",
        lead: 10,
        date: d,
        time: "07:00",
        done: false,
      },
    ],
  };
  assert.equal(plan(x, now)[0], now + 50 * 60000);
  let count = 0;
  assert.equal(
    await sync(
      x,
      {
        clear: async () => {},
        allowed: async () => true,
        add: async () => count++,
      },
      now,
    ),
    "limit",
  );
  assert.equal(count, 60);
});
test("legacy import and future rejection", () => {
  assert.deepEqual(validateSnapshot(s), s);
  assert.throws(() => validateSnapshot({ ...s, schema: 3 }));
});
test("await asynchronous disk completion before promotion and return", async () => {
  const files = { data: "1" },
    io = memory(files);
  for (const op of ["move", "write"]) {
    const f = io[op];
    io[op] = async (...args) => {
      await new Promise((r) => setTimeout(r, 10));
      f(...args);
    };
  }
  await persist(io, "2", decode, true);
  assert.deepEqual(files, { data: "2", prev: "1", protect: "1" });
});
test("monthly on the 31st skips months without that day", () => {
  const med = {
    ...m,
    start: "2028-01-31",
    end: "2028-05-31",
    times: "08:00",
    days: [0, 1, 2, 3, 4, 5, 6],
    monthly: true,
  };
  assert.ok(valid(med));
  const entries = rows({ ...initial, meds: [med] }, med.start, med.end);
  assert.deepEqual(
    entries.map((entry) => entry.date),
    ["2028-01-31", "2028-03-31", "2028-05-31"],
  );
});
test("interval stays anchored across leap day and narrower query windows", () => {
  const med = {
    ...m,
    start: "2028-02-27",
    end: "2028-03-05",
    times: "08:00",
    days: [0, 1, 2, 3, 4, 5, 6],
    interval: 2,
  };
  assert.ok(valid(med));
  const entries = rows({ ...initial, meds: [med] }, "2028-02-28", "2028-03-10");
  assert.deepEqual(
    entries.map((entry) => entry.date),
    ["2028-02-29", "2028-03-02", "2028-03-04"],
  );
});
test("portable schema 2 preserves separate profiles with overlapping IDs", async () => {
  const data = {
    ...mark(s, e, 1),
    schema: 2,
    family: [{ name: "ثانٍ", meds: [{ ...m, quantity: 0.25 }], log: {} }],
  };
  const password = crypto.randomUUID();
  const sealed = await seal(
    data,
    password,
    crypto.getRandomValues(new Uint8Array(24)),
  );
  const restored = validateSnapshot(await open(sealed, password));
  assert.deepEqual(restored, JSON.parse(JSON.stringify(data)));
  assert.equal(restored.meds[0].stock, 4);
  assert.equal(switchPerson(restored, 0).meds[0].stock, 5);
  assert.throws(() =>
    validateSnapshot({
      ...restored,
      family: [{ ...data.family[0], log: { bad: e } }],
    }),
  );
});
import * as journal from "../journal.ts";
test("no key creation with any surviving encrypted generation", async () => {
  for (const file of [
    "data",
    "tmp",
    "prev",
    "protect",
    "guard",
    "checkpoint-next",
    "checkpoint-prev",
    "legacy-pending",
  ]) {
    const files = { [file]: "unreadable" };
    assert.throws(() => journal.assertFresh(memory(files)));
    assert.equal(files[file], "unreadable");
  }
  journal.assertFresh(memory({}));
});
test("checkpoint fallback preserves a verified prior copy through ENOSPC", async () => {
  const files = { checkpoint: "broken", "checkpoint-prev": "42" };
  const io = memory(files);
  assert.equal(await journal.readCopy(io, decode), 42);
  io.write = async (n) => {
    files[n] = "truncated";
    throw Error("ENOSPC");
  };
  await assert.rejects(journal.writeCopy(io, "99", decode), /ENOSPC/);
  assert.equal(await journal.readCopy(io, decode), 42);
  await journal.writeCopy(memory(files), "99", decode);
  assert.equal(files["checkpoint-prev"], "42");
  assert.equal(await journal.readCopy(io, decode), 99);
});
test("simulated disk full or interruption at each journal mutation", async () => {
  for (let point = 1; point <= 7; point++) {
    const files = { data: "42", prev: "41", protect: "40" };
    const io = memory(files);
    let count = 0;
    for (const op of ["write", "move", "remove"]) {
      const original = io[op];
      io[op] = async (...args) => {
        if (++count === point) {
          if (op === "write") files[args[0]] = "{";
          throw Error("ENOSPC");
        }
        return original(...args);
      };
    }
    await assert.rejects(persist(io, "99", decode, true), /ENOSPC/);
    assert.equal((await recover(io, decode)).value, 42);
  }
});

import {
  windowPlan,
  localDigits,
  activeBackup,
  mergeProfile,
  dateRange,
} from "../core.ts";
const longSchedule = {
  ...s,
  meds: [
    { ...m, end: "2029-06-30", days: [0, 1, 2, 3, 4, 5, 6], times: "08:00" },
  ],
};
test("60 daily slots and a distinct renewal prompt before exhaustion", () => {
  const { slots, limited, warning } = windowPlan(longSchedule, now);
  assert.equal(slots.length, 60);
  assert.ok(limited && warning > now && warning < slots.at(-1));
  assert.ok(!slots.includes(warning));
});
test("sparse reminders extend past one month without repeating after end", () => {
  const x = {
    ...longSchedule,
    meds: [{ ...longSchedule.meds[0], monthly: true, end: "2027-03-16" }],
  };
  const plan = windowPlan(x, now);
  assert.equal(plan.slots.length, 4);
  assert.equal(day(new Date(plan.slots.at(-1))), "2027-03-16");
  assert.equal(plan.warning, undefined);
  assert.deepEqual(windowPlan(x, Date.parse("2027-04-01T01:00")).slots, []);
});
test("reboot, denied permission, regrant and long dormancy rebuild the queue", async () => {
  const ids = new Map();
  let allowed = true;
  const api = {
    clear: async () => ids.clear(),
    pending: async () => [...ids.keys()],
    allowed: async () => allowed,
    remove: async (id) => ids.delete(id),
    add: async (id, time) => ids.set(id, time),
    renew: async (id, time) => ids.set(id, time),
  };
  await sync(longSchedule, api, now);
  assert.equal(ids.size, 61);
  const original = new Map(ids);
  ids.clear();
  await sync(longSchedule, api, now);
  assert.deepEqual(ids, original);
  allowed = false;
  assert.equal(await sync(longSchedule, api, now), "denied");
  assert.equal(ids.size, 0);
  allowed = true;
  const after = now + 100 * 86400000;
  await sync(longSchedule, api, after);
  assert.equal(ids.size, 61);
  assert.ok([...ids.values()].every((x) => x > after));
  await sync({ ...s, enabled: false }, api, after);
  assert.equal(ids.size, 0);
});
test("timezone change replaces obsolete instants while preserving local hour", () => {
  const tz = process.env.TZ;
  try {
    process.env.TZ = "Asia/Baghdad";
    const first = windowPlan(longSchedule, Date.parse(d + "T00:00Z")).slots[0];
    process.env.TZ = "Europe/London";
    const second = windowPlan(longSchedule, Date.parse(d + "T00:00Z")).slots[0];
    assert.equal(second - first, 10800000);
    assert.equal(new Date(second).getHours(), 8);
  } finally {
    if (tz) process.env.TZ = tz;
    else delete process.env.TZ;
  }
});
test("Arabic and Persian numbers, separators and custom date boundaries", () => {
  assert.equal(localDigits("۰۸:۳۰،١٢:٠٠"), "08:30,12:00");
  assert.equal(localDigits("٣٫٢٥"), "3.25");
  assert.ok(dateRange("2024-02-29", d, d));
  assert.ok(!dateRange("2025-02-29", d, d));
  assert.ok(!dateRange(d, "2027-01-01", d));
});
test("single profile export and additive import preserve household privacy", async () => {
  const a = {
    ...mark(s, e, 1),
    name: "A",
    family: [{ name: "B", meds: [], log: {} }],
  };
  const copy = activeBackup(a);
  assert.equal(copy.family, undefined);
  assert.equal(copy.enabled, false);
  const password = crypto.randomUUID();
  const encrypted = await seal(
    copy,
    password,
    crypto.getRandomValues(new Uint8Array(24)),
  );
  const restored = mergeProfile(a, await open(encrypted, password), "C");
  assert.equal(restored.family.length, 2);
  assert.equal(restored.family[1].meds[0].stock, 4);
  assert.deepEqual(restored.family[0], a.family[0]);
  assert.throws(() => mergeProfile(a, copy, "B"));
  assert.throws(() => mergeProfile(a, a, "D"));
  assert.throws(() => validateSnapshot({ ...s, family: [{}] }));
});
test("wrong device key refuses read and rotation even with valid ciphertext", async () => {
  const key = crypto.getRandomValues(new Uint8Array(32));
  const other = crypto.getRandomValues(new Uint8Array(32));
  const encrypted = await seal(
    s,
    key,
    crypto.getRandomValues(new Uint8Array(24)),
  );
  const files = { data: encrypted, prev: encrypted };
  const io = memory(files);
  await assert.rejects(persist(io, "replacement", (text) => open(text, other)));
  assert.deepEqual(files, { data: encrypted, prev: encrypted });
  assert.deepEqual(
    (await recover(io, (text) => open(text, key))).value,
    JSON.parse(JSON.stringify(s)),
  );
});
import { wallTime, refreshClock } from "../core.ts";
test("travel uses current system calendar instead of stale process timezone", () => {
  try {
    refreshClock("Asia/Dubai");
    assert.equal(wallTime(d, "21:00"), Date.parse(d + "T17:00Z"));
    assert.equal(day(new Date(d + "T20:15Z")), "2026-12-17");
    refreshClock("Asia/Baghdad");
    assert.equal(wallTime(d, "21:00"), Date.parse(d + "T18:00Z"));
    assert.equal(day(new Date(d + "T20:15Z")), d);
    refreshClock("America/New_York");
    assert.equal(
      wallTime("2026-07-01", "08:00"),
      Date.parse("2026-07-01T12:00Z"),
    );
    assert.equal(
      wallTime("2026-12-01", "08:00"),
      Date.parse("2026-12-01T13:00Z"),
    );
  } finally {
    refreshClock();
  }
});
import { recordManual } from "../core.ts";
test("as needed has no scheduled or missed doses, logs once and reverses inventory", () => {
  const x = { ...s, meds: [{ ...m, times: "", asNeeded: true }] };
  assert.deepEqual(validateSnapshot(x), x);
  assert.equal(rows(x, d, d, now).length, 0);
  assert.deepEqual(plan(x, now), []);
  const y = recordManual(x, m.id, now);
  const entry = Object.values(y.log)[0];
  assert.equal(entry.manual, true);
  assert.equal(y.meds[0].stock, 4);
  assert.throws(() => recordManual(y, m.id, now));
  assert.equal(mark(y, entry, 3).meds[0].stock, 5);
  assert.deepEqual(plan(y, now), []);
  assert.throws(() => recordManual(x, m.id, Date.parse("2030-02-01")));
});
test("legacy zero interval remains readable, new forms refuse it", () => {
  const old = { ...m, interval: 0 };
  assert.ok(!valid(old));
  assert.equal(validateSnapshot({ ...s, meds: [old] }).meds[0].interval, 0);
});
test("permission prompt resume preserves a requested test but erasure clears it", async () => {
  const ids = new Set(["test", "mt-00-123", "renew-00-345"]);
  const api = {
    clear: async () => ids.clear(),
    pending: async () => [...ids],
    remove: async (id) => ids.delete(id),
    allowed: async () => true,
    add: async () => {},
  };
  await sync({ ...initial, ready: true }, api, now);
  assert.deepEqual([...ids], ["test"]);
  await sync(initial, api, now);
  assert.equal(ids.size, 0);
});

test("repair silently discarded reminders and warning once without touching confirmed IDs", async () => {
  const ids = new Set(["test", "obsolete"]),
    writes = new Map();
  let removes = 0;
  const write = async (id) => {
    const n = (writes.get(id) ?? 0) + 1;
    writes.set(id, n);
    if (n === 1 && (writes.size === 1 || id.startsWith("renew-"))) return;
    ids.add(id);
  };
  await sync(
    longSchedule,
    {
      pending: async () => [...ids],
      allowed: async () => true,
      clear: async () => assert.fail(),
      add: write,
      renew: write,
      remove: async (id) => {
        if (++removes === 2) ids.delete(id);
      },
    },
    now,
  );
  assert.equal(ids.size, 62);
  assert(ids.has("test"));
  assert(!ids.has("obsolete"));
  assert.equal([...writes.values()].filter((n) => n === 2).length, 2);
});
test("a system queue that silently refuses writes reports partial coverage", async () => {
  let count = 0;
  await assert.rejects(
    sync(
      s,
      {
        pending: async () => [],
        allowed: async () => true,
        clear: async () => {},
        remove: async () => {},
        add: async () => {
          count++;
        },
      },
      now,
    ),
    /Partial/,
  );
  assert.equal(count, 12);
});
test("DST gaps advance by the missing duration and folds select first occurrence", () => {
  try {
    for (const [zone, date, time, iso] of [
      ["Europe/London", "2027-03-28", "01:30", "2027-03-28T01:30Z"],
      ["Europe/London", "2027-10-31", "01:30", "2027-10-31T00:30Z"],
      ["America/New_York", "2027-03-14", "02:15", "2027-03-14T07:15Z"],
      ["America/New_York", "2027-11-07", "01:30", "2027-11-07T05:30Z"],
      ["Australia/Lord_Howe", "2027-10-03", "02:15", "2027-10-02T15:45Z"],
    ]) {
      refreshClock(zone);
      assert.equal(wallTime(date, time), Date.parse(iso), zone + date);
    }
  } finally {
    refreshClock();
  }
});
test("valid but stale ciphertext cannot pass a staged write or checkpoint", async () => {
  for (const stage of ["guard", "tmp", "checkpoint-next"]) {
    const files = { data: "42", checkpoint: "41", protect: "40" };
    const io = memory(files);
    const original = io.write;
    io.write = (name, v) => original(name, name === stage ? "39" : v);
    await assert.rejects(
      stage === "checkpoint-next"
        ? journal.writeCopy(io, "43", decode)
        : persist(io, "43", decode, stage === "guard"),
      /mismatch/,
    );
    assert.equal(files.data, "42");
    assert.equal(files.checkpoint, "41");
    assert.equal(files.protect, "40");
  }
});
test("portrait stays with its owner after switch, portable transfer and merge", async () => {
  const portrait = "data:image/jpeg;base64,/9j/2Q==";
  const a = {
    ...s,
    name: "A",
    portrait,
    family: [{ name: "B", meds: [], log: {} }],
  };
  const k = new Uint8Array(32);
  const b = switchPerson(
    validateSnapshot(await open(await seal(a, k, new Uint8Array(24)), k)),
    0,
  );
  assert.equal(b.portrait, undefined);
  assert.equal(b.family[0].portrait, portrait);
  assert(!JSON.stringify(activeBackup(b)).includes(portrait));
  assert.equal(switchPerson(b, 0).portrait, portrait);
  assert.equal(
    mergeProfile(b, activeBackup(a), "C").family[1].portrait,
    portrait,
  );
  for (const bad of [
    "https://example.org/image",
    "file:///bad",
    "data:image/jpeg;base64,AAAA",
  ])
    assert.throws(() => validateSnapshot({ ...a, portrait: bad }));
});
test("noncanonical base64 and excessive delimiters are rejected before opening", async () => {
  const k = new Uint8Array(32),
    text = await seal({}, k, new Uint8Array(24));
  for (const bad of [
    text + ".".repeat(100000),
    text.replace("MT1.A", "MT1.!"),
    text + "=",
    text.slice(0, -1) + "!",
  ])
    await assert.rejects(open(bad, k));
});
import { waitForAlerts } from "../core.ts";
test("an unresponsive scheduler releases the UI without reporting success", async () => {
  await assert.rejects(
    waitForAlerts(new Promise(() => {}), 5),
    /Reminder timeout/,
  );
  assert.equal(await waitForAlerts(Promise.resolve("limit")), "limit");
  await assert.rejects(
    waitForAlerts(Promise.reject(Error("partial"))),
    /partial/,
  );
});

import { readFile } from "node:fs/promises";
import { authorizeSession, confirmedTest } from "../core.ts";
for (const version of ["0.1.0", "0.2.0", "rc1", "rc2", "rc3"]) {
  test("MT1 upgrade and local re-encryption from " + version, async () => {
    const fixture = await readFile(
      new URL("./fixtures/" + version + ".mt", import.meta.url),
      "utf8",
    );
    const state = validateSnapshot(
      await open(fixture, "Synthetic MT1 fixture only"),
    );
    assert.equal(state.meds[0].stock, 4);
    assert.equal(Object.keys(state.log).length, 1);
    assert.equal(state.meds[0].name, "Synthetic");
    if (version !== "0.1.0") assert.equal(state.family[0].meds[0].stock, 5);
    if (version === "rc2" || version === "rc3") assert.equal(state.portrait, state.meds[0].photo);
    const k = crypto.getRandomValues(new Uint8Array(32));
    const upgraded = { ...state, schema: 2 };
    const data = await seal(
      upgraded,
      k,
      crypto.getRandomValues(new Uint8Array(24)),
    );
    assert.deepEqual(validateSnapshot(await open(data, k)), upgraded);
    assert.equal(activeBackup(upgraded).family?.length ?? 0, 0);
  });
}
test("locked session fails closed on cancellation and OS errors", async () => {
  for (const value of [false, null, undefined, 1, true])
    assert.equal(
      await authorizeSession(true, async () => value),
      value === true,
    );
  assert.equal(
    await authorizeSession(true, async () => {
      throw Error();
    }),
    false,
  );
  assert.equal(await authorizeSession(false, async () => assert.fail()), true);
});
test("test registration checks silent drops and stops after two attempts", async () => {
  let submits = 0,
    waits = 0;
  const submit = async () => submits++,
    wait = async () => waits++;
  await confirmedTest(
    submit,
    async () => (submits === 2 ? ["test"] : []),
    wait,
  );
  assert.deepEqual([submits, waits], [2, 1]);
  await assert.rejects(confirmedTest(submit, async () => [], wait));
  assert.deepEqual([submits, waits], [4, 2]);
  await confirmedTest(
    async () => {
      throw Error();
    },
    async () => ["test"],
    async () => assert.fail(),
  );
});
test("committed reset resumes after each interrupted cleanup", async () => {
  for (const stop of [
    "prev",
    "protect",
    "guard",
    "legacy-pending",
    ...journal.copies,
    "reset",
  ]) {
    const files = Object.fromEntries(
      ["data", "protect", "guard", "legacy-pending", ...journal.copies].map(
        (k) => [k, "9"],
      ),
    );
    const io = memory(files),
      remove = io.remove;
    io.remove = (k) => {
      if (k === stop && files.data === "0") throw Error("interrupted");
      remove(k);
    };
    await assert.rejects(persist(io, "0", decode, false, true), /interrupted/);
    assert.equal(
      await journal.finishReset(memory(files), async (x) => x === "0"),
      true,
    );
    assert.deepEqual(files, { data: "0" });
  }
});
test("mismatched or unauthenticated reset cannot purge backups", async () => {
  journal.assertFresh(memory({}));
  assert.throws(() => journal.assertFresh(memory({ reset: "0" })));
  for (const data of ["0", "1"]) {
    const files = { data, reset: "0", checkpoint: "7" };
    assert.equal(
      await journal.finishReset(memory(files), async () => false),
      false,
    );
    if (data === "0")
      await assert.rejects(
        journal.finishReset(memory(files), async () => {
          throw Error();
        }),
      );
    else
      assert.equal(
        await journal.finishReset(memory(files), async () => true),
        false,
      );
    assert.equal(files.checkpoint, "7");
  }
});
test("100 days of quarter-hour refreshes retain slots without duplicates after late registration", async () => {
  const ids = new Map(),
    seen = new Set();
  let hidden = true,
    waits = 0;
  const add = async (id, time) => {
    assert.ok(!ids.has(id));
    if (id.startsWith("mt-")) {
      assert.ok(!seen.has(time));
      seen.add(time);
    }
    ids.set(id, time);
  };
  const api = {
    allowed: async () => true,
    pending: async () => (hidden ? [] : [...ids.keys()]),
    add,
    renew: add,
    remove: async (id) => ids.delete(id),
    settle: async () => {
      waits++;
      hidden = false;
    },
  };
  for (let i = 0; i < 9600; i++) {
    const t = now + i * 900000;
    for (const [id, time] of ids) if (time <= t) ids.delete(id);
    await sync(longSchedule, api, t);
    assert.equal(ids.size, 61);
  }
  assert.equal(waits, 1);
  assert.equal(seen.size, 160);
});

test("old test identifier cannot confirm a rejected replacement", async () => {
  let cancelled = 0;
  await assert.rejects(confirmedTest(
    async () => assert.fail("must not overwrite a stale request"),
    async () => ["test"], async () => {}, async () => cancelled++,
  ), /Previous test/);
  assert.equal(cancelled, 1);
});

test("late test registration is observed before resubmission", async () => {
  let submissions = 0, visible = false;
  await confirmedTest(async () => submissions++, async () => visible ? ["test"] : [],
    async () => { visible = true; }, async () => assert.fail());
  assert.equal(submissions, 1);
});

test("test replacement preserves non-test reminders", async () => {
  const queue = new Set(["test", "mt-1", "renew-1"]);
  let removed = false;
  await confirmedTest(async () => {
    assert.equal(removed, true);
    queue.add("test");
  }, async () => [...queue], async () => assert.fail(), async () => {
    removed = queue.delete("test");
  });
  assert.deepEqual([...queue], ["mt-1", "renew-1", "test"]);
});
