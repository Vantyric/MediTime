import { chromium } from "playwright-core";
import assert from "node:assert/strict";

const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const scenario of [
    { name: "Monthly", expiry: "2027-03-02", due: "2027-03-31", warning: true },
    {
      name: "Interval",
      expiry: "2027-03-03",
      due: "2027-02-03",
      warning: false,
    },
  ]) {
    const page = await browser.newPage({
      viewport: { width: 360, height: 800 },
    });
    page.setDefaultTimeout(5000);
    await page.clock.setFixedTime(new Date("2027-01-31T12:00:00"));
    await page.goto("http://127.0.0.1:8157");
    await page.context().setOffline(true);
    const tap = (name) =>
      page.getByRole("button", { name, exact: true }).click();
    await tap("English");
    await tap("Get started");
    await tap("＋ Add medicine");
    for (const [index, value] of [
      [0, scenario.name],
      [2, "Fixture"],
      [5, "2027-06-30"],
      [6, "21:00"],
      [7, "1"],
      [8, "0"],
      [11, "0.5"],
      [14, scenario.expiry],
      [16, scenario.name === "Monthly" ? "1" : "3"],
    ])
      await page.getByRole("textbox").nth(index).fill(value);
    if (scenario.name === "Monthly") await tap("Monthly on start day");
    await tap("Save");
    await tap("Home");
    await page.getByRole("button", { name: "Stock", exact: true }).waitFor();
    const warning = page.getByRole("button", {
      name: "Check stock and expiry • " + scenario.name,
      exact: true,
    });
    assert.equal(await warning.count(), Number(scenario.warning));
    await tap("Stock");
    for (const text of [
      "Expiry " + scenario.expiry,
      "Estimated depletion within one year • " + scenario.due,
    ])
      await page.getByText(text, { exact: true }).waitFor();
    console.log(
      "PASS",
      scenario.name,
      scenario.due,
      "expiry warning",
      scenario.warning,
    );
    await page.close();
  }
} finally {
  await browser.close();
}
