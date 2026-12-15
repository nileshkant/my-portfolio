import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const errors = [];
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  p.on("pageerror", (err) => errors.push(err.message));
  await p.route("**/*", (r) => {
    const url = new URL(r.request().url());
    if (url.hostname !== "test.local") return r.abort();
    return r.fulfill({
      path: "dist" + (url.pathname === "/" ? "/index.html" : url.pathname),
    });
  });
  await p.goto("https://test.local/");
  await p.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [320, 600],
  ]) {
    await p.setViewportSize({ width, height });
    const area = await p.locator("#start").boundingBox();
    assert(area && area.x >= 0 && area.y + area.height < height);
  }
  await p.setViewportSize({ width: 390, height: 844 });
  await p.click("#map");
  await p.locator("#places button").last().click();
  assert.equal(await p.textContent("#contact h2"), "Say hello");
  await p.click("#close");
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.click("#map");
  await p.locator("#places button").first().click();
  await p.keyboard.press("Escape");
  await p.keyboard.down("ArrowUp");
  await p.waitForTimeout(500);
  await p.keyboard.up("ArrowUp");
  for (let i = 1; i < 9; i++) {
    await p.click("#map");
    await p.locator("#places button").nth(i).click();
    assert(await p.isVisible("dialog section"));
    if (i === 8)
      assert.match(await p.textContent("#contact h2"), /whole island/);
    await p.click("#close");
  }
  await p.reload();
  assert.match(await p.textContent("#count"), /8 \/ 8/);
  await p.click("#start");
  await p.waitForSelector("canvas");
  await p.click("#mode");
  await p.reload();
  assert(await p.isVisible("article"));
  await p.click("#mode");
  assert(await p.isVisible("#start"));
  await p.evaluate(() => localStorage.clear());
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.reload();
  assert(await p.isVisible("article"));
  assert.deepEqual(errors, []);
  console.log("Portfolio checks passed");
} finally {
  await browser.close();
}
