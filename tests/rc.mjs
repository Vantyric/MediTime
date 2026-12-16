import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({
    viewport: { width: 340, height: 820 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(9000);
  await p.clock.setFixedTime(new Date("2026-12-17T12:00:00"));
  await p.goto("http://127.0.0.1:8157");
  const tap = (name) => p.getByRole("button", { name, exact: true }).click();
  const field = (i, v) => p.getByRole("textbox").nth(i).fill(v);
  await p.context().setOffline(true);
  await tap("ابدأ");
  await tap("الإعدادات");
  await tap("وضع كبار السن");
  await p.waitForTimeout(250);
  const home = p.getByRole("button", { name: "الرئيسية", exact: true });
  assert.ok((await home.boundingBox()).height >= 60);
  assert.equal(
    await home.evaluate((el) => getComputedStyle(el).direction),
    "rtl",
  );
  assert.ok(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  await p.screenshot({ path: "docs/large-ar.png" });
  await tap("الرئيسية");
  await tap("＋ إضافة دواء");
  for (const [i, value] of [
    [0, "تجربة"],
    [2, "مثال"],
    [6, "٠٠:٠٠،۲۱:۰۰"],
    [7, "٤٫٥"],
    [11, "٠٫٢٥"],
  ])
    await field(i, value);
  await tap("حفظ");
  await tap("الرئيسية");
  await tap("الإعدادات");
  await tap("English");
  await tap("Home");
  await tap("Taken");
  await tap("Reports");
  await field(0, "2026-02-31");
  await tap("Apply dates");
  await p.getByText(/Check dates/).waitFor();
  const today = await p.getByRole("textbox").nth(1).inputValue();
  await field(0, today);
  await tap("Apply dates");
  await p.getByText(today + " — " + today, { exact: true }).waitFor();
  await p.getByText("Adherence · 100%", { exact: true }).waitFor();
  await p.getByText("Taken · 1", { exact: true }).scrollIntoViewIfNeeded();
  await p.screenshot({ path: "docs/range.png" });
  p.once("dialog", (d) => d.accept());
  const downloaded = p.waitForEvent("download");
  await tap("JSON");
  const payload = JSON.parse(
    await readFile(await (await downloaded).path(), "utf8"),
  );
  assert.equal(payload.entries[1][2], "تجربة");
  assert.equal(payload.entries[1][4], "Taken");
  assert.equal(payload.entries[1][0], today);
  await tap("Home");
  await tap("＋ Add medicine");
  await field(0, "Optional sample");
  await field(2, "Example");
  await field(7, "4");
  await tap("As needed without reminders");
  await tap("Save");
  await p
    .getByRole("textbox", { name: "Search by name or category" })
    .fill("Optional sample");
  await tap("Details");
  p.once("dialog", (d) => d.accept());
  await tap("Log intake now");
  await p.getByText("Taken · Manual", { exact: true }).waitFor();
  await tap("Reports");
  await p.getByText("Adherence · 100%", { exact: true }).waitFor();
  await p.getByText(/Manual records count/).waitFor();
  console.log("PASS manual retrospective recording and adherence isolation");
  console.log(
    "PASS offline RTL, reduced-motion setting, senior controls, Arabic digits, report interval and JSON download",
  );
} finally {
  await browser.close();
}
