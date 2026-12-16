// Use only a newly created tiny disk image, never a user directory.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, statfsSync } from "node:fs";
import { readFile, writeFile, rename, unlink } from "node:fs/promises";
import { join, resolve } from "node:path";
import assert from "node:assert/strict";
import { persist, recover } from "../journal.ts";
import { seal, open } from "../vault.ts";
assert.equal(process.platform, "darwin");
const work = mkdtempSync(join(resolve(process.argv[2]), "meditime-disk-"));
const volume = join(work, "mount"),
  image = join(work, "test.dmg");
const disk = (...args) => execFileSync("hdiutil", args, { stdio: "inherit" });
disk(
  "create",
  "-size",
  "16m",
  "-fs",
  "HFS+",
  "-volname",
  "MediTimeTest",
  "-layout",
  "NONE",
  image,
);
disk("attach", "-nobrowse", "-mountpoint", volume, image);
try {
  const stat = statfsSync(volume);
  assert.ok(stat.blocks * stat.bsize <= 16777216);
  const f = (n) => join(volume, n);
  const io = {
    exists: (n) => existsSync(f(n)),
    read: (n) => readFile(f(n), "utf8"),
    write: (n, v) => writeFile(f(n), v),
    remove: async (n) => {
      if (existsSync(f(n))) await unlink(f(n));
    },
    move: (a, b) => rename(f(a), f(b)),
  };
  const key = crypto.getRandomValues(new Uint8Array(32));
  const decode = (v) => open(v, key);
  const sample = { synthetic: 42 };
  const cipher = await seal(
    sample,
    key,
    crypto.getRandomValues(new Uint8Array(24)),
  );
  await persist(io, cipher, decode);
  await assert.rejects(persist(io, "X".repeat(18 * 1024 * 1024), decode), {
    code: "ENOSPC",
  });
  assert.deepEqual((await recover(io, decode)).value, sample);
  assert.equal(await io.read("data"), cipher);
  console.log(
    "PASS 16 MiB isolated image returned ENOSPC. Authenticated primary unchanged.",
  );
} finally {
  disk("detach", volume);
}
