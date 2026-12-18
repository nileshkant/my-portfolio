import { setupPortraits } from "./portraits.js";
import { miniKits } from "./mini-kit.js";
import { reactions } from "./kit-reactions.js";
import { holdSlop, setupKitScroll } from "./kit-scroll.js";
import { paperFloor, wobbleDuration } from "./paper-floor.js";
import { skillTape } from "./skill-tape.js";
import { makeCord } from "./cord.js";
import { makeScreen } from "./kit-screen.js";
import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { greet } from "./greetings.js";
import { makeKit } from "./robot.js";
let greeting;
greet((value) => {
  greeting = value;
});
const trailer = document.querySelector(".trailer");
const video = trailer.querySelector("video");
trailer.addEventListener("toggle", () => {
  if (trailer.open) {
    trailer.scrollIntoView({ block: "nearest" });
    video.play().catch(() => {});
  } else video.pause();
});
new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) video.pause();
}).observe(trailer);
for (const notes of document.querySelectorAll(
  ".notes,.ledger details,.toolbox",
)) {
  notes.addEventListener("toggle", () => {
    if (!notes.open) return;
    const box = notes.getBoundingClientRect();
    if (box.top < 0 || box.bottom > innerHeight)
      notes.scrollIntoView({
        block: box.height > innerHeight - 48 ? "start" : "nearest",
      });
  });
}
const stackedLayout = matchMedia("(max-aspect-ratio:1/1),(max-width:700px)");
const slots = [...document.querySelectorAll(".kit")];
const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const portraitReaction = setupPortraits(reduce);
function start() {
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  document.body.append(renderer.domElement);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera();
  const env = new RoomEnvironment(),
    pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(env, 0.025).texture;
  env.dispose();
  pm.dispose();
  scene.environmentIntensity = 0.88;
  const light = new T.DirectionalLight(0xfff2dd, 1.85);
  light.position.set(-4, 7, 4);
  scene.add(light);
  const rim = new T.DirectionalLight(0xffdbb0, 3);
  rim.position.set(3, 4, -4);
  scene.add(rim);
  const {
    root,
    body,
    head,
    arms,
    legs,
    cable,
    modes,
    shade,
    hands,
    lens,
    controller,
  } = makeKit(scene);
  const stage = document.querySelector(".cast-stage");
  let cast;
  const approach = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      approach.disconnect();
      import("./glowhall-cast.js")
        .then(({ loadCast }) => loadCast(scene, stage, shade))
        .then((update) => {
          cast = update;
        })
        .catch((error) => console.warn("Glowhall models unavailable", error));
    },
    { rootMargin: "100% 0px" },
  );
  approach.observe(stage);
  const workLink = document.querySelector(".down");
  const printSkills = skillTape(head, slots);
  const floor = paperFloor(slots);
  let release = null,
    feed = 0,
    printUntil = 0;
  // Finish a tap-triggered print before the reader expands the page.
  document.addEventListener(
    "click",
    (event) => {
      if (printUntil && event.target.closest("summary, a")) {
        printUntil = 0;
        if (feed > 0) release = { vx: 0, vy: 0 };
      }
    },
    true,
  );
  const updateCord = makeCord(root, body, cable);
  const updateScreen = makeScreen(head);
  const getReaction = reactions();
  const drawMinis = miniKits(scene, {
    body,
    head,
    arms,
    legs,
    shade,
    hands,
    modes,
  });
  let sink = 0,
    sinkSpeed = 0;
  let w,
    h,
    drag,
    px = 0,
    py = 0,
    x = 0,
    y = 0,
    vx = 0,
    vy = 0,
    tx = 0,
    ty = 0,
    last = 0,
    born = performance.now(),
    mode = -1,
    swap = 0;
  const down = new T.Vector3(0, -1, 0),
    ankle = new T.Vector3();
  let stride = 0,
    stepPhase = 0,
    previousTravel = scrollY;
  let armLeft = 0,
    tilt = 0,
    armZ = 0,
    armY = 0,
    wristZ = 0,
    facing = 0.39,
    scrollLag = scrollY;
  const resumeScroll = setupKitScroll(() =>
    floor.clearOnScroll(mode, reduce.matches),
  );
  function size() {
    w = innerWidth;
    h = innerHeight;
    renderer.setPixelRatio(
      Math.min(1.75, devicePixelRatio, Math.sqrt(3200000 / (w * h))),
    );
    renderer.setSize(w, h);
    Object.assign(camera, {
      left: 0,
      right: w,
      top: 0,
      bottom: -h,
      near: 1,
      far: 10000,
    });
    camera.position.z = 5000;
    camera.updateProjectionMatrix();
  }
  size();
  addEventListener("resize", size);
  addEventListener("pointermove", (e) => {
    px = e.clientX / w - 0.5;
    py = e.clientY / h - 0.5;
    if (hold?.id === e.pointerId) {
      // Moving before the hold completes means the visitor is scrolling.
      if (Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > holdSlop)
        endHold();
      return;
    }
    if (drag?.id !== e.pointerId) return;
    tx = e.clientX - drag.x;
    ty = drag.y - e.clientY;
    drag.distance = Math.max(drag.distance, Math.hypot(tx, ty));
  });
  let hold;
  const endHold = () => {
    clearTimeout(hold?.timer);
    hold = null;
  };
  function grab(slot, { id, x, y }) {
    slot.setPointerCapture(id);
    document.body.classList.add("dragging");
    drag = { distance: 0, id, x, y };
    printUntil = 0;
  }
  for (const slot of slots) {
    slot.onpointerdown = (e) => {
      if (e.button || drag || hold) return;
      const point = { id: e.pointerId, x: e.clientX, y: e.clientY };
      if (e.pointerType === "mouse") return grab(slot, point);
      // A swipe must still scroll the page, so touch needs a short hold.
      hold = {
        ...point,
        timer: setTimeout(() => {
          hold = null;
          grab(slot, point);
          born = performance.now();
          navigator.vibrate?.(12);
        }, 320),
      };
    };
    // The browser may only claim the gesture for scrolling before the grab.
    slot.addEventListener(
      "touchmove",
      (e) => {
        if (drag && e.cancelable) e.preventDefault();
      },
      { passive: false },
    );
    slot.oncontextmenu = (e) => {
      if (hold || drag) e.preventDefault();
    };
    slot.onpointercancel = slot.onlostpointercapture = (e) => {
      if (hold?.id === e.pointerId) {
        endHold();
        // A quick tap prints without needing to hold.
        if (e.type !== "pointercancel") {
          born = performance.now();
          printUntil = born + 3000;
        }
        return;
      }
      if (drag?.id !== e.pointerId) return;
      document.body.classList.remove("dragging");
      if (!drag.cleared && e.type !== "pointercancel") {
        if (drag.distance < 6) printUntil = performance.now() + 3000;
        else release = { vx, vy };
      }
      drag = null;
      tx = ty = 0;
      born = performance.now();
    };
    slot.onclick = (e) => {
      if (!e.detail) {
        born = performance.now();
        printUntil = born + 3000;
      }
    };
  }
  const clamp = (n) => Math.min(1, Math.max(0, n)),
    mix = T.MathUtils.lerp;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const calm = reduce.matches,
      t = calm ? 0 : now * 0.001;
    resumeScroll(now);
    // Soften coarse wheel steps without delaying taps or dragging.
    scrollLag =
      calm || drag ? scrollY : T.MathUtils.damp(scrollLag, scrollY, 23, dt);
    if (Math.abs(scrollLag - scrollY) < 0.25) scrollLag = scrollY;
    const anchors = slots.map((slot, i) => {
      const r = slot.getBoundingClientRect();
      return {
        x: r.left + r.width / 2,
        y: r.top + r.height / 2 + scrollY - scrollLag,
        s: Math.min(
          r.width / (i === 1 ? 5.35 : 4.68),
          r.height / (i === 2 ? 5.12 : i === 3 ? 4.63 : 4.05),
        ),
      };
    });
    let i = 0;
    while (i < 3 && anchors[i + 1].y < h * 0.5) i++;
    const a = anchors[i],
      b = anchors[i + 1] || a;
    let u = a === b ? 0 : clamp((h * 0.5 - a.y) / (b.y - a.y));
    u = calm ? Math.round(u) : T.MathUtils.smoothstep(u, 0.09, 0.91);
    const next = u < 0.5 ? i : i + 1;
    if (mode !== next) {
      mode = next;
      feed = printUntil = 0;
      release = null;
      swap = now;
      slots.forEach((slot, j) =>
        slot.parentElement.classList.toggle("active", j === mode),
      );
    }
    // Keep one continuous angle through section boundaries. The same
    // scroll position gives the same turn going forward and backward.
    const turn = calm ? 0 : (i + u) * 2 * Math.PI;
    const transition = Math.sin(u * Math.PI);
    // Fade the link before the turning body crosses the hero boundary.
    workLink.style.opacity =
      1 - T.MathUtils.smoothstep(scrollLag, h * 0.025, h * 0.16);
    const stacked = stackedLayout.matches;
    // Arc past the copy on phones instead of disappearing at the midpoint.
    const travel = u;
    const entrance = calm ? 1 : 1 - Math.exp(-now / 310) * Math.cos(now / 155);
    const cx = mix(a.x, b.x, travel) + (stacked ? 0.37 * w * transition : 0),
      cy = mix(a.y, b.y, travel) - Math.min(h * 0.055, 52) * transition,
      scale =
        mix(a.s, b.s, travel) *
        (1 - (stacked ? 0.78 : 0.24) * transition) *
        entrance;
    for (let j = 0; j < 4; j++) {
      vx += (((tx - x) * 166 - 18 * vx) * dt) / 4;
      vy += (((ty - y) * 166 - 18 * vy) * dt) / 4;
      x += (vx * dt) / 4;
      y += (vy * dt) / 4;
    }
    if (calm) {
      x = tx;
      y = ty;
      px = py = 0;
    }
    const age = (now - born) / 1000,
      jump = calm ? 0 : Math.abs(Math.sin(age * 9)) * Math.exp(-age * 4) * 0.72;
    if (printUntil && now >= printUntil) {
      release = { vx: 0, vy: 0 };
      printUntil = 0;
    }
    const printing =
      release || printUntil || (drag && !drag.cleared && drag.distance >= 6);
    feed = printing ? (calm || release ? 1 : Math.min(1, feed + dt * 3.6)) : 0;
    const margin = Math.min(w * 0.29, scale * 1.3);
    const posX = mix(
      cx + x,
      T.MathUtils.clamp(cx + x, margin, w - margin),
      feed,
    );
    const paperLimit =
      stacked && mode
        ? Math.min(h, slots[mode].getBoundingClientRect().bottom + 22)
        : h;
    const posY = mix(
      cy - y,
      T.MathUtils.clamp(
        cy - y,
        scale * 1.45,
        paperLimit - (w < 700 ? 200 : 240) - scale * 0.48,
      ),
      feed,
    );
    const { shake, depth, wobbleAge } = floor.update(
      mode,
      dt,
      drag,
      posX,
      posY + scale * 1.88,
      vx,
      calm,
    );
    const action = getReaction(now, calm);
    const mainFaceVisible =
      action?.section === slots[mode].parentElement &&
      posY > scale * 0.6 &&
      posY < h + scale * 0.2;
    const minisVisible = drawMinis(
      t,
      calm,
      action,
      mainFaceVisible,
      portraitReaction(now),
    );
    const castVisible = cast?.(stage.getBoundingClientRect(), dt, calm);
    root.visible = cy >= -scale * 3 || !!drag;
    if (!root.visible) {
      printSkills.draw(mode, 0);
      if (minisVisible || castVisible) renderer.render(scene, camera);
      else renderer.clear();
      return;
    }
    root.position.set(posX + shake * 7, -posY, 0);
    controller.visible = feed === 0;
    root.scale.setScalar(scale);
    const wobble = calm ? 0 : Math.sin(age * 19) * Math.exp(-age * 4);
    const lean = calm ? 0 : T.MathUtils.clamp(vx / 3500, -0.44, 0.44);
    // Lift out when grabbed. A damped spring gives each new layer a
    // downward thump and lets Kit pop free when the heap disappears.
    const targetDepth =
      drag || printing ? 0 : Math.sqrt(depth) * (1 - transition);
    if (calm) {
      sink = targetDepth;
      sinkSpeed = 0;
    } else {
      sinkSpeed += ((targetDepth - sink) * 81 - 12 * sinkSpeed) * dt;
      sink += sinkSpeed * dt;
    }
    const phase = calm ? 1 : clamp(wobbleAge / wobbleDuration);
    const rocking = phase > 0 && phase < 1;
    canvas.classList.toggle("wobbling", rocking);
    // Brace, swing hard, then lose amplitude and frequency together.
    const windup = Math.sin(Math.PI * clamp(phase / 0.2));
    const swing = clamp((phase - 0.14) / 0.86);
    const envelope = Math.pow(1 - swing, 1.55);
    const beat = Math.PI * (8.2 * swing - 2.4 * swing * swing);
    const rock = -0.36 * windup + 1.17 * envelope * Math.sin(beat);
    const lift = Math.sin(Math.PI * clamp((phase - 0.18) / 0.38));
    const struggle = 0.16 * sink * Math.sin(t * 4) + rock;
    body.position.x = 0.29 * struggle;
    body.position.y =
      jump +
      0.035 * Math.sin(t * 2.7) -
      sink * 0.56 -
      0.14 * windup +
      0.39 * lift +
      0.08 * Math.abs(rock);
    body.scale.set(1 + 0.035 * windup, 1 - 0.06 * windup + 0.035 * lift, 1);

    const reaction =
      action?.section === slots[mode].parentElement ? action : null;
    const nod = reaction?.bounce || 0;
    const showing = updateScreen(
      mode,
      (now - swap) / 1000,
      calm,
      reaction,
      mode === 0 ? greeting : null,
    );
    const blend = calm ? 1 : 1 - Math.exp(-dt * 11);
    facing = mix(facing, (0.39 + px * 0.33) * (1 - 0.76 * showing), blend);
    body.rotation.set(
      -0.075 + py * 0.14,
      facing + turn,
      0.07 + lean + 0.04 * Math.sin(t * 2) + wobble * 0.28 + struggle * 0.36,
    );
    tilt = mix(tilt, reaction?.pose.tilt ?? 0, blend);
    head.rotation.z =
      tilt +
      shake * 0.06 +
      struggle * 0.075 -
      lean * 0.55 +
      0.04 * Math.sin(t * 2.7) +
      0.035;
    head.position.y = 0.36 + 0.032 * Math.sin(t * 3) + nod * 0.12;
    head.rotation.x = nod * 0.18;
    const unit = Math.max(40, scale);
    updateCord(
      dt,
      (posX - cx) / unit,
      (cy - posY) / unit,
      w < 700 ? 0.65 : mode ? 0.74 : 1,
      calm,
    );
    const armTarget =
      mode === 1
        ? -1.34 + 0.1 * Math.sin(t * 3)
        : mode === 2
          ? -0.53 + 0.12 * Math.sin(t * 3)
          : 0.24 * Math.sin(t * 5) + wobble - lean;
    armZ = mix(armZ, reaction?.pose.right ?? armTarget, blend);
    arms[1].rotation.z = armZ;
    hands.grip.visible = mode === 2 || mode === 3;
    hands.wave.visible = !hands.grip.visible;
    lens.visible = mode === 2;
    const wristTarget =
      mode === 2
        ? 0.32
        : mode === 1
          ? 0.24
          : -0.31 + 0.19 * Math.sin(5 * t - 0.8) - lean * 0.42;
    wristZ = mix(wristZ, wristTarget, blend);
    hands.right.rotation.z = wristZ;
    hands.right.rotation.y = -0.35 + 0.1 * Math.cos(4 * t);
    armY = mix(armY, mode === 1 ? -0.46 : 0, blend);
    arms[1].rotation.y = armY;
    armLeft = mix(
      armLeft,
      reaction?.pose.left ?? 0.13 * Math.cos(t * 3) + lean,
      blend,
    );
    arms[0].rotation.z = armLeft;
    arms[0].rotation.z -= sink * 1.82 + struggle * 0.52 + lift * 0.5;
    arms[1].rotation.z += struggle * 0.48;
    hands.left.rotation.z = Math.PI - 0.19 + struggle * 0.35;
    // The boots are in ground space. The leg connects each moving hip to
    // its ankle, so breathing and waving cannot tip the soles off the floor.
    const distance =
      Math.abs(scrollLag - previousTravel) + Math.hypot(vx, vy) * dt;
    previousTravel = scrollLag;
    const speed = distance / Math.max(dt, 0.001);
    const walking = calm ? 0 : clamp(speed / (h * 0.8));
    stride = calm
      ? 0
      : T.MathUtils.damp(stride, walking, walking > stride ? 14 : 9, dt);
    stepPhase += dt * stride * 15;
    const bounce = jump + lift * 0.29;
    for (const { leg, boot, contact, side } of legs) {
      const swing = side * Math.sin(stepPhase);
      const raise = Math.max(0, swing) ** 2 * stride;
      const toe = side * Math.cos(stepPhase) * stride;
      boot.position.set(
        side * 0.71 + 0.12 * toe,
        -1.53 + bounce + 0.34 * raise,
        0.15 + 0.35 * toe,
      );
      boot.position.applyAxisAngle(down, -turn);
      boot.rotation.set(
        -0.37 * raise,
        turn + 0.26 + side * 0.15 + 0.08 * toe,
        side * 0.07 * raise,
        "YXZ",
      );
      contact.position.set(boot.position.x + 0.06, -1.89, -1);
      contact.material.opacity =
        (1 - 0.8 * raise) * Math.max(0, 1 - bounce * 2 - sink);
      leg.position
        .set(side * 0.58, -0.73, 0)
        .multiply(body.scale)
        .applyQuaternion(body.quaternion)
        .add(body.position);
      ankle.subVectors(boot.position, leg.position);
      leg.scale.y = ankle.length();
      leg.quaternion.setFromUnitVectors(down, ankle.normalize());
    }
    shade.scale.x = 1 - jump * 0.6 - lift * 0.36;
    shade.visible = sink < 0.4;
    modes.forEach((m, j) => {
      // Fold the current attachments away before opening the next set.
      const gear = calm
        ? Number(j === mode)
        : j === i
          ? 1 - T.MathUtils.smoothstep(u, 0.12, 0.51)
          : j === i + 1
            ? T.MathUtils.smoothstep(u, 0.49, 0.88)
            : 0;
      m.visible = gear > 0.001;
      m.scale.setScalar(Math.max(0.001, gear));
    });
    printSkills.draw(mode, feed, w, calm ? 0 : vx);
    if (release) {
      printSkills.tear(mode, floor, release.vx, release.vy);
      release = null;
      feed = 0;
    }
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(frame);
}
const canvas = document.createElement("canvas"),
  context = canvas.getContext("webgl2", { alpha: true, antialias: true });
if (context) start();
else {
  document.body.classList.add("fallback");
  slots.forEach((slot) => (slot.disabled = true));
}
