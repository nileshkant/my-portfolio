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
  const media = [];
  p.on("request", (request) => {
    if (request.url().endsWith(".mp4")) media.push(request.url());
  });
  async function playTrailer(ratio) {
    await p.click("#glowhall summary");
    const player = p.locator("#trailer[src]");
    await player.evaluate(async (video) => {
      video.muted = true;
      await video.play();
    });
    await p.waitForFunction(
      () => document.querySelector("video").currentTime > 0,
    );
    assert((await player.getAttribute("src")).endsWith(ratio + ".mp4"));
    assert.equal(
      await player.evaluate((video) => Math.round(video.duration)),
      45,
    );
  }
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
  await p.waitForSelector("canvas[data-ready]");
  await p.click("#map");
  assert.equal(await p.locator(".pin").count(), 4);
  await p.locator(".pin").filter({ hasText: "Jaipur" }).click();
  assert.match(await p.textContent(".mapInfo"), /Hawa Mahal/);
  await p.click(".mapInfo .primary");
  await p.waitForSelector("body.flying", { state: "attached" });
  await p.keyboard.press("Escape");
  assert.equal(await p.textContent("#location"), "Jaipur");
  await p.click("#map");
  await p.click(".atlasTabs button:last-child");
  assert.equal(await p.locator(".clientRows button").count(), 7);
  await p.locator(".clientRows button").filter({ hasText: "DBS" }).click();
  assert.match(await p.textContent(".mapInfo h3"), /Bengaluru → Singapore/);
  await p.click(".mapInfo .primary");
  assert.match(await p.textContent("#work details[open] summary"), /Virtusa/);
  await p.click("#close");
  await p.click("#night");
  assert.equal(await p.getAttribute("#night", "aria-pressed"), "true");
  await p.click("#night");
  for (const city of ["Patna", "Jaipur", "Bengaluru", "New Delhi"]) {
    await p.click("#flights");
    await p.locator("#cities button").filter({ hasText: city }).click();
    await p.waitForSelector("body.flying", { state: "attached" });
    await p.keyboard.press("Escape");
    assert.equal(await p.textContent("#location"), city);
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
  assert.equal(await p.locator("#radar button").count(), 9);
  assert(!(await p.textContent("#world")).includes("undefined"));
  await p.click("#chapter");
  assert.match(await p.textContent("#panel"), /Schwab/);
  await p.click("#close");
  await p.keyboard.down("KeyA");
  await p.keyboard.down("KeyW");
  await p.waitForTimeout(1200);
  await p.keyboard.up("KeyW");
  await p.keyboard.up("KeyA");
  await p.click("#taxi");
  await p.locator("#stops button").nth(4).click();
  await p.waitForSelector(".riding");
  await p.waitForFunction(() =>
    document.querySelector("#hint").textContent.includes("Arrive now"),
  );
  await p.click("#hint");
  await p.waitForFunction(
    () =>
      !document.querySelector(".riding") &&
      document.querySelector("#hint").textContent.includes("Projects"),
  );
  await p.keyboard.press("e");
  await p.waitForSelector("dialog[open] #projects");
  await p.click("#close");
  for (let i = 1; i < 9; i++) {
    await p.click("#map");
    await p.locator("#places button").nth(i).click();
    assert(await p.isVisible("dialog section"));
    if (i === 4) {
      assert.equal(media.length, 0);
      await playTrailer("16x9");
    }
    if (i === 8) assert.match(await p.textContent("#contact h2"), /whole city/);
    await p.click("#close");
    assert(await p.locator("#trailer").evaluate((video) => video.paused));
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
  await p.setViewportSize({ width: 390, height: 844 });
  await p
    .locator("article .portrait")
    .first()
    .evaluate((img) => img.decode());
  await playTrailer("9x16");
  await p.click("#glowhall summary");
  await p.waitForFunction(() => document.querySelector("video").paused);
  assert.deepEqual(errors, []);
  console.log("Portfolio checks passed");
} finally {
  await browser.close();
}
