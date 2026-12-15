import * as T from "three";
import { batch, tools, colors, road, water } from "./geometry.js";
import { sign } from "./landmarks.js";

// Moving details stay in world space so the same geometry appears in the water.
export function street(city, scene, land, random, bounds) {
  const { ink, wood, red, ivory, brass } = colors;
  const { box, cyl, pole, oval, mesh } = tools(land);
  const crowds = [],
    birds = [];
  for (let j = 0; j < 7; j++) {
    const body = new T.Group(),
      torso = new T.Group();
    const { oval, cyl } = tools(torso);
    const fabric = [
      0xc56b36, 0xad3348, 0x367b86, 0xf1ac45, 0x268877, 0xd7533d, 0x434c8c,
    ][j];
    const skin = j % 2 ? 0xb97246 : 0x8d4d2e;
    const pants = [0x233046, 0x47342e, 0x293842][j % 3];
    cyl(0, 1.05, 0, 0.2, 0.165, 0.48, fabric, 16).scale.z = 0.66;
    oval(0, 1.257, 0, 0.21, 0.084, 0.133, fabric, 2);
    oval(0, 0.815, 0, 0.169, 0.092, 0.11, pants);
    if (j % 3 === 0)
      cyl(0, 0.78, 0, 0.17, 0.213, 0.26, fabric, 16).scale.z = 0.72;
    cyl(0, 1.34, 0, 0.069, 0.075, 0.138, skin);
    cyl(0, 1.31, 0, 0.093, 0.112, 0.042, fabric);
    oval(0, 1.49, -0.016, 0.118, 0.161, 0.124, skin, 2);
    oval(0, 1.58, 0, 0.132, 0.099, 0.141, ink, 2);
    oval(0, 1.49, 0.064, 0.122, 0.135, 0.08, ink);
    if (j % 2) oval(0, 1.363, 0.119, 0.113, 0.185, 0.057, ink);
    const parts = [];
    for (const side of [-1, 1]) {
      oval(0.111 * side, 1.48, 0, 0.019, 0.032, 0.022, skin);
      oval(0.045 * side, 1.494, -0.132, 0.009, 0.012, 0.007, ink);
      const arm = new T.Group(),
        thigh = new T.Group(),
        knee = new T.Group();
      arm.position.set(0.205 * side, 1.247, 0);
      thigh.position.set(0.088 * side, 0.81, 0);
      knee.position.y = -0.4;
      const sleeve = tools(arm),
        upper = tools(thigh),
        lower = tools(knee);
      sleeve.oval(0, -0.025, 0, 0.064, 0.078, 0.078, fabric);
      sleeve.cyl(0, -0.156, 0, 0.065, 0.052, 0.3, fabric);
      sleeve.cyl(
        0,
        -0.414,
        -0.026,
        0.049,
        0.032,
        0.25,
        j % 2 ? fabric : skin,
      ).rotation.x = 0.2;
      sleeve.oval(0, -0.578, -0.057, 0.039, 0.069, 0.047, skin);
      upper.cyl(0, -0.19, 0, 0.085, 0.063, 0.42, pants);
      lower.oval(0, 0, 0, 0.064, 0.064, 0.063, pants);
      lower.cyl(0, -0.163, 0, 0.065, 0.047, 0.33, pants);
      lower.oval(0, -0.355, -0.036, 0.059, 0.054, 0.115, ink);
      lower.oval(0, -0.389, -0.036, 0.061, 0.02, 0.116, j % 2 ? wood : ivory);
      for (const part of [arm, thigh, knee]) batch(part);
      thigh.add(knee);
      body.add(arm, thigh);
      parts.push({ arm, thigh, knee, side });
    }
    batch(torso);
    body.add(torso);
    scene.add(body);
    body.scale.setScalar(0.88 + random() * 0.1);
    crowds.push({ body, parts, a: j * 0.89 + 0.18 });
    bounds.dynamic.push({ obj: body, radius: 0.237 });
  }
  for (let i = 0; i < 7; i++) {
    const bird = new T.Group(),
      wings = [];
    for (const side of [-1, 1]) {
      const wing = new T.Group();
      wing.add(
        tools(wing).oval(0, 0, side * 0.185, 0.092, 0.022, 0.197, ink, 0),
      );
      bird.add(wing);
      wings.push(wing);
    }
    scene.add(bird);
    birds.push({ bird, wings });
  }
  let boat;
  if (city === 1) {
    boat = new T.Group();
    scene.add(boat);
    const b = tools(boat);
    b.cyl(0, 0.195, 0, 1, 0.69, 0.426, wood, 24).scale.set(2.29, 1, 0.68);
    b.cyl(0, 0.418, 0, 1, 0.99, 0.064, 0xcc5239, 24).scale.set(2.34, 1, 0.71);
    b.cyl(0, 0.45, 0, 1, 1, 0.036, 0x57362d, 24).scale.set(2.09, 1, 0.58);
    for (let j = -2; j <= 2; j++)
      b.box(j * 0.716, 0.491, 0, 0.223, 0.064, 1.04, brass);
    for (const x of [-0.93, 0.93])
      for (const z of [-0.48, 0.48])
        b.cyl(x, 1.06, z, 0.025, 0.027, 1.17, wood);
    for (let j = -3; j <= 3; j++)
      b.box(j * 0.354, 1.69, 0, 0.362, 0.087, 1.41, j % 2 ? 0xf58025 : ivory);
    batch(boat);
  }
  // Tea pushcart or flower seller on the forecourt.
  const x = city === 2 ? 6.15 : 5.19,
    z = 13.16;
  box(x, 0.694, z, 1.81, 0.59, 0.86, city === 3 ? 0x24554b : 0xb44229, 0.047);
  box(x, 1, z, 1.96, 0.081, 0.99, wood);
  for (const side of [-1, 1]) {
    for (const d of [-1, 1]) {
      mesh(
        new T.TorusGeometry(0.278, 0.036, 6, 19),
        ink,
        x + side * 0.64,
        0.301,
        z + d * 0.446,
      );
      for (let j = 0; j < 4; j++)
        box(
          x + side * 0.64,
          0.301,
          z + d * 0.447,
          0.55,
          0.02,
          0.023,
          brass,
        ).rotation.z = j * 0.786;
      pole(
        [x + side * 0.833, 1, z + d * 0.355],
        [x + side * 0.833, 1.96, z + d * 0.355],
        0.027,
        wood,
      );
    }
  }
  for (let j = -5; j <= 5; j++) {
    const shade =
      j % 2 ? ivory : [0xc45628, 0xe08e28, 0xcb3658, 0x147960][city];
    box(x + j * 0.183, 1.939, z, 0.185, 0.071, 1.19, shade).rotation.x = 0.217;
    box(x + j * 0.183, 1.73, z + 0.577, 0.186, 0.23, 0.05, shade);
  }
  sign(
    scene,
    x,
    0.695,
    z + 0.443,
    1.07,
    0.335,
    ["CHAI", "LITTI", "FLOWERS", "COFFEE"][city],
    "#3f221e",
    "#ffcf78",
    91,
  );
  for (let j = 0; j < 7; j++) {
    if (city === 2)
      oval(
        x - 0.69 + j * 0.221,
        1.163,
        z,
        0.147,
        0.16,
        0.164,
        j % 2 ? 0xea345c : 0xffb839,
      );
    else
      cyl(
        x - 0.7 + j * 0.229,
        1.177,
        z,
        0.081,
        0.06,
        0.237,
        j % 2 ? 0xb75528 : ivory,
      );
  }
  if (city === 2) {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 22; i++) {
        const k = i / 22,
          u = (2.12 + k * 11.3) * s,
          v = 3.18 + 0.9 * k - 0.81 * Math.sin(k * Math.PI),
          w = 12.8 - k * 6.7;
        pole(
          [u, v, w],
          [u + s * 0.536, v + 0.047 - 0.12 * Math.cos(k * Math.PI), w - 0.31],
          0.014,
          wood,
        );
        const flag = cyl(
          u,
          v - 0.195,
          w,
          0.169,
          0.008,
          0.38,
          [0xff6058, 0xffb13f, 0xdc2964, 0xe8ad74][i % 4],
          4,
        );
        flag.flex = (_, y) => Math.min(0, y - v) * 0.47;
      }
    }
  }
  return (t, dt, player) => {
    if (boat) {
      boat.position.set(
        1.5 + Math.sin(t * 0.16) * 3.4,
        water + 0.05 * Math.sin(t * 1.43),
        18.24,
      );
      boat.rotation.set(Math.sin(t) * 0.035, 0.14, 0.024 * Math.sin(t * 1.74));
    }
    crowds.forEach((person, i) => {
      const { body, parts } = person,
        dir = -1,
        next = person.a - 0.052 * dt;
      const [x, z] = road(next, 12.115);
      const moving =
        (!player || Math.hypot(player.x - x, player.z - z) > 0.76) &&
        crowds.every(
          (other) =>
            other === person ||
            Math.hypot(other.body.position.x - x, other.body.position.z - z) >
              0.63,
        );
      if (moving) person.a = next;
      const a = person.a,
        [u, v] = road(a, 12.115);
      person.stride = (person.stride ?? i) + (moving ? dt * 4.65 : 0);
      person.pace = T.MathUtils.damp(person.pace ?? 0, Number(moving), 12, dt);
      const { stride, pace } = person;
      body.position.set(u, 0.022 + 0.014 * pace * Math.cos(2 * stride), v);
      body.rotation.y = a - (dir * Math.PI) / 2;
      for (const { arm, thigh, knee, side } of parts) {
        const swing = pace * side * Math.sin(stride);
        arm.rotation.x = -0.24 * swing;
        thigh.rotation.x = 0.316 * swing;
        knee.rotation.x = -0.41 * pace * Math.max(0, side * Math.cos(stride));
      }
    });
    birds.forEach(({ bird, wings }, j) => {
      const a = t * 0.077 + j * 0.045;
      bird.position.set(
        Math.sin(a) * 20 - 10,
        10.37 + 0.48 * Math.sin(j * 3) + Math.sin(a * 4 + j * 0.36),
        -12 + 9 * Math.cos(a) + j * 0.47,
      );
      bird.rotation.y = a;
      wings[0].rotation.x = Math.sin(t * 5.4 + j) * 0.53;
      wings[1].rotation.x = -wings[0].rotation.x;
    });
  };
}
