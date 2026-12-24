import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({
    hasTouch: true,
    viewport: { width: 390, height: 780 },
  });
  p.setDefaultTimeout(3500);
  await p.goto("http://localhost:3000");
  await p.tap(".friend");
  await p.waitForSelector(".friend .happy");
  for (const width of [320, 390, 540, 690, 820, 965, 1280]) {
    await p.setViewportSize({ width, height: 780 });
    assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
  }
  await p.locator(".action").press("Enter");
  await p.click("dialog .primary");
  await p.waitForSelector(".error .curious");
  await p.keyboard.press("Escape");
  await p.waitForSelector("dialog", { state: "detached" });
  await p.setViewportSize({ width: 390, height: 780 });
  await p.tap(".motion");
  await p.reload();
  await p.waitForSelector(".calm");
  await p.tap(".motion");
  await p.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await p.evaluate(() => document.getAnimations().length), 0);
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await p.waitForSelector(".docked .mini");
  await p.tap(".mini");
  await p.waitForSelector(".mini .happy");
  await p.tap(".tabs button:nth-child(3)");
  await p.waitForSelector(".full .t2");
  console.log("Interaction checks passed");
} finally {
  await browser.close();
}
