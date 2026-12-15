import * as T from "three";
import { batch, tools, colors } from "./geometry.js";

const { ink, ivory, red, wood, brass } = colors;
export function walker(scene) {
  const body = new T.Group(),
    coat = new T.Group(),
    feet = [],
    arms = [];
  scene.add(body);
  body.add(coat);
  const { box, oval, cyl, mesh } = tools(coat);
  const leather = 0x753d26,
    skin = 0xc78159,
    cloth = 0x263f55;
  oval(0, 0.54, 0, 0.236, 0.294, 0.153, cloth, 2);
  cyl(0, 0.435, 0, 0.185, 0.234, 0.205, cloth, 24).scale.z = 0.72;
  oval(0, 0.918, 0, 0.218, 0.239, 0.208, skin, 2);
  oval(0, 1.017, 0.041, 0.241, 0.216, 0.224, 0x231926, 2);
  for (let j = 0; j < 13; j++)
    oval(
      Math.sin(j) * 0.179,
      1.05 + 0.026 * Math.sin(j * 3),
      Math.cos(j) * 0.164,
      0.085,
      0.111,
      0.092,
      0x2c1d29,
    );
  for (const s of [-1, 1]) {
    oval(s * 0.083, 0.92, -0.192, 0.018, 0.033, 0.018, ink);
    oval(s * 0.209, 0.899, 0, 0.038, 0.057, 0.041, skin);
  }
  // Knitted cap, leather pack and brass buckles.
  oval(0, 1.142, 0.032, 0.258, 0.209, 0.253, 0xdd6228, 2);
  cyl(0, 1.095, 0.027, 0.27, 0.266, 0.096, 0xf18b37, 36);
  oval(0.054, 1.355, 0.053, 0.063, 0.063, 0.063, ivory);
  cyl(0, 0.747, 0, 0.215, 0.218, 0.107, red, 28);
  box(0, 0.544, 0.159, 0.351, 0.37, 0.164, leather, 0.053);
  box(0, 0.618, 0.233, 0.339, 0.146, 0.072, 0xa65f35, 0.035);
  for (const s of [-1, 1]) {
    box(s * 0.107, 0.537, 0.267, 0.042, 0.228, 0.021, wood, 0.008);
    box(s * 0.107, 0.534, 0.283, 0.048, 0.048, 0.012, brass, 0.008);
    const foot = new T.Group();
    body.add(foot);
    foot.position.set(s * 0.1, 0.38, 0);
    const leg = tools(foot);
    leg.cyl(0, -0.132, 0, 0.081, 0.068, 0.26, ink);
    leg.box(0, -0.301, -0.037, 0.156, 0.16, 0.245, leather, 0.054);
    leg.box(0, -0.359, -0.037, 0.16, 0.046, 0.245, ink, 0.021);
    batch(foot);
    feet.push(foot);
    const arm = new T.Group();
    body.add(arm);
    arm.position.set(s * 0.231, 0.678, 0);
    const hand = tools(arm);
    hand.oval(0, -0.132, 0, 0.082, 0.2, 0.089, cloth);
    hand.oval(0, -0.29, 0, 0.064, 0.078, 0.062, skin);
    if (s === 1) {
      hand.cyl(0, -0.46, 0, 0.074, 0.074, 0.16, 0xffd064, 12, true);
      for (const y of [-0.56, -0.36])
        hand.cyl(0, y, 0, 0.092, 0.092, 0.045, ink);
      for (const side of [-1, 1])
        hand.cyl(0.063 * side, -0.445, 0.052, 0.008, 0.008, 0.2, ink);
    }
    batch(arm);
    arms.push(arm);
  }
  batch(coat);
  const wind = { value: 0 };
  const scarf = new T.Group();
  coat.add(scarf);
  tools(scarf).mesh(
    new T.PlaneGeometry(0.48, 0.093, 16, 2),
    red,
    0.378,
    0.756,
    0.141,
  ).flex = (x) => -Math.max(0, x - 0.14) * 0.31;
  batch(scarf, wind);
  const torch = new T.PointLight(0xffa135, 1.1, 1.65);
  torch.position.set(0.32, 0.27, 0.06);
  body.add(torch);
  let gait = 0;
  return {
    body,
    animate(t, dt, speed) {
      wind.value = t;
      gait += dt * speed * 4.8;
      const swing = Math.min(1, speed * 0.52) * Math.sin(gait);
      feet.forEach((leg, i) => {
        leg.rotation.x = (i ? 1 : -1) * swing * 0.73;
        arms[i].rotation.x = (i ? -1 : 1) * swing * 0.53 + 0.095;
      });
      coat.position.y = 0.011 * Math.sin(t * 2.6) + 0.057 * Math.abs(swing);
      coat.rotation.z = 0.041 * swing;
    },
  };
}

