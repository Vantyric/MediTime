import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ viewport: { width: 360, height: 800 } });
  p.setDefaultTimeout(4000);
  await p.goto("http://127.0.0.1:8157");
  await p.context().setOffline(true);
  const tap = async (name) =>
    p.getByRole("button", { name, exact: true }).click();
  const field = async (i, v) => p.getByRole("textbox").nth(i).fill(v);
  const shot = async (name) => {
    await p.waitForTimeout(320);
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await p.screenshot({ path: "docs/" + name + ".png" });
  };
  await tap("English");
  await shot("welcome");
  await tap("Get started");
  await tap("Family");
  await field(0, "Demo");
  await shot("family");
  await tap("Create and switch");
  await tap("Appointments");
  await field(0, "Test clinic");
  await field(2, "23:59");
  await shot("appointments");
  await tap("Save appointment");
  await tap("＋ Add medicine");
  await field(0, "Sample");
  await field(2, "Example");
  await field(6, "00:00,23:59");
  await field(7, "4.5");
  await field(11, "0.25");
  await p.getByRole("textbox").first().focus();
  await shot("form");
  await tap("Save");
  await tap("Details");
  await shot("details");
  await tap("Archive");
  await tap("Archive");
  await tap("Details");
  await tap("Unarchive");
  await tap("Home");
  await tap("Taken");
  await tap("Stock");
  await p.getByText(/4\.25/).first().waitFor();
  await shot("stock");
  await tap("Home");
  for (const [name, img] of [
    ["Calendar", "calendar"],
    ["Reports", "reports"],
    ["Today", "today"],
    ["History", "history"],
    ["Settings", "settings"],
  ]) {
    await tap(name);
    if (name === "Calendar") await tap("Month");
    await shot(img);
    if (name === "Settings") {
      await tap("Privacy");
      await shot("privacy");
    }
    await tap("Home");
  }
  await tap("Family");
  await tap("Me");
  assert.equal(await p.getByText(/Sample/).count(), 0);
  assert.equal(await p.getByText(/Test clinic/).count(), 0);
  console.log(
    "Family isolation, visit, archive, fractional dose and screen checks passed",
  );
} finally {
  await browser.close();
}
