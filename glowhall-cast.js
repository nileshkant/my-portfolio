import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// The Anvil Blender exports contain their original skin weights, vertex
// colours and named clips. Only the movement along the stage is procedural.
export async function loadCast(scene, stage, shade) {
  const loader = new GLTFLoader();
  const party = new T.Group();
  const players = await Promise.all(
    ["windup", "pebble", "imp"].map(async (name, i) => {
      const { scene: model, animations } = await loader.loadAsync(
        "/glowhall/" + name + ".glb",
      );
      const mixer = new T.AnimationMixer(model);
      const clip = (type) =>
        mixer.clipAction(T.AnimationClip.findByName(animations, type)).play();
      const idle = clip("idle"),
        walk = clip("walk");
      const pivot = new T.Group();
      pivot.add(model);
      const shadow = shade.clone();
      shadow.material = shade.material.clone();
      shadow.visible = true;
      party.add(shadow, pivot);
      const bounds = new T.Box3().setFromObject(model, true);
      const height = bounds.max.y - bounds.min.y;
      model.position.y = -bounds.min.y;
      model.traverse((obj) => {
        if (!obj.isMesh) return;
        obj.frustumCulled = false;
        obj.material.roughness = 0.65;
        obj.material.envMapIntensity = 0.7;
      });
      return {
        pivot,
        shadow,
        mixer,
        idle,
        walk,
        height,
        ratio: [0.68, 0.48, 0.54][i],
      };
    }),
  );
  scene.add(party);
  stage.dataset.loaded = "true";
  // Positions are fractions of the usable stage, so resizing during a
  // jump doesn't change the landing order. Only one pair crosses at once.
  const { randFloat, lerp, smoothstep, damp } = T.MathUtils;
  const choose = (list) => list[Math.floor(Math.random() * list.length)];
  const games = ["leapfrog", "swoop", "wave", "dance", "scatter", "chase"];
  const lineup = [-0.55, 0, 0.55];
  let from = lineup,
    to = lineup,
    elapsed = 0,
    duration = 0,
    game;
  let order, direction, flyer, partner;
  const yaw = [0.3, 0, -0.3];
  function nextGame(span) {
    from = to;
    to = [...from];
    elapsed = 0;
    order = [0, 1, 2].sort((a, b) => from[a] - from[b]);
    direction = choose([-1, 1]);
    if (direction < 0) order.reverse();
    const adjacent = (a, b) =>
      Math.abs(order.indexOf(a) - order.indexOf(b)) === 1;
    game = choose(
      games.filter((g) => g !== game && (g !== "leapfrog" || adjacent(0, 1))),
    );
    duration = randFloat(1.4, 2.25);
    if (game === "leapfrog" || game === "swoop") {
      flyer = game === "leapfrog" ? 1 : 2;
      partner =
        game === "leapfrog" ? 0 : choose([0, 1].filter((i) => adjacent(i, 2)));
      [to[flyer], to[partner]] = [from[partner], from[flyer]];
    } else if (game === "scatter" || game === "chase") {
      const gap = 0.51;
      const center = randFloat(-1 + gap, 1 - gap);
      const targets =
        game === "chase"
          ? [center - gap, center, center + gap]
          : [randFloat(-1, -0.78), randFloat(-0.18, 0.18), randFloat(0.78, 1)];
      order.forEach((i, k) => (to[i] = targets[direction === 1 ? k : 2 - k]));
    }
    const travel = Math.max(...to.map((x, i) => Math.abs(x - from[i])));
    duration = Math.max(duration, 0.65 + (travel * span) / 3.6);
  }
  const arc = (u) => 4 * u * (1 - u);
  return (rect, dt, calm) => {
    party.visible = rect.bottom > 0 && rect.top < innerHeight;
    if (!party.visible) return false;
    const size = Math.min(rect.height, rect.width * 0.225);
    const span = Math.min(5, rect.width / (2 * size) - 0.55);
    const floor = -rect.bottom + size * 0.12;
    if (!calm && elapsed >= duration) nextGame(span);
    if (!calm) elapsed += dt;
    const phase = calm ? 0 : Math.min(1, elapsed / duration);
    players.forEach(
      ({ pivot, shadow, mixer, idle, walk, height, ratio }, i) => {
        const rank = order?.indexOf(i) ?? i;
        // The leader starts first. Staggering in reverse would bunch the
        // runners together when the group changes direction.
        const lead = Math.sign(to[1] - from[1]) === direction ? 2 - rank : rank;
        const delay = game === "chase" ? lead * 0.035 : 0;
        const u = smoothstep(phase, 0.08 + delay, 0.88 + delay);
        const moving = calm ? 0 : (to[i] - from[i]) * span;
        const pace = Math.min(1, Math.abs(moving) * 2) * Math.sin(Math.PI * u);
        const offset = calm ? lineup[i] : lerp(from[i], to[i], u);
        const x = rect.left + rect.width / 2 + size * span * offset;
        const pulse = Math.sin(phase * Math.PI);
        let up =
          i === 2 ? 0.29 + 0.08 * Math.sin(phase * Math.PI * 4) * pulse : 0;
        let spin = 0,
          bank = 0,
          crouch = 0;
        if (!calm) {
          if (game === "wave") {
            // Each character answers the neighbour's double jump.
            const beat = T.MathUtils.clamp((phase - rank * 0.19) / 0.56, 0, 1);
            up +=
              (i === 2 ? 0.14 : 0.29) *
              arc((beat * 2) % 1) *
              (beat < 0.5 ? 1 : 0.6);
            bank = direction * 0.24 * Math.sin(beat * Math.PI * 2);
          } else if (game === "dance") {
            const beat = smoothstep(phase, rank * 0.12, 0.74 + rank * 0.12);
            spin = direction * 2 * Math.PI * beat;
            up += 0.17 * arc(beat);
            bank = 0.19 * Math.sin(beat * Math.PI * 4);
          } else if (game === "leapfrog" || game === "swoop") {
            if (i === flyer) {
              up += (i === 1 ? 0.68 : 0.37) * arc(u);
              spin = direction * 2 * Math.PI * u;
              bank = -0.32 * Math.sin(2 * Math.PI * u);
            } else if (i === partner) {
              crouch = 0.3 * arc(u);
              bank = -0.18 * arc(u);
            } else bank = direction * 0.22 * pulse;
          } else {
            if (i === 1) up += 0.26 * arc((u * 3) % 1);
            if (i === 2) bank = -0.35 * Math.sign(moving) * pace;
            if (i === 0) up += 0.05 * Math.abs(Math.sin(u * 4 * Math.PI));
          }
        }
        const look = Math.sign(moving) * pace + (1 - pace) * -offset * 0.62;
        yaw[i] = calm ? look : damp(yaw[i], look, 9, dt);
        pivot.position.set(x, floor + size * up, 0);
        const scale = (size * ratio) / height;
        pivot.scale.set(scale * (1 + crouch / 2), scale * (1 - crouch), scale);
        pivot.rotation.set(0.23, yaw[i] + spin, bank);
        walk.setEffectiveWeight(pace);
        idle.setEffectiveWeight(1 - pace);
        mixer.update(calm ? 0 : dt * (0.8 + pace * 0.65));
        shadow.position.set(x, floor, -size);
        shadow.scale.set(size * 0.26 * ratio, size * 0.33 * ratio, 1);
        shadow.material.opacity = 0.85 - up;
      },
    );
    return true;
  };
}
