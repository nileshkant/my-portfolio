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

  await p.setViewportSize({ width: 1920, height: 1080 });
  await p.goto("https://test.local/");
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(900);
  await p.mouse.move(950, 670);
  await p.mouse.down();
  await p.mouse.move(1210, 510, { steps: 3 });
  await p.waitForTimeout(420);
  await p.mouse.up();
  await p.waitForSelector("#home .landed");
  await p.evaluate(() => {
    window.framesSeen = [];
    function sample() {
      framesSeen.push([
        Math.round(scrollY),
        Math.round(
          -document.querySelector("#home").getBoundingClientRect().top,
        ),
        document.querySelector("canvas").classList.contains("wobbling"),
        performance.now(),
      ]);
      requestAnimationFrame(sample);
    }
    sample();
  });
  if (process.env.LINK) await p.locator(".down").click();
  else for (let i = 0; i < 4; i++) await p.mouse.wheel(0, 270);
  await p.waitForTimeout(3200);
  const frames = await p.evaluate(() => window.framesSeen);
  const moving = frames
    .slice(1)
    .map((f, i) => [f[0] - frames[i][0], f[3] - frames[i][3]])
    .filter(([d]) => d > 0);
  const times = moving.map((pair) => pair[1]).sort((a, b) => a - b);
  const maxStep = Math.max(...moving.map((pair) => pair[0]));
  console.log({
    frames: moving.length,
    maxStep,
    p95: times[Math.floor(times.length * 0.95)],
    duration:
      frames.find((f) => f[0] >= 1079)?.[3] - frames.find((f) => f[0] > 0)?.[3],
  });
  assert(frames.some((f) => f[2]));
  assert(
    !frames.some(([y, top, active]) => active && (y > 1 || top > 1)),
    "moved before wobble ended",
  );
  assert(
    frames.every((f, i) => !i || f[1] >= frames[i - 1][1] - 1),
    "reversed",
  );
  assert(Math.abs(frames.at(-1)[1] - 1080) < 2);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
