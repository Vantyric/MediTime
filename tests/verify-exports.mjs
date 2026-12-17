// For the isolated StockQA + ExportQA fixtures only. No personal files.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { open } from "../vault.ts";
import { validateSnapshot } from "../core.ts";
const password = process.env.MEDITIME_FIXTURE_PASSWORD;
assert.ok(password && password.length >= 12);
const paths = process.argv.slice(2);
assert.equal(paths.length, 2);
const kinds = new Set();
for (const path of paths) {
  const state = validateSnapshot(
    await open(readFileSync(path, "utf8"), password),
  );
  assert.equal(state.schema, 2);
  assert.equal(state.meds[0].name, "Interval");
  if (state.family?.length) {
    assert.equal(state.family.length, 1);
    assert.equal(state.family[0].name, "ArchiveQA");
    kinds.add("household");
  } else {
    assert.equal(state.enabled, false);
    kinds.add("individual");
  }
}
assert.equal(kinds.size, 2);
console.log(
  "PASS both native archives authenticated, schema and isolation verified",
);
