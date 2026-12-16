import nacl from "tweetnacl";
import { fromByteArray as encode, toByteArray as decode } from "base64-js";
import { pbkdf2Async } from "@noble/hashes/pbkdf2.js";
import { sha256 } from "@noble/hashes/sha2.js";
const derive = (p: string, s: Uint8Array) =>
  pbkdf2Async(sha256, new TextEncoder().encode(p), s, { c: 600000, dkLen: 32 });
export async function seal(
  value: unknown,
  k: string | Uint8Array,
  n: Uint8Array,
) {
  let key = typeof k === "string" ? await derive(k, n) : k;
  return (
    "MT1." +
    encode(n) +
    "." +
    encode(
      nacl.secretbox(new TextEncoder().encode(JSON.stringify(value)), n, key),
    )
  );
}
export async function open(data: string, k: string | Uint8Array) {
  const parts = data.split(".");
  if (parts.length !== 3) throw Error("Invalid envelope");
  let [v, a, b] = parts;
  if (v !== "MT1") throw Error();
  let n = decode(a),
    result = nacl.secretbox.open(
      decode(b),
      n,
      typeof k === "string" ? await derive(k, n) : k,
    );
  if (!result) throw Error();
  return JSON.parse(new TextDecoder().decode(result));
}
