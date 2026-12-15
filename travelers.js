import * as T from "three";
import { batch, tools, colors } from "./geometry.js";

const { ink, ivory, red, wood, brass } = colors;
export function walker(scene) {
  const body = new T.Group(),
    spine = new T.Group(),
    arms = [],
    knees = [],
    feet = [];
  scene.add(body);
  body.add(spine);
  const skin = 0xb7744f,
    hair = 0x201923,
    denim = 0x1a273b;
  const torso = tools(spine);
  torso.cyl(0, 1.39, 0, 0.087, 0.09, 0.16, skin);
  torso.oval(0, 1.541, -0.018, 0.132, 0.175, 0.139, skin, 3);
  torso.oval(0, 1.607, 0.016, 0.147, 0.142, 0.159, hair, 3);
  torso.oval(0, 1.542, 0.08, 0.132, 0.12, 0.084, hair, 3);
  for (let i = 0; i < 19; i++) {
    const a = i * 2.399;
    torso.oval(
      0.108 * Math.cos(a),
      1.672 + 0.029 * Math.sin(i * 3),
      0.107 * Math.sin(a),
      0.058,
      0.073,
      0.056,
      i % 2 ? hair : 0x291f27,
    );
  }
  // Anchor carried objects by their top edge between the palm and fingers.
  const grip = new T.Group();
  grip.position.set(0.106, -0.533, -0.053);
  grip.rotation.y = -0.43;
  for (const s of [-1, 1]) {
    torso.oval(0.052 * s, 1.545, -0.15, 0.012, 0.012, 0.008, ink);
    torso.oval(0.13 * s, 1.52, 0, 0.021, 0.032, 0.023, skin);

    const leg = new T.Group();
    body.add(leg);
    feet.push(leg);
    leg.position.set(0.096 * s, 0.818, 0);
    const pants = tools(leg);
    pants.cyl(0, -0.21, 0, 0.097, 0.079, 0.47, denim, 16);
    batch(leg);
    const knee = new T.Group();
    knee.position.y = -0.416;
    leg.add(knee);
    knees.push(knee);
    const lower = tools(knee);
    lower.oval(0, 0, 0, 0.08, 0.08, 0.08, denim);
    lower.cyl(0, -0.17, 0, 0.079, 0.066, 0.347, denim, 16);
    lower.box(0, -0.327, -0.048, 0.147, 0.124, 0.264, 0x442e29, 0.052);
    lower.box(0, -0.379, -0.047, 0.152, 0.041, 0.277, 0xd2bfa0, 0.018);
    for (let j = 0; j < 3; j++)
      lower.box(0, -0.271, -0.066 - j * 0.026, 0.087, 0.007, 0.009, ivory);
    batch(knee);
    const arm = new T.Group();
    body.add(arm);
    arms.push(arm);
    arm.position.set(s * 0.21, 1.292, 0);
    const hand = tools(arm);
    if (s === 1) {
      hand.pole([0.025, -0.252, 0], [0.099, -0.49, -0.048], 0.049, skin, 16);
      hand.oval(0.1, -0.504, -0.052, 0.047, 0.053, 0.061, skin, 2);
      hand.cyl(0.079, -0.423, -0.034, 0.053, 0.052, 0.034, ink, 16).rotation.z =
        0.306;
      hand.oval(0.067, -0.545, -0.082, 0.019, 0.046, 0.022, skin, 2);
      for (let finger = 0; finger < 4; finger++) {
        const z = (finger - 1.5) * 0.023;
        hand.oval(
          0.133 - z * 0.34,
          -0.542,
          -0.043 + z,
          0.014,
          0.039 - 0.004 * Math.abs(finger - 1),
          0.014,
          skin,
          2,
        );
      }
    } else {
      hand.cyl(
        -0.025,
        -0.371,
        -0.024,
        0.058,
        0.045,
        0.237,
        skin,
        16,
      ).rotation.x = 0.18;
      hand.oval(-0.026, -0.51, -0.052, 0.053, 0.076, 0.057, skin, 2);
      hand.cyl(-0.025, -0.431, -0.035, 0.05, 0.051, 0.036, ink, 16);
    }
    batch(arm);
    if (s === 1) arm.add(grip);
  }
  // Bridge the moving hip pivots to the waist throughout the stride.
  torso.oval(0, 0.806, 0, 0.197, 0.137, 0.135, denim, 3);
  batch(spine);
  const outfits = [0x1c3548, 0xf2e9cd, 0x964930, 0x35535b].map((fabric, i) => {
    const clothing = new T.Group();
    spine.add(clothing);
    const tailor = tools(clothing);
    tailor.cyl(0, 1.096, 0, 0.234, 0.194, 0.471, fabric, 24).scale.z = 0.64;
    tailor.oval(0, 1.301, 0, 0.249, 0.084, 0.151, fabric, 2);
    tailor.cyl(0, 1.367, 0, 0.104, 0.136, 0.066, fabric, 24);
    tailor.cyl(0, 0.883, 0, 0.2, 0.192, 0.044, ink, 24).scale.z = 0.68;
    const pack = [0x573726, 0x173f72, 0x324332, 0x242733][i];
    for (const s of [-1, 1]) {
      tailor.pole(
        [s * 0.145, 1.35, 0.057],
        [s * 0.13, 1.166, 0.182],
        0.029,
        pack,
      );
      tailor.pole(
        [s * 0.145, 1.35, 0.057],
        [s * 0.122, 1.31, -0.122],
        0.024,
        pack,
      );
    }
    tailor.box(0, 1.106, 0.195, 0.331, 0.414, 0.149, pack, 0.053);
    tailor.box(0, 1.038, 0.276, 0.292, 0.154, 0.047, pack, 0.024);
    tailor.box(0, 1.102, 0.302, 0.258, 0.009, 0.005, brass);
    tailor.box(0.082, 1.076, 0.309, 0.013, 0.045, 0.005, brass);
    if (i === 1) tailor.box(0, 1.213, 0.274, 0.133, 0.056, 0.013, ivory);
    batch(clothing);
    const sleeves = arms.map((arm, k) => {
      const sleeve = new T.Group();
      arm.add(sleeve);
      const cut = tools(sleeve),
        side = k * 2 - 1;
      cut.oval(0, -0.016, 0, 0.076, 0.092, 0.083, fabric, 2);
      cut.cyl(
        0.012 * side,
        -0.147,
        0,
        0.08,
        0.063,
        0.287,
        fabric,
        18,
      ).rotation.z = side * 0.079;
      cut.cyl(0.025 * side, -0.277, 0, 0.068, 0.068, 0.047, fabric, 18);
      batch(sleeve);
      return sleeve;
    });
    const object = new T.Group();
    grip.add(object);
    object.position.y = -[0.281, 0.311, 0.261, 0.319][i] / 2;
    const { box, cyl } = tools(object);
    if (i === 0) {
      box(0, 0, 0, 0.035, 0.281, 0.392, 0x222832, 0.016);
      box(0.021, 0, 0, 0.009, 0.249, 0.354, 0x071626, 0, true);
      for (let k = 0; k < 14; k++) {
        const z = 0.148 - k * 0.023,
          h = 0.032 + 0.054 * Math.abs(Math.sin(k * 0.87));
        box(
          0.029,
          0.027 * Math.cos(k) + k * 0.007 - 0.052,
          z,
          0.006,
          h,
          0.014,
          k % 3 ? 0x53e2c0 : 0xff7e65,
          0,
          true,
        );
        box(
          0.029,
          -0.094,
          z,
          0.005,
          0.016 + 0.012 * Math.sin(k),
          0.014,
          0x82aaba,
          0,
          true,
        );
      }
    } else if (i === 1) {
      box(0, 0, 0, 0.042, 0.311, 0.243, 0xb43025, 0.009);
      box(0, 0, 0.01, 0.036, 0.303, 0.226, ivory);
      box(0.023, 0.068, 0, 0.006, 0.073, 0.156, ivory);
      for (let j = -1; j <= 1; j++)
        box(0.027, 0.068 + j * 0.014, 0, 0.003, 0.005, 0.109, ink);
      cyl(0.031, 0, 0.091, 0.009, 0.009, 0.343, 0xf9b631);
    } else if (i === 2) {
      box(0, 0, 0, 0.019, 0.261, 0.332, 0x146754, 0.009);
      for (let k = 0; k < 12; k++)
        for (const s of [-1, 1])
          box(0.015, 0.108 * s, -0.127 + k * 0.023, 0.019, 0.018, 0.011, brass);
      for (let k = 0; k < 5; k++)
        box(0.012, -0.063 + 0.028 * k, 0, 0.006, 0.004, 0.29, 0x67ad80);
      box(0.024, 0.013, 0.026, 0.024, 0.084, 0.126, ink);
      box(0.032, -0.031, -0.138, 0.052, 0.071, 0.054, 0xd8d4c6);
      for (let k = 0; k < 3; k++)
        box(
          0.021,
          0.047 - 0.022 * k,
          0.123,
          0.015,
          0.012,
          0.012,
          glassColors[k],
          0,
          true,
        );
    } else {
      box(0, 0, 0, 0.036, 0.319, 0.451, 0x8397ab, 0.017);
      box(0.018, 0.004, 0, 0.01, 0.306, 0.441, 0xbdcbd9, 0.005);
      for (const side of [-1, 1])
        box(0.026, 0, 0.025 * side, 0.008, 0.055, 0.013, ink).rotation.x =
          side * 0.6;
    }
    batch(object);
    return [clothing, ...sleeves, object];
  });
  let gait = 0,
    pace = 0;
  return {
    body,
    setCity(city) {
      body.scale.setScalar([1, 0.77, 0.96, 1][city]);
      outfits.forEach((items, i) =>
        items.forEach((item) => (item.visible = i === city)),
      );
    },
    animate(t, dt, speed) {
      pace = T.MathUtils.lerp(
        pace,
        Math.min(1, speed * 0.46),
        1 - Math.exp(-dt * 14),
      );
      gait += dt * speed * 3.76;
      const swing = pace * Math.sin(gait);
      feet.forEach((leg, i) => {
        leg.rotation.x = (i ? 1 : -1) * swing * 0.54;
        const recovery = Math.max(0, (i ? 1 : -1) * Math.cos(gait));
        knees[i].rotation.x = -pace * recovery * (speed > 3 ? 0.98 : 0.62);
        leg.position.y = 0.818 - 0.048 * swing * swing;
        arms[i].rotation.x = (i ? -0.18 : 0.42) * swing + 0.066;
      });
      spine.position.y = 0.005 * Math.sin(t * 2.6) + 0.018 * Math.abs(swing);
      spine.rotation.y = swing * 0.086;
    },
  };
}
const glassColors = [0xffb331, 0x6deaab, 0xe55141];
// Roof, windows and body are lofted from transverse sections of a sedan.
// Keep the wheels and trim separate from paint for specular highlights.
export function sedan(group, paint, taxi = false) {
  const shell = new T.Group();
  group.add(shell);
  const { box, cyl, oval, pole } = tools(shell);
  const chrome = 0xb4b8bd,
    rubber = 0x10121a;
  function loft(stations, color, shine, metal) {
    const pos = [],
      faces = [];
    stations.forEach(([z, w, base, h], j) => {
      const ring = [
        [-w * 0.84, base],
        [-w, base + 0.064],
        [-w, h - 0.097],
        [-w * 0.93, h - 0.024],
        [-w * 0.67, h - 0.004],
        [0, h + 0.012],
        [w * 0.67, h - 0.004],
        [w * 0.93, h - 0.024],
        [w, h - 0.097],
        [w, base + 0.064],
        [w * 0.84, base],
        [0, base],
      ];
      ring.forEach(([x, y], k) => {
        pos.push(x, y, z);
        if (j) {
          const a = j * 12 + k,
            b = j * 12 + ((k + 1) % 12);
          faces.push(a - 12, b - 12, b, a - 12, b, a);
        }
      });
    });
    const last = (stations.length - 1) * 12;
    for (let k = 1; k < 11; k++)
      faces.push(0, k, k + 1, last, last + k + 1, last + k);
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setIndex(faces);
    geo.computeVertexNormals();
    const material = new T.MeshStandardMaterial({
      color,
      metalness: metal,
      roughness: shine,
      side: T.DoubleSide,
    });
    // Grazing reflections emphasize the sloping glass and body contours.
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
 float fresnel = pow(1.0-abs(dot(normalize(vViewPosition),normal)),3.);
 vec3 skyDir=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 float band = smoothstep(.02,.09,skyDir.y)*(1.-smoothstep(.09,.30,skyDir.y));
 outgoingLight+=vec3(.29,.38,.52)*(.042+fresnel*.72+band*.23)*metalness;
 #include <opaque_fragment>`,
      );
    };
    const m = new T.Mesh(geo, material);
    m.castShadow = m.receiveShadow = true;
    group.add(m);
  }
  loft(
    [
      [-1.774, 0.622, 0.194, 0.511],
      [-1.673, 0.731, 0.164, 0.61],
      [-1.31, 0.777, 0.155, 0.677],
      [-0.77, 0.774, 0.148, 0.708],
      [0.38, 0.78, 0.154, 0.716],
      [1.34, 0.781, 0.162, 0.701],
      [1.678, 0.743, 0.181, 0.649],
      [1.749, 0.671, 0.199, 0.562],
    ],
    paint,
    0.29,
    0.22,
  );
  loft(
    [
      [-1.04, 0.679, 0.556, 0.681],
      [-0.521, 0.622, 0.62, 1.123],
      [-0.314, 0.61, 0.66, 1.185],
      [0.591, 0.614, 0.64, 1.181],
      [0.782, 0.634, 0.64, 1.113],
      [1.326, 0.698, 0.551, 0.685],
    ],
    0x203544,
    0.14,
    0.31,
  );
  loft(
    [
      [-0.556, 0.552, 1.053, 1.179],
      [-0.329, 0.595, 1.098, 1.223],
      [0.581, 0.601, 1.088, 1.213],
      [0.842, 0.556, 1.011, 1.138],
    ],
    paint,
    0.3,
    0.16,
  );
  for (const s of [-1, 1]) {
    for (const z of [-1.129, 1.127]) {
      const wheel = (x, r, h, c) =>
        (cyl(x * s, 0.28, z, r, r, h, c, 36).rotation.z = Math.PI / 2);
      wheel(0.731, 0.283, 0.171, rubber);
      wheel(0.822, 0.19, 0.013, chrome);
      wheel(0.831, 0.151, 0.01, 0x313840);
      wheel(0.842, 0.067, 0.02, chrome);
      for (let k = 0; k < 8; k++)
        box(
          0.84 * s,
          0.28 + Math.sin(k * 0.7854) * 0.102,
          z + Math.cos(k * 0.7854) * 0.102,
          0.012,
          0.03,
          0.156,
          chrome,
        ).rotation.x = -k * 0.7854;
    }
    for (const [z, top] of [
      [-1.026, -0.506],
      [0.094, 0.076],
      [1.297, 0.746],
    ])
      pole(
        [s * 0.68, 0.665, z],
        [s * 0.588, 1.146, top],
        0.044,
        z === 0.094 ? rubber : paint,
        10,
      );
    box(s * 0.717, 0.691, 0.084, 0.038, 0.031, 2.317, chrome);
    box(s * 0.779, 0.309, 0, 0.012, 0.027, 1.696, chrome);
    box(s * 0.785, 0.494, 0.072, 0.01, 0.367, 0.012, rubber);
    for (const z of [-0.076, 0.817])
      box(s * 0.771, 0.619, z, 0.028, 0.032, 0.195, chrome, 0.012);
    pole([s * 0.673, 0.69, -0.788], [s * 0.827, 0.771, -0.802], 0.03, rubber);
    oval(s * 0.819, 0.781, -0.795, 0.104, 0.056, 0.084, paint, 2);
    oval(s * 0.821, 0.781, -0.731, 0.088, 0.042, 0.024, chrome, 2);
    oval(s * 0.474, 0.492, -1.747, 0.185, 0.069, 0.052, 0xffebc4, 2, true);
    box(0.492 * s, 0.493, 1.741, 0.29, 0.099, 0.034, 0xd62424, 0.016, true);
    box(0.571 * s, 0.284, -1.771, 0.165, 0.051, 0.018, chrome);
    if (taxi) box(s * 0.785, 0.442, 0, 0.013, 0.045, 1.68, 0xe5ad38);
  }
  box(0, 0.43, -1.771, 0.656, 0.178, 0.044, rubber, 0.021);
  for (let j = 0; j < 4; j++)
    box(0, 0.379 + j * 0.039, -1.799, 0.637, 0.009, 0.016, chrome);
  for (const z of [-1.8, 1.762])
    box(0, 0.267, z, 0.411, 0.097, 0.025, taxi ? 0xffbd2b : ivory, 0.012);
  if (taxi) box(0, 1.319, 0, 0.491, 0.173, 0.207, 0xffcd53, 0.031, true);
  batch(shell);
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
  sedan(outside, 0x283748, true);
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
    1.319,
    0.114,
    0.455,
    0.137,
    "T A X I",
    "#ffd152",
    "#131928",
    86,
  );
  display(
    outside,
    0,
    1.319,
    -0.114,
    0.455,
    0.137,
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
