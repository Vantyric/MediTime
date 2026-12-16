import { chromium } from "playwright-core";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(3500);
  await p.goto("http://127.0.0.1:8157");
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  const shot = async (name) => {
    await p.waitForTimeout(350);
    await p.screenshot({ path: "docs/" + name + ".png" });
  };
  await p.context().setOffline(true);
  await p.getByRole("button", { name: "English", disabled: false }).waitFor();
  await p.keyboard.press("Tab");
  if (
    !(await p
      .getByRole("button", { name: "English" })
      .evaluate((el) => el === document.activeElement))
  )
    throw Error("Keyboard focus");
  await click("ابدأ");
  await click("＋ إضافة دواء");
  let inputs = p.getByRole("textbox");
  for (let [i, v] of [
    [0, "Sample A"],
    [2, "Example"],
    [6, "00:00,21:00"],
    [7, "15"],
    [8, "3"],
  ])
    await inputs.nth(i).fill(v);
  await click("حفظ");
  await click("الرئيسية");
  await shot("home");
  await click("الإعدادات");
  await click("English");
  await click("Dark mode");
  await click("Home");
  await click("Medicines");
  await click("Details");
  await click("Edit");
  await inputs.first().fill("Sample B");
  await click("Save");
  await p.getByText("Sample B").first().waitFor();
  await shot("medicines");
  await click("Details");
  p.once("dialog", (d) => d.accept());
  await click("Delete");
  await p.getByRole("button", { name: "＋ Add medicine" }).waitFor();
  if (await p.getByText("Sample B").count()) throw Error();
  console.log("UI PASS");
} finally {
  await browser.close();
}
