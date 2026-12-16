// Expo SDK 58 defaults to network-constrained work on both platforms.
// Our sole task reads device state and writes local reminders. No network IO.
// Fail closed if an upstream update changes either source file.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const root = new URL("../node_modules/expo-background-task/", import.meta.url);
for (const [file, before, after, digest] of [
  [
    "ios/BackgroundTaskScheduler.swift",
    "request.requiresNetworkConnectivity = true",
    "request.requiresNetworkConnectivity = false",
    "372a0b8e0ab87d8860d4b13b9c9d1d1a11e672f925f829199981e85990f28cb5",
  ],
  [
    "android/src/main/java/expo/modules/backgroundtask/BackgroundTaskScheduler.kt",
    "setRequiredNetworkType(NetworkType.CONNECTED)",
    "setRequiredNetworkType(NetworkType.NOT_REQUIRED)",
    "f88b419c84e7b087f46c1c5cf5cd1bbd1d21d78f31665a94c11fce27d35358a3",
  ],
]) {
  const path = new URL(file, root);
  const text = readFileSync(path, "utf8");
  const original = text.includes(before) ? text : text.replace(after, before);
  if (
    createHash("sha256").update(original).digest("hex") !== digest ||
    !original.includes(before)
  )
    throw Error("Review offline worker integration for " + file);
  const patched = original.replace(before, after);
  if (text !== patched) writeFileSync(path, patched);
}