export function cab(scene) {
  const body = new T.Group(),
    outside = new T.Group(),
    inside = new T.Group();
  scene.add(body);
  body.add(outside, inside);
  const yellow = 0xffb522,
    trim = 0x272229,
    window = 0x304353,
    seat = 0x75442d;
  const { box, oval, cyl } = tools(outside);
  box(0, 0.438, 0, 1.56, 0.578, 3.19, yellow, 0.199);
  box(0, 0.855, 0.133, 1.37, 0.76, 1.98, window, 0.235);
  box(0, 1.216, 0.13, 1.363, 0.167, 1.864, yellow, 0.083);
  for (const s of [-1, 1]) {
    for (const z of [-1.003, 1.064]) {
      cyl(0.722 * s, 0.322, z, 0.304, 0.304, 0.214, ink, 26).rotation.z =
        Math.PI / 2;
      cyl(0.84 * s, 0.322, z, 0.161, 0.161, 0.038, ivory, 24).rotation.z =
        Math.PI / 2;
    }
    box(0.685 * s, 0.952, 0.133, 0.039, 0.57, 0.089, yellow);
    box(0.825 * s, 0.852, -0.679, 0.197, 0.119, 0.203, yellow, 0.048);
    for (let i = 0; i < 24; i++)
      box(
        0.779 * s,
        0.518,
        -1.33 + i * 0.114,
        0.016,
        0.104,
        0.115,
        i % 2 ? ink : ivory,
      );
    oval(0.52 * s, 0.48, -1.57, 0.122, 0.121, 0.063, 0xffeca8, 2, true);
    box(0.54 * s, 0.485, 1.566, 0.214, 0.11, 0.073, 0xff361f, 0.025, true);
    box(0, 0.256, s * 1.57, 1.48, 0.11, 0.123, 0xc8b9a8, 0.052);
  }
  box(0, 0.51, -1.59, 0.594, 0.245, 0.034, ink, 0.017);
  for (let j = 0; j < 10; j++)
    box(-0.247 + j * 0.055, 0.51, -1.614, 0.022, 0.214, 0.012, ivory);
  box(0, 1.395, 0, 0.65, 0.219, 0.224, 0xffdd74, 0.042, true);
  batch(outside);
  function display(parent, x, y, z, w, h, text, bg, fg, size = 55) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext("2d"),
      tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    const panel = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: tex }),
    );
    panel.position.set(x, y, z);
    parent.add(panel);
    const print = (label) => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 512, 128);
      ctx.fillStyle = fg;
      ctx.font = "bold " + size + "px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, 256, 67, 480);
      tex.needsUpdate = true;
    };
    print(text);
    return print;
  }
  display(
    outside,
    0,
    1.394,
    0.114,
    0.56,
    0.17,
    "T A X I",
    "#ffd152",
    "#131928",
    86,
  );
  display(
    outside,
    0,
    1.394,
    -0.114,
    0.56,
    0.17,
    "T A X I",
    "#ffd152",
    "#131928",
    86,
  );
  outside.children.at(-1).rotation.y = Math.PI;
  const shell = tools(inside);
  shell.box(0, 0.558, -1.08, 1.71, 0.346, 0.695, trim, 0.083);
  shell.box(0, 0.668, -1.04, 1.67, 0.116, 0.65, 0x513632, 0.05);
  shell.box(0, 0.56, -0.721, 1.69, 0.152, 0.063, seat, 0.023);
  shell.box(0, 0.622, -0.681, 1.59, 0.011, 0.012, brass);
  shell.box(0, 0.562, -1.567, 1.55, 0.214, 0.89, yellow, 0.087);
  shell.box(0, 1.457, 0, 1.85, 0.18, 2.35, trim, 0.07);
  shell.box(0, 1.356, -0.844, 1.79, 0.102, 0.241, yellow, 0.042);
  for (const s of [-1, 1]) {
    shell.pole(
      [s * 0.794, 0.63, -1.137],
      [s * 0.746, 1.39, -0.841],
      0.063,
      trim,
      18,
    );
    shell.box(s * 0.828, 0.34, 0, 0.103, 0.694, 2.28, trim);
    shell.box(s * 0.809, 0.71, 0, 0.1, 0.066, 2.28, yellow);
    shell.box(s * 0.924, 0.862, -0.8, 0.238, 0.141, 0.102, yellow, 0.04);
    shell.box(s * 0.924, 0.862, -0.742, 0.203, 0.119, 0.03, window, 0.014);
    shell.box(s * 0.379, 0.545, -0.677, 0.245, 0.073, 0.051, ink, 0.015);
    for (let j = 0; j < 3; j++)
      shell.box(
        s * 0.379,
        0.519 + j * 0.024,
        -0.645,
        0.219,
        0.007,
        0.014,
        brass,
      );
  }
  shell.pole([0, 1.42, -0.893], [0, 1.273, -0.864], 0.017, trim);
  shell.box(0, 1.254, -0.839, 0.354, 0.117, 0.048, ink, 0.019);
  shell.box(0, 1.254, -0.811, 0.325, 0.092, 0.01, window, 0.005);
  shell.box(0.015, 0.798, -0.932, 0.453, 0.171, 0.192, ink, 0.032);
  shell.mesh(
    new T.TorusGeometry(0.196, 0.021, 10, 40),
    ink,
    0.4,
    0.706,
    -0.546,
  ).rotation.x = -0.3;
  shell.oval(0.4, 0.706, -0.545, 0.088, 0.085, 0.036, trim);
  for (let j = 0; j < 3; j++)
    shell.pole(
      [0.4, 0.706, -0.545],
      [
        0.4 + 0.19 * Math.sin(j * 2.094),
        0.706 - 0.18 * Math.cos(j * 2.094),
        -0.546 + 0.052 * Math.cos(j * 2.094),
      ],
      0.017,
      brass,
    );
  for (const s of [-1, 1]) {
    shell.pole(
      [0.38, 0.55, -0.2],
      [0.4 + s * 0.167, 0.72, -0.545],
      0.061,
      0x214055,
    );
    shell.oval(0.4 + s * 0.167, 0.72, -0.531, 0.057, 0.072, 0.05, 0xcd8953);
  }
  batch(inside);
  const setRoute = display(
    inside,
    0.015,
    0.806,
    -0.831,
    0.406,
    0.101,
    "CITY LIGHTS",
    "#191614",
    "#ffbd55",
  );
  const charm = new T.Group();
  inside.add(charm);
  charm.position.set(0.087, 1.22, -0.81);
  const pendant = tools(charm);
  pendant.cyl(0, -0.057, 0, 0.002, 0.002, 0.114, brass);
  pendant.oval(0, -0.129, 0, 0.025, 0.028, 0.013, brass);
  batch(charm);
  return { body, outside, inside, setRoute, charm };
}
