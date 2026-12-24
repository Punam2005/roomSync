import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const a = await browser.newPage(),
  b = await browser.newPage({ viewport: { width: 390, height: 844 } });
a.setDefaultTimeout(4000);
await a.goto("http://localhost:3000");
await a.waitForSelector("article");
await a.screenshot({ path: "/tmp/s.png", fullPage: true });
await b.goto(a.url());
await b.waitForSelector("article");
assert(await b.evaluate(() => document.body.scrollWidth <= 390));
await a.click("text=Add new");
await a.fill("[name=name]", "Rent");
await a.fill("[name=amount]", "400");
await a.click("text=Save");
await a.waitForSelector("text=₹1,500");
await a.click('[aria-label="Toggle Milk"]');
await a.waitForSelector(".t3 .checked");
await a.click('[aria-label="Toggle Clean kitchen"]');
await b.waitForSelector("text=Rent", { timeout: 9000 });
await b.waitForSelector(".t2 .checked", { timeout: 9000 });
await b.reload();
await b.waitForSelector(".t3 .checked");
await browser.close();
