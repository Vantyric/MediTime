// Both generations are authenticated ciphertext. Never rotate an invalid primary over a good fallback.
export interface Store {
  exists: (name: string) => boolean;
  read: (name: string) => Promise<string>;
  write: (name: string, value: string) => void;
  remove: (name: string) => void;
  move: (from: string, to: string) => void;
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
    if (io.exists("data")) io.remove("data");
    io.move("tmp", "data");
    current.name = "data";
  }
  if (protect && current && current.name !== "protect") {
    const old = await io.read(current.name);
    io.write("guard", old);
    await decode(await io.read("guard"));
    io.remove("protect");
    io.move("guard", "protect");
  }
  io.write("tmp", text);
  await decode(await io.read("tmp"));
  if (current?.name === "data") {
    io.remove("prev");
    io.move("data", "prev");
  } else io.remove("data");
  io.move("tmp", "data");
  if (erase) for (const n of ["prev", "protect", "guard"]) io.remove(n);
}
