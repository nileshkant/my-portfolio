import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const p = await context.newPage();
  const errors = [];
  p.on("pageerror", (err) => errors.push(err.message));
  await p.route("**/*", (r) => {
    const url = new URL(r.request().url());
    if (url.hostname !== "test.local") return r.abort();
    return r.fulfill({
      path: "dist" + (url.pathname === "/" ? "/index.html" : url.pathname),
    });
  });
  await p.goto("https://test.local/");
  await p.waitForTimeout(900);
  const cdp = await context.newCDPSession(p);
  const touch = (type, x, y) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x, y }],
    });
  const box = await p.locator("#home .kit").boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const dragging = () =>
    p.evaluate(() => document.body.classList.contains("dragging"));
  const receipt = p.locator(".skill-tape");
  const pile = p.locator("#home .landed");
  async function move(dx, dy, steps = 12) {
    for (let i = 1; i <= steps; i++) {
      await touch("touchMove", x + (dx * i) / steps, y + (dy * i) / steps);
      await p.waitForTimeout(16);
    }
  }
  async function swipeUp() {
    await touch("touchStart", x, y);
    await move(0, -260);
    assert.equal(await dragging(), false, "A swipe grabbed Kit");
    await touch("touchEnd");
  }
  async function top() {
    await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await p.waitForTimeout(700);
  }
  if (process.env.KIT_SCREENSHOTS)
    await p.screenshot({ path: process.env.KIT_SCREENSHOTS + "/touch.png" });
  assert(await p.locator(".note-touch").isVisible());
  assert(!(await p.locator(".note-mouse").isVisible()));

  // A swipe that starts on Kit scrolls the page.
  await swipeUp();
  await p.waitForTimeout(300);
  assert((await p.evaluate(() => scrollY)) > 150, "Swipe did not scroll");
  assert(!(await receipt.isVisible()), "Swipe printed a receipt");
  await top();

  // Holding, even with a slightly unsteady finger, picks Kit up.
  await touch("touchStart", x, y);
  await touch("touchMove", x + 2, y - 3);
  await p.waitForTimeout(450);
  assert.equal(await dragging(), true, "A hold did not grab Kit");
  await move(60, -140);
  await receipt.waitFor({ state: "visible", timeout: 2000 });
  assert.equal(await p.evaluate(() => scrollY), 0, "Page scrolled mid-drag");
  assert.equal(await dragging(), true, "Drag was interrupted");
  await p.waitForTimeout(400);
  await touch("touchEnd");
  await pile.first().waitFor({ timeout: 8000 });
  assert.equal(await dragging(), false);

  // With receipts on the floor, a swipe on Kit clears them, then scrolls.
  await swipeUp();
  await p.waitForSelector("#home .loose", { state: "detached", timeout: 4000 });
  await p.waitForFunction(() => scrollY > 150, null, { timeout: 4000 });
  await top();

  // A quick tap still prints.
  await touch("touchStart", x, y);
  await p.waitForTimeout(60);
  await touch("touchEnd");
  await receipt.waitFor({ state: "visible", timeout: 2000 });
  assert.equal(await dragging(), false);
  assert.deepEqual(errors, []);
  console.log("Kit touch checks passed");
} finally {
  await browser.close();
}
