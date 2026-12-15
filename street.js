import * as T from "three";
import { batch, tools, colors, road, water } from "./geometry.js";
import { sign } from "./landmarks.js";

// Moving details stay in world space so the same geometry appears in the water.
export function street(city, scene, land, random) {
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
    cyl(0, 0.548, 0, 0.154, j % 3 ? 0.183 : 0.235, j % 3 ? 0.41 : 0.59, fabric);
    oval(0, 0.889, 0, 0.144, 0.172, 0.143, skin);
    oval(0, 0.974, 0.022, 0.154, 0.11, 0.151, ink);
    if (j % 2) oval(0, 0.86, 0.113, 0.114, 0.197, 0.084, ink);
    const parts = [];
    for (const side of [-1, 1]) {
      for (const leg of [true, false]) {
        const limb = new T.Group();
        body.add(limb);
        limb.position.set((leg ? 0.082 : 0.178) * side, leg ? 0.381 : 0.698, 0);
        const t = tools(limb);
        t.cyl(
          0,
          -0.139,
          0,
          leg ? 0.069 : 0.055,
          leg ? 0.053 : 0.049,
          leg ? 0.331 : 0.25,
          leg ? ink : fabric,
        );
        t.oval(
          0,
          leg ? -0.322 : -0.27,
          leg ? -0.037 : 0,
          0.054,
          0.063,
          leg ? 0.109 : 0.059,
          leg ? ink : skin,
        );
        parts.push({ limb, phase: side * (leg ? 1 : -1) });
        batch(limb);
      }
    }
    batch(torso);
    body.add(torso);
    scene.add(body);
    body.scale.setScalar(0.86 + random() * 0.21);
    crowds.push({ body, parts });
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
    z = 12.15;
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
  return (t) => {
    if (boat) {
      boat.position.set(
        1.5 + Math.sin(t * 0.16) * 3.4,
        water + 0.05 * Math.sin(t * 1.43),
        18.24,
      );
      boat.rotation.set(Math.sin(t) * 0.035, 0.14, 0.024 * Math.sin(t * 1.74));
    }
    crowds.forEach(({ body, parts }, i) => {
      const dir = i % 2 ? 1 : -1,
        a = i * 2.37 + dir * t * 0.052;
      const [u, v] = road(a, i % 2 ? 11.92 : 12.51);
      body.position.set(u, 0.029 + 0.015 * Math.sin(t * 9 + i), v);
      body.rotation.y = a - (dir * Math.PI) / 2;
      for (const { limb, phase } of parts)
        limb.rotation.x = 0.41 * Math.sin(t * 4.5 + i) * phase;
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
