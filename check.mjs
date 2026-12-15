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
    await p.click("#playTrailer");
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
  assert(
    await p.evaluate(() =>
      performance
        .getEntriesByName("city-mesh")
        .some((m) => m.detail.indices > 10000),
    ),
    "Rust worker must build the city",
  );
  await p.click("#map");
  assert.equal(await p.locator(".pin").count(), 4);
  await p.locator(".pin").filter({ hasText: "Jaipur" }).click();
  assert.match(await p.textContent(".mapInfo"), /Hawa Mahal/);
  await p.click(".mapInfo .primary");
  await p.waitForSelector("body.flying", { state: "attached" });
  await p.keyboard.press("Escape");
  await p.waitForSelector("body:not(.flying)", { state: "attached" });
  assert.equal(await p.textContent("#location"), "Jaipur");
  await p.click("#map");
  assert.equal(await p.locator(".client").count(), 4);
  await p.locator(".client").filter({ hasText: "Singapore" }).click();
  await p.locator(".mapInfo button").filter({ hasText: "DBS" }).click();
  const job = p.locator("#work .entry h3").filter({ hasText: "Virtusa" });
  await p.waitForTimeout(450);
  assert(
    await job.evaluate((el) => {
      const y = el.getBoundingClientRect().top;
      return y > 0 && y < innerHeight;
    }),
  );
  assert.match(await p.textContent("#openAtlas"), /Bengaluru/);
  await p.click("#openAtlas");
  assert.match(await p.textContent(".pin[aria-pressed=true]"), /Bengaluru/);
  assert.equal(await p.locator('.link.selected[data-base="3"]').count(), 2);
  assert.match(
    await p.textContent(".mapInfo [aria-current=true]"),
    /Virtusa.*DBS/,
  );
  await p.locator(".pin").filter({ hasText: "New Delhi" }).click();
  await p
    .locator(".mapInfo button")
    .filter({ hasText: "Charles Schwab" })
    .click();
  assert.match(await p.textContent("#openAtlas"), /New Delhi/);
  await p.click("#streetSign button:last-child");
  assert.match(await p.textContent("#sceneTitle"), /Genpact/);
  assert.match(await p.textContent("#openAtlas"), /Bengaluru/);
  await p.click("#close");
  assert.equal(await p.textContent("#location"), "Jaipur");
  await p.click("#night");
  assert.equal(await p.getAttribute("#night", "aria-pressed"), "true");
  await p.click("#night");
  for (const city of ["Patna", "Jaipur", "Bengaluru", "New Delhi"]) {
    await p.click("#flights");
    await p.locator("#cities button").filter({ hasText: city }).click();
    await p.waitForSelector("body.flying", { state: "attached" });
    assert.equal(await p.textContent("#ticket strong"), city);
    assert(await p.isVisible("#ticket .track"));
    await p.keyboard.press("Escape");
    await p.waitForSelector("body:not(.flying)", { state: "attached" });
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
  await p.click(".routeSigns button");
  assert.match(await p.textContent(".mapInfo"), /Golghar/);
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
  // Exercise an actual ray pick on the rendered mesh, not a navigation hotkey.
  await p.click("#browse");
  await p.waitForSelector('#streetNav[data-focused="0"]');
  await p.mouse.wheel(0, 140);
  await p.waitForSelector('#streetNav[data-focused="1"]');
  await p.mouse.move(725, 422);
  await p.waitForSelector("#buildingTip:not([hidden])");
  assert.match(await p.textContent("#buildingTip"), /About/);
  await p.mouse.click(725, 422);
  await p.waitForSelector("#reader[open] #about");
  await p.waitForTimeout(400);
  const reader = await p.locator("#reader").boundingBox();
  assert(reader.width === 1440 && reader.height === 900);
  const locator = await p.locator("#locator").boundingBox();
  await p.locator("#reader").evaluate((el) => (el.scrollTop = el.scrollHeight));
  assert(
    Math.abs((await p.locator("#locator").boundingBox()).y - locator.y) < 12,
  );
  await p.keyboard.press("Escape");
  await p.keyboard.press("ArrowRight");
  await p.waitForSelector('#streetNav[data-focused="2"]');
  await p.click("#leaveStreet");
  await p.waitForTimeout(1250);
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
      assert.equal(await p.locator("#reader details").count(), 0);
      assert.equal(await p.textContent("#sceneTitle"), "CreativeShelf");
      await p.locator("#glowhall").evaluate((el) => el.scrollIntoView());
      await p.waitForSelector("#glowhall.here");
      assert.equal(await p.textContent("#sceneTitle"), "Glowhall");
      assert(await p.isVisible("#openAtlas"));
      await p.setViewportSize({ width: 390, height: 844 });
      await p.waitForFunction(
        () => document.querySelector("#panel").scrollTop > 100,
      );
      assert.equal(await p.textContent("#sceneTitle"), "Glowhall");
      await p.click("#streetSign button:last-child");
      assert.equal(await p.textContent("#sceneTitle"), "City Lights");
      await p.click("#streetSign button:first-child");
      await p.setViewportSize({ width: 1440, height: 900 });
      await p.waitForSelector("#glowhall.here");
      await playTrailer("16x9");
    }
    if (i === 8) assert.match(await p.textContent("#contact h2"), /whole city/);
    await p.click("#close");
    assert(await p.locator("#trailer").evaluate((video) => video.paused));
  }
  // The four project models have separate pick targets and reader entries.
  await p.click("#browse");
  for (const [j, title] of [
    "CreativeShelf",
    "Glowhall",
    "City Lights",
    "Open-source starters",
  ].entries()) {
    await p
      .locator("#stations button")
      .nth(4 + j)
      .click();
    await p.waitForSelector('#streetNav[data-focused="' + (4 + j) + '"]');
    await p.mouse.click(720, 461);
    await p.waitForSelector("#reader[open] #projects .entry.here");
    assert.equal(await p.textContent("#projects .entry.here h3"), title);
    await p.keyboard.press("Escape");
  }
  await p.click("#leaveStreet");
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
  await p.click("#playTrailer");
  await p.waitForFunction(() => document.querySelector("video").paused);
  assert.deepEqual(errors, []);
  console.log("Portfolio checks passed");
} finally {
  await browser.close();
}
