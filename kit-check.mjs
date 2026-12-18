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
  async function snap(name) {
    await p.waitForTimeout(950);
    assert(
      await p.evaluate(() => document.body.scrollWidth <= innerWidth),
      name,
    );
    if (process.env.KIT_SCREENSHOTS)
      await p.screenshot({ path: "/tmp/" + name + ".jpg" });
  }
  // Check the composited pixels. A live WebGL canvas can draw just the shadow
  // when the body transform is invalid, without throwing a page error.
  async function expectKit() {
    const png = await p.locator("section.active .kit").screenshot();
    const orange = await p.evaluate(
      async (src) => {
        const image = new Image();
        image.src = src;
        await image.decode();
        const ctx = document.createElement("canvas").getContext("2d");
        ctx.drawImage(image, 0, 0, 100, 100);
        const pixels = ctx.getImageData(0, 0, 100, 100).data;
        let n = 0;
        for (let i = 0; i < pixels.length; i += 4) {
          if (pixels[i] > 185 && pixels[i + 1] < 165 && pixels[i + 2] < 90) n++;
        }
        return n;
      },
      "data:image/png;base64," + png.toString("base64"),
    );
    assert(orange > 250, "Kit’s orange shell is missing");
  }
  await snap("hero");
  await expectKit();
  assert.equal(await p.locator("canvas").count(), 1);
  await p.mouse.move(700, 540);
  await p.mouse.down();
  await p.mouse.move(1020, 400, { steps: 5 });
  await snap("drag");
  assert(await p.locator("body.dragging").count());
  const receipt = p.locator(".skill-tape");
  assert(await receipt.isVisible());
  assert.match(await receipt.innerText(), /TypeScript/);
  await p.mouse.up();
  await receipt.waitFor({ state: "hidden" });
  const pile = p.locator("#home .landed");
  await pile.first().waitFor();
  for (let i = 1; i <= 2; i++) {
    await p.mouse.move(700, 540);
    await p.mouse.down();
    await p.mouse.move(1020, 330, { steps: 3 });
    await receipt.waitFor({ state: "visible" });
    await p.waitForTimeout(670);
    if (i === 1) assert.match(await receipt.innerText(), /AI code review/);
    await p.mouse.up();
    await pile.nth(i).waitFor({ timeout: 8000 });
  }
  await snap("pile");
  assert((await p.locator("#home .heap").count()) > 0);
  if (process.env.KIT_SCROLL_TEST) {
    await p.evaluate(() => {
      window.bursts = 0;
      const canvas = document.querySelector("canvas");
      new MutationObserver(() => {
        if (canvas.classList.contains("wobbling")) window.bursts++;
      }).observe(canvas, { attributes: true, attributeFilter: ["class"] });
      document.querySelector(".down").click();
    });
    await p.waitForSelector("canvas.wobbling", { timeout: 3500 });
    await p.waitForSelector("#home .loose", {
      state: "detached",
      timeout: 3500,
    });
    await p.waitForSelector("#work.active", { timeout: 4000 });
    assert.equal(await p.evaluate(() => window.bursts), 1);
  } else if (process.env.KIT_IDLE_TEST) {
    await p.waitForSelector("canvas.wobbling", { timeout: 13000 });
    if (process.env.KIT_MID_SCROLL) {
      const start = await p.locator("#home").boundingBox();
      await p.mouse.wheel(0, 900);
      await p.waitForTimeout(120);
      const held = await p.locator("#home").boundingBox();
      assert(
        Math.abs(start.y - held.y) < 3,
        "Page moved during wobble by " + (start.y - held.y),
      );
      await p.waitForSelector("#work.active", { timeout: 4000 });
    }
    await p.waitForSelector("#home .loose", {
      state: "detached",
      timeout: 2500,
    });
    assert.equal(await pile.count(), 0);
    await p.waitForSelector("canvas.wobbling", {
      state: "detached",
      timeout: 3000,
    });
  } else {
    const box = await pile.last().boundingBox();
    await p.mouse.move(700, 540);
    await p.mouse.down();
    await p.mouse.move(box.x + box.width / 2 - 20, 560, { steps: 4 });
    await pile.first().waitFor({ state: "detached", timeout: 8000 });
    await p.mouse.up();
    await p.waitForTimeout(400);
    assert.equal(await p.locator("#home .loose").count(), 0);
  }
  if (!process.env.KIT_SCROLL_TEST && !process.env.KIT_MID_SCROLL)
    await p.click(".down");
  await snap("work");
  await p.waitForSelector("#work.active");
  await expectKit();
  await p.click("#work .toolbox summary");
  assert(await p.locator(".toolbox[open]").isVisible());
  assert.match(await p.locator(".toolbox").innerText(), /Codex/);
  assert.equal(await p.locator("a[href^='mailto:']").innerText(), "Email me ↗");
  assert.equal(await p.locator("[data-mini]").count(), 3);
  assert(await p.locator("details[open]").count());
  await p.setViewportSize({ width: 390, height: 844 });
  await p.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await snap("phone");
  await p.emulateMedia({ reducedMotion: "reduce" });
  for (const i of [1, 2]) {
    await p
      .locator(".project")
      .nth(i)
      .evaluate((el) => el.scrollIntoView());
    await snap("mode" + i);
    await expectKit();
    await p.locator(".project .kit").nth(i).press("Enter");
    await receipt.waitFor({ state: "visible" });
    assert.match(await receipt.innerText(), i === 1 ? /Tauri/ : /Godot/);
    await snap("print" + i);
  }
  await p.waitForSelector('.cast-stage[data-loaded="true"]');
  await p.click("#play");
  await p.waitForSelector(".trailer[open] video");
  await p.waitForFunction(
    () => document.querySelector("video").currentTime > 0,
  );
  await snap("trailer");
  assert(!(await receipt.isVisible()));
  assert(
    await p
      .locator("video")
      .evaluate((el) => el.getBoundingClientRect().bottom <= innerHeight + 1),
  );
  assert.equal(await p.locator(".ledger details").count(), 4);
  await p.click("#play");
  await p.waitForFunction(() => document.querySelector("video").paused);
  assert.equal(await p.locator("dialog").count(), 0);
  for (const [width, height] of [
    [390, 844],
    [1440, 900],
  ]) {
    await p.setViewportSize({ width, height });
    for (const id of ["career", "about", "creativeshelf"]) {
      await p.locator("#" + id).evaluate((el) => el.scrollIntoView());
      await snap(id + width);
    }
    for (const entry of await p.locator(".ledger details,.notes").all()) {
      await entry.evaluate((el) => {
        el.open = true;
        el.scrollIntoView();
      });
      assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
      await entry.evaluate((el) => (el.open = false));
    }
  }
  assert.deepEqual(errors, []);
  console.log("Kit portfolio checks passed");
} finally {
  await browser.close();
}
