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
