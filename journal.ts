// Both generations are authenticated ciphertext. Never rotate an invalid primary over a good fallback.
export interface Store {
  exists: (name: string) => boolean;
  read: (name: string) => Promise<string>;
  write: (name: string, value: string) => void | Promise<void>;
  remove: (name: string) => void | Promise<void>;
  move: (from: string, to: string) => void | Promise<void>;
}
export async function recover<T>(
  io: Store,
  decode: (text: string) => Promise<T>,
) {
  let found = false;
  for (const name of ["data", "prev", "tmp", "protect"]) {
    if (!io.exists(name)) continue;
    found = true;
    try {
      return { name, value: await decode(await io.read(name)) };
    } catch {
      continue;
    }
  }
  if (found) throw Error("No readable snapshot");
}
export async function persist(
  io: Store,
  text: string,
  decode: (value: string) => Promise<unknown>,
  protect = false,
  erase = false,
) {
  const current = await recover(io, decode);
  if (current?.name === "tmp") {
    if (io.exists("data")) await io.remove("data");
    await io.move("tmp", "data");
    current.name = "data";
  }
  if (protect && current && current.name !== "protect") {
    const old = await io.read(current.name);
    await io.write("guard", old);
    const guard = await io.read("guard");
    if (guard !== old) throw Error("Protected copy mismatch");
    await decode(guard);
    await io.remove("protect");
    await io.move("guard", "protect");
  }
  await io.write("tmp", text);
  const staged = await io.read("tmp");
  if (staged !== text) throw Error("Staged snapshot mismatch");
  await decode(staged);
  if (current?.name === "data") {
    await io.remove("prev");
    await io.move("data", "prev");
  } else await io.remove("data");
  await io.move("tmp", "data");
  if (erase) for (const n of ["prev", "protect", "guard"]) await io.remove(n);
}

// A missing Keychain item must never silently orphan even a staging file.
export const copies = ["checkpoint", "checkpoint-prev", "checkpoint-next"];
export function assertFresh(io: Store) {
  if (
    [
      "data",
      "tmp",
      "prev",
      "guard",
      "protect",
      "legacy-pending",
      ...copies,
    ].some(io.exists)
  )
    throw Error("Device key unavailable");
}
async function bestCopy<T>(io: Store, decode: (text: string) => Promise<T>) {
  for (const name of copies) {
    if (!io.exists(name)) continue;
    try {
      return { name, value: await decode(await io.read(name)) };
    } catch {
      continue;
    }
  }
  throw Error("No readable checkpoint");
}
export async function readCopy<T>(
  io: Store,
  decode: (text: string) => Promise<T>,
) {
  return (await bestCopy(io, decode)).value;
}
export async function writeCopy(
  io: Store,
  text: string,
  decode: (text: string) => Promise<unknown>,
) {
  const current = copies.some(io.exists)
    ? await bestCopy(io, decode)
    : undefined;
  if (current?.name === "checkpoint-next") {
    await io.remove("checkpoint");
    await io.move("checkpoint-next", "checkpoint");
    current.name = "checkpoint";
  }
  await io.write("checkpoint-next", text);
  const staged = await io.read("checkpoint-next");
  if (staged !== text) throw Error("Checkpoint mismatch");
  await decode(staged);
  if (current?.name === "checkpoint") {
    await io.remove("checkpoint-prev");
    await io.move("checkpoint", "checkpoint-prev");
  } else await io.remove("checkpoint");
  await io.move("checkpoint-next", "checkpoint");
}
