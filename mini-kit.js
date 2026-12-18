import * as T from "three";
import { makeScreen } from "./kit-screen.js";

function strawHat(head) {
  const hat = new T.Group();
  head.add(hat);
  const straw = new T.MeshStandardMaterial({
    color: 0xffcd78,
    roughness: 0.85,
  });
  const ribbon = new T.MeshStandardMaterial({ color: 0x391126 });
  for (const [top, bottom, h, y, mat] of [
    [1.47, 1.5, 0.12, 0, straw],
    [0.84, 1.04, 0.8, 0.4, straw],
    [1, 1.04, 0.19, 0.2, ribbon],
  ]) {
    const part = new T.Mesh(new T.CylinderGeometry(top, bottom, h, 36), mat);
    part.position.y = y;
    hat.add(part);
  }
  return hat;
}

// Share the model geometry and studio lighting. Each little Kit has an
// independent pose and screen, with no extra WebGL contexts.
export function miniKits(scene, source) {
  const places = [...document.querySelectorAll("[data-mini]")].map(
    (marker) => ({
      marker,
      section: marker.closest("section,footer"),
      kind: marker.dataset.mini,
    }),
  );
  function create(kind) {
    const root = new T.Group();
    scene.add(root);
    const body = source.body.clone();
    root.add(body);
    const parts = new Map();
    function match(a, b) {
      parts.set(a, b);
      a.children.forEach((child, i) => match(child, b.children[i]));
    }
    match(source.body, body);
    for (const m of source.modes) parts.get(m).removeFromParent();
    parts.get(source.hands.grip).removeFromParent();
    parts.get(source.hands.wave).visible = true;
    const head = parts.get(source.head);
    // The main screen is attached after the model is built.
    for (const child of [...head.children])
      if (child.name === "crt-display") child.removeFromParent();
    const screen = makeScreen(head);
    const hat = kind === "about" ? strawHat(head) : null;
    const arms = source.arms.map((a) => parts.get(a));
    const feet = source.legs.map(({ leg, boot, side }) => {
      const limb = leg.clone(),
        shoe = boot.clone();
      root.add(limb, shoe);
      return { limb, shoe, side };
    });
    const shade = source.shade.clone();
    shade.visible = true;
    shade.scale.set(1, 1, 1);
    root.add(shade);
    const down = new T.Vector3(0, -1, 0),
      axis = new T.Vector3();
    const ball = new T.Mesh(
      new T.SphereGeometry(0.34, 20, 16),
      new T.MeshStandardMaterial({ color: 0x783eda, roughness: 0.3 }),
    );
    ball.visible = kind === "career";
    root.add(ball);
    let left = 0,
      right = -1,
      tilt = 0,
      last = 0;
    function pose(t, calm, rect, reaction) {
      const blend = calm ? 1 : 1 - Math.exp(-14 * Math.max(0, t - last));
      last = t;
      if (hat) {
        hat.visible = !!reaction?.hat;
        if (hat.visible) {
          hat.position.set(-0.12, 1.18 + 0.28 * reaction.beat, 0);
          hat.rotation.set(0.05, 0, 0.12 - 0.34 * reaction.beat);
        }
      }
      const play = kind === "career";
      const size = Math.min(rect.height / 4.5, rect.width / 5);
      const pace = play ? Math.sin(t * 1.16) : 0;
      const step = play ? Math.sin(t * 8) * Math.abs(Math.cos(t * 1.16)) : 0;
      const hop = (reaction?.bounce || 0) * 0.46;
      const x =
        rect.left +
        rect.width / 2 +
        pace * Math.max(0, rect.width * 0.5 - size * 4.3);
      root.position.set(x, -rect.bottom + size * 1.91, 0);
      root.scale.setScalar(size);
      body.position.set(0, 0.05 * Math.abs(step) + hop, 0);
      body.rotation.set(
        -0.05,
        play ? Math.cos(t * 1.16) * 0.45 : 0.18,
        0.06 * Math.sin(t * 3),
      );
      const idleRight = play
        ? -0.82 + 0.5 * step
        : kind === "about"
          ? -0.52 + 0.2 * Math.sin(t * 2)
          : -1.25;
      right = T.MathUtils.lerp(right, reaction?.pose.right ?? idleRight, blend);
      left = T.MathUtils.lerp(left, reaction?.pose.left ?? 0.29 * step, blend);
      tilt = T.MathUtils.lerp(tilt, reaction?.pose.tilt ?? 0, blend);
      head.rotation.set(0, 0, tilt + 0.08 * Math.sin(t * 3.5) + hop * 0.4);
      head.position.y = 0.36;
      arms[0].rotation.set(0, 0, left);
      arms[1].rotation.set(0, 0, right);
      parts
        .get(source.hands.right)
        .rotation.set(0, -0.23, -0.26 + 0.21 * Math.sin(t * 5));
      for (const { limb, shoe, side } of feet) {
        const up = Math.max(0, step * side);
        shoe.position.set(
          side * 0.68 + step * side * 0.16,
          -1.53 + 0.32 * up + hop,
          0.19 + 0.18 * step * side,
        );
        shoe.rotation.set(-0.27 * up, 0.18 + side * 0.17, 0);
        limb.position.set(0.58 * side, -0.73 + hop, 0);
        axis.subVectors(shoe.position, limb.position);
        limb.scale.y = axis.length();
        limb.quaternion.setFromUnitVectors(down, axis.normalize());
      }
      ball.position.set(
        2.5 + 0.42 * Math.cos(t * 4),
        -1.55 + 1.38 * Math.abs(Math.sin(t * 4)),
        0.65,
      );
      screen(0, t, calm, reaction);
    }
    return { root, pose };
  }
  // If a control is far from its Kit (e.g. the first career row on
  // mobile), let a small Kit peek in beside the control for the reaction.
  let peek;
  return (t, calm, reaction, mainFaceVisible, portrait) => {
    let responded = mainFaceVisible;
    if (peek) peek.root.visible = false;
    let visible = false;
    for (const place of places) {
      const rect = place.marker.getBoundingClientRect();
      const active = rect.bottom > 0 && rect.top < innerHeight;
      if (!active) {
        if (place.rig) place.rig.root.visible = false;
        continue;
      }
      place.rig ??= create(place.kind);
      place.rig.root.visible = true;
      const mood = reaction?.section === place.section ? reaction : null;
      if (mood) responded = true;
      place.rig.pose(
        t,
        calm,
        rect,
        mood ?? (place.kind === "about" ? portrait : null),
      );
      visible = true;
    }
    if (reaction && !responded && !reaction.el.matches(".kit")) {
      const r = reaction.el.getBoundingClientRect();
      if (r.top >= 0 && r.bottom <= innerHeight) {
        peek ??= create("peek");
        const w = Math.min(96, innerWidth * 0.2);
        const right = r.right + w < innerWidth;
        const toolkit = reaction.el.closest(".toolbox");
        const bottom = toolkit
          ? r.top + w * 0.92
          : right
            ? r.top + r.height / 2 + w * 0.4
            : r.top - 6;
        peek.root.visible = true;
        peek.pose(
          t,
          calm,
          {
            left: toolkit
              ? Math.min(innerWidth - w - 12, r.right + w * 0.6)
              : right
                ? r.right
                : innerWidth - w - 4,
            bottom: Math.max(w, bottom),
            height: w * 0.88,
            width: w,
          },
          reaction,
        );
        visible = true;
      }
    }
    return visible;
  };
}
