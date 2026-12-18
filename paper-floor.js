import { paperMound } from "./mound.js";
import { MathUtils } from "three";
const clamp = MathUtils.clamp;
export const wobbleDuration = 1480;
// Coordinates are relative to the ground under each section's Kit. A sheet
// keeps its section when the page scrolls or the viewport changes size.
export function paperFloor(slots) {
  const floors = slots.map((slot) => {
    const layer = document.createElement("div");
    layer.className = "paper-floor";
    layer.setAttribute("aria-hidden", "true");
    slot.parentElement.append(layer);
    return { layer, sheets: [], slot, mound: paperMound(layer), depth: 0 };
  });
  const hint = document.querySelector(".note span");
  function updateHint() {
    const hasPaper = floors[0].sheets.length > 0;
    hint.textContent = hasPaper
      ? "Hold Kit over a pile to clear it"
      : "Drag for skills!";
    hint.classList.toggle("cleanup", hasPaper);
  }
  function resize() {
    for (const floor of floors) {
      const { slot, layer } = floor;
      const r = slot.getBoundingClientRect();
      const index = slots.indexOf(slot);
      const scale = Math.min(
        r.width / (index === 1 ? 5.35 : 4.68),
        r.height / (index === 2 ? 5.12 : index === 3 ? 4.63 : 4.05),
      );
      const width = slot.parentElement.clientWidth;
      layer.style.top = slot.offsetTop + r.height / 2 + scale * 1.89 + "px";
      for (const s of floor.sheets) {
        s.x *= width / floor.width;
        s.el.style.width = clamp(width * 0.145, 154, 218) + "px";
        s.sleep = false;
      }
      floor.width = width;
      floor.center = slot.offsetLeft + r.width / 2;
      floor.scale = scale;
      floor.mound.resize(floor.center, scale);
    }
  }
  const observer = new ResizeObserver(resize);
  for (const { slot } of floors) {
    observer.observe(slot);
    observer.observe(slot.parentElement);
  }
  resize();
  function drop(mode, paper, vx, vy) {
    const floor = floors[mode],
      r = paper.getBoundingClientRect(),
      base = floor.layer.getBoundingClientRect();
    floor.clearAt = Infinity;
    floor.removeAt = Infinity;
    const el = paper.cloneNode(true);
    el.classList.add("loose");
    el.style.clipPath = "";
    floor.layer.append(el);
    const spin = Math.random() * 2 - 1;
    floor.sheets.push({
      el,
      x: r.left + r.width / 2 - base.left,
      y: r.top + r.height / 2 - base.top,
      vx: clamp(vx * 0.48, -480, 480) + spin * 76,
      vy: clamp(-vy * 0.38, -370, 180) - 155,
      angle: 0,
      spin: spin * 120,
      tilt: 0,
      time: 0,
      sleep: false,
      level: 0,
    });
    updateHint();
  }
  function clearSheets(floor, x, calm, shouldClear) {
    floor.sheets = floor.sheets.filter((s) => {
      if (!shouldClear(s)) return true;
      if (calm) s.el.remove();
      else {
        const start = s.el.style.transform;
        s.el.animate(
          [
            { transform: start },
            {
              transform: start + " translateY(-20px) rotate(6deg)",
              offset: 0.35,
            },
            {
              transform: "translate(" + x + "px,-50px) scale(0)",
              opacity: 0,
            },
          ],
          { duration: 440, easing: "ease-in", fill: "forwards" },
        ).onfinish = () => s.el.remove();
      }
      return false;
    });
    updateHint();
    if (!floor.sheets.length) floor.clearAt = Infinity;
  }
  function startCleanup(f, now, calm) {
    if (!f?.sheets.length || f.removeAt < Infinity) return false;
    f.clearAt = Infinity;
    f.wobbleAt = now;
    f.removeAt = now + (calm ? 0 : 380);
    return true;
  }
  let contact = 0,
    shiver = 0;
  function update(mode, dt, drag, x, feet, vx, calm) {
    const now = performance.now();
    shiver = Math.max(0, shiver - dt);
    const floor = floors[mode];
    const moving = drag && drag.distance > 12 && !drag.cleared;
    const near =
      moving &&
      Math.abs(feet - floor.layer.getBoundingClientRect().top) <
        Math.max(105, innerHeight * 0.18);
    const radius = clamp(floor.width * 0.083, 62, 125);
    const centered =
      near && floor.depth > 0 && Math.abs(x - floor.center) < floor.scale * 0.8;
    const hit =
      near && floor.sheets.find((s) => s.sleep && Math.abs(s.x - x) < radius);
    contact = hit || centered ? contact + dt : 0;
    if (contact > 0.34) {
      drag.cleared = true;
      shiver = 0.53;
      floor.wobbleAt = now;
      contact = 0;
      clearSheets(
        floor,
        x,
        calm,
        (s) => centered || (s.sleep && Math.abs(s.x - hit.x) <= radius * 1.65),
      );
    }
    for (const f of floors) {
      const edge = clamp(f.width * 0.145, 154, 218) * 0.55;
      for (const s of f.sheets) {
        if (s.sleep) {
          // A quick pass pushes the top sheets, holding still collects them.
          if (
            !calm &&
            f === floor &&
            near &&
            Math.abs(vx) > 300 &&
            Math.abs(s.x - x) < radius * 1.4 &&
            !s.pushed
          ) {
            s.vx = clamp(vx * 0.17, -180, 180);
            s.vy = -75;
            s.spin = s.vx * 0.26;
            s.pushed = true;
            s.sleep = false;
          } else {
            if (!moving) s.pushed = false;
            continue;
          }
        }
        s.time += dt;
        s.x += s.vx * dt;
        if (s.x < edge || s.x > f.width - edge) {
          s.x = clamp(s.x, edge, f.width - edge);
          s.vx *= -0.28;
        }
        s.vx *= Math.exp(-dt * 2.3);
        s.vy += dt * 1260;
        s.y += s.vy * dt;
        s.angle += s.spin * dt;
        s.spin *= Math.exp(-dt * 3);
        const height = f.sheets.reduce(
          (level, other) =>
            other.sleep && Math.abs(other.x - s.x) < edge * 1.22
              ? Math.max(level, other.level + 1)
              : level,
          0,
        );
        const ground = -Math.min(65, height * 6);
        s.tilt = Math.min(65, s.tilt + dt * 145);
        if (calm || (s.y >= ground && s.vy >= 0)) {
          s.y = ground;
          s.vy *= -0.2;
          s.vx *= 0.58;
          if (calm || Math.abs(s.vy) < 42) {
            if (!s.landed) f.clearAt = now + 10000;
            s.landed = true;
            s.level = height;
            s.sleep = true;
            s.tilt = 65;
            s.el.classList.add("landed");
          }
        }
        const flutter = s.sleep ? 0 : Math.sin(s.time * 13) * 8;
        s.el.style.transform = `translate3d(${s.x}px,${s.y}px,0) translate(-50%,-50%) perspective(650px) rotateX(${s.tilt + flutter}deg) rotateZ(${s.angle}deg)`;
      }
    }
    for (const f of floors) {
      // Keep each section on its own clock. Only a new landing resets it.
      if (now >= f.clearAt) startCleanup(f, now, calm);
      if (now >= f.removeAt) {
        f.removeAt = Infinity;
        clearSheets(f, f.center, calm, () => true);
      }
      const landed = f.sheets.filter((s) => s.landed);
      if (f.count !== landed.length) {
        f.count = landed.length;
        f.depth = f.mound.sync(landed, calm);
      }
    }
    return {
      shake: calm ? 0 : Math.sin(shiver * 93) * Math.min(1, shiver * 4),
      depth: floor.depth,
      wobbleAge: floor.wobbleAt == null ? 0 : now - floor.wobbleAt,
    };
  }
  return {
    drop,
    update,
    clearOnScroll(mode, calm) {
      const f = floors[mode];
      if (!f) return 0;
      const now = performance.now();
      startCleanup(f, now, calm);
      // A timer or manual pickup may already have removed the sheets.
      // The body still needs to settle before the next section takes over.
      return calm || f.wobbleAt == null
        ? 0
        : Math.max(0, f.wobbleAt + wobbleDuration - now);
    },
  };
}
