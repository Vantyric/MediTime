import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 360, height: 820 } });
  page.setDefaultTimeout(9000);
  await page.goto("http://127.0.0.1:8157");
  await page.context().setOffline(true);
  const tap = (name) => page.getByRole("button", { name, exact: true }).click();
  await tap("English");
  await tap("Get started");
  await tap("Family");
  const jpeg = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 96;
    const context = canvas.getContext("2d");
    context.fillStyle = "#006755";
    context.fillRect(0, 0, 96, 96);
    context.fillStyle = "white";
    context.font = "bold 46px Arial";
    context.fillText("M", 28, 65);
    return canvas.toDataURL("image/jpeg").split(",")[1];
  });
  const choosing = page.waitForEvent("filechooser");
  await tap("Add profile photo");
  await (
    await choosing
  ).setFiles({
    name: "fixture.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from(jpeg, "base64"),
  });
  const image = page.getByLabel("Profile photo • Me", { exact: true });
  await image.waitFor();
  await page.getByRole("textbox").first().fill("Second");
  await tap("Create and switch");
  await tap("Family");
  assert.equal(await image.count(), 0);
  await tap("Me");
  await tap("Family");
  await image.waitFor();
  await page.waitForTimeout(450);
  await page.screenshot({ path: "docs/profile-photo.png" });
  await tap("Remove profile photo");
  await image.waitFor({ state: "detached" });
  console.log(
    "PASS JPEG selection, accessible name, profile isolation, switch back and removal",
  );
} finally {
  await browser.close();
}
