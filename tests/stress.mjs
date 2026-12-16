import { rows, initial, validateSnapshot, plan } from "../core.ts";
import { open, seal } from "../vault.ts";
import assert from "node:assert/strict";
for (const n of [100, 1000]) {
  const start = "2026-01-01",
    end = "2026-04-10";
  const meds = Array.from({ length: n }, (_, i) => ({
    id: String(i),
    name: "Test " + i,
    dose: "Synthetic",
    strength: "",
    group: "",
    times: "08:00",
    days: [0, 1, 2, 3, 4, 5, 6],
    start,
    end,
    stock: 2,
    low: 1,
  }));
  let t = performance.now();
  let data = rows({ ...initial, meds }, start, end);
  assert.equal(data.length, n * 100);
  const gen = performance.now() - t;
  let log = Object.fromEntries(
    data.map((e) => [[e.id, e.date, e.time].join("/"), e]),
  );
  let state = {
    ...initial,
    meds,
    log,
    family: [{ meds: meds.slice(0, 10), log: {} }],
  };
  t = performance.now();
  plan(state, Date.parse(start + "T00:00"));
  const scheduling = performance.now() - t;
  const k = crypto.getRandomValues(new Uint8Array(32));
  t = performance.now();
  let encrypted = await seal(
    state,
    k,
    crypto.getRandomValues(new Uint8Array(24)),
  );
  const encrypt = performance.now() - t;
  t = performance.now();
  assert.equal(
    Object.keys(validateSnapshot(await open(encrypted, k)).log).length,
    n * 100,
  );
  console.log(
    JSON.stringify({
      n,
      logs: n * 100,
      gen,
      scheduling,
      encrypt,
      decode: performance.now() - t,
      bytes: encrypted.length,
      rss: process.memoryUsage().rss,
    }),
  );
}
