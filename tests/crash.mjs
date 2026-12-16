// Crash after moving the verified primary, before committing its successor.
// Fixture directories are unique. Keep only synthetic ciphertext on disk.
import { spawnSync } from "node:child_process";
import { mkdtempSync, existsSync } from "node:fs";
import { readFile, writeFile, rename, unlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { persist, recover } from "../journal.ts";
import { seal, open } from "../vault.ts";
const child = process.argv[2] === "--interrupt";
const dir = child
  ? process.argv[3]
  : mkdtempSync(join(tmpdir(), "meditime-crash-"));
const path = (name) => join(dir, name);
const key = child
  ? Buffer.from(process.env.TEST_KEY, "hex")
  : Buffer.from(crypto.getRandomValues(new Uint8Array(32)));
const decode = (v) => open(v, key);
const encode = (n) =>
  seal({ synthetic: n }, key, crypto.getRandomValues(new Uint8Array(24)));
const io = {
  exists: (n) => existsSync(path(n)),
  read: (n) => readFile(path(n), "utf8"),
  write: (n, v) => writeFile(path(n), v),
  remove: async (n) => {
    if (existsSync(path(n))) await unlink(path(n));
  },
  move: async (a, b) => {
    await rename(path(a), path(b));
    if (child && b === "prev") process.kill(process.pid, "SIGKILL");
  },
};
if (child) {
  await persist(io, await encode(2), decode, true);
} else {
  await persist(io, await encode(1), decode);
  const result = spawnSync(
    process.execPath,
    [
      "--experimental-strip-types",
      fileURLToPath(import.meta.url),
      "--interrupt",
      dir,
    ],
    { env: { ...process.env, TEST_KEY: key.toString("hex") } },
  );
  assert.equal(result.signal, "SIGKILL");
  assert.equal(io.exists("data"), false);
  assert.deepEqual(await recover(io, decode), {
    name: "prev",
    value: { synthetic: 1 },
  });
  await persist(io, await encode(3), decode);
  assert.deepEqual((await recover(io, decode)).value, { synthetic: 3 });
  assert.deepEqual(await decode(await io.read("protect")), { synthetic: 1 });
  console.log(
    "PASS interrupted promotion, authenticated recovery and subsequent save",
  );
}
