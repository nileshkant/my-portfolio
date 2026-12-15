import { avenue, projectHouse } from "./projects.js";
import { sedan } from "./travelers.js";
import { street } from "./street.js";
import * as T from "three";
import { tools, batch, colors, road, spots, water } from "./geometry.js";
import { landmark, sign } from "./landmarks.js";

export function district(index, scene, random, bounds, assemble = batch) {
  const land = new T.Group();
  land.templates = new Map();
  scene.add(land);
  const { box, cyl, oval, pole, mesh } = tools(land),
    { ink, brass, red, ivory, wood, glass } = colors;
  const time = { value: 0 },
    pi = Math.PI,
    tau = pi * 2,
    pick = (a) => a[Math.floor(random() * a.length)];
  const bulbs = [],
    lamps = [],
    vehicles = [];
  const halo = document.createElement("canvas");
  halo.width = halo.height = 96;
  const ctx = halo.getContext("2d"),
    gradient = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
  for (const [a, b] of [
    [0, 1],
    [0.1, 0.77],
    [0.27, 0.38],
    [0.54, 0.092],
    [1, 0],
  ])
    gradient.addColorStop(a, "rgba(255,255,255," + b + ")");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 96, 96);
  const tex = new T.CanvasTexture(halo);
  function bloom(x, y, z, size, opacity = 0.75, color = 0xff9a37) {
    const sprite = new T.Sprite(
      new T.SpriteMaterial({
        map: tex,
        color,
        blending: T.AdditiveBlending,
        depthWrite: false,
        opacity,
        transparent: true,
      }),
    );
    sprite.position.set(x, y, z);
    sprite.scale.setScalar(size);
    scene.add(sprite);
    bulbs.push([sprite, opacity]);
    return sprite;
  }
  function flag(x, y, z, w, base = 0) {
    if (base === 0) bounds.circle(x, z, 0.058);
    pole([x, base, z], [x, y + 0.11, z], 0.032, brass);
    oval(x, y + 0.14, z, 0.076, 0.076, 0.076, brass);
    const h = w * 0.202;
    for (let i = 0; i < 3; i++) {
      const cloth = mesh(
        new T.PlaneGeometry(w, h, 22, 2),
        [0xff711c, 0xfff9ec, 0x128441][i],
        x + w * 0.5,
        y - (i + 0.5) * h,
        z,
      );
      cloth.flex = [1, x];
    }
    for (let j = 0; j < 24; j++) {
      const a = (j * Math.PI) / 12;
      const spoke = pole(
        [x + w * 0.5, y - 1.5 * h, z + 0.009],
        [
          x + w * 0.5 + h * 0.39 * Math.cos(a),
          y - 1.5 * h + h * 0.39 * Math.sin(a),
          z + 0.009,
        ],
        0.004,
        0x092866,
        4,
      );
      spoke.flex = [1, x];
    }
    for (let j = 0; j < 2; j++)
      mesh(
        new T.TorusGeometry(h * 0.408, 0.024, 5, 21),
        0x092866,
        x + w * 0.5,
        y - 1.5 * h,
        z + (j ? 0.008 : -0.008),
      ).flex = [1, x];
  }
  const plaza = [0xd9bc92, 0xe4aa70, 0xf2a46c, 0xb4c9b1][index];
  box(0, -0.61, -15, 126, 1.17, 60, plaza);
  cyl(0, 0.001, 0, 11.87, 11.87, 0.054, 0x343540, 144);
  cyl(0, 0.035, 0, 8.39, 8.39, 0.071, plaza, 144);
  cyl(0, 0.08, 0, 7.64, 7.64, 0.087, index === 2 ? 0xe2a975 : 0x71bb55, 112);
  for (const r of [8.39, 11.87]) {
    mesh(
      new T.TorusGeometry(r, 0.064, 6, 160),
      0xedc890,
      0,
      0.07,
      0,
    ).rotation.x = pi / 2;
  }
  for (let i = 0; i < 90; i++) {
    const a = (i * tau) / 90,
      [x, z] = road(a);
    box(x, 0.036, z, 0.38, 0.012, 0.043, 0xffdc9b).rotation.y = a;
  }
  for (let i = 0; i < 11; i++)
    box(0, 0.139, 6.48 - i * 0.45, 3.62, 0.04, 0.432, 0xe6b78e);
  for (let i = 0; i < 37; i++)
    box(-15 + i * 0.84, -0.003, 13.16, 0.82, 0.038, 3.43, plaza);
  for (let j = 0; j < 5; j++)
    box(
      0,
      -0.088 - j * 0.135,
      15 + j * 0.281,
      124,
      0.176,
      0.34,
      index === 1 ? 0xb96142 : 0xc39767,
    );
  const landmarkStart = land.children.length;
  landmark(index, land, scene, bloom, flag);
  const monument = {
    landmark: true,
    box: new T.Box3(new T.Vector3(-8, -1, -8), new T.Vector3(8, 15, 8)),
  };
  for (let i = landmarkStart; i < land.children.length; i++)
    land.children[i].front = monument;
  // Carved railings, warm lanterns and flower beds along the promenade.
  const pools = [];
  function pool(x, y, z, w, d, power) {
    const ring = new T.Mesh(
      new T.PlaneGeometry(w, d),
      new T.MeshBasicMaterial({
        color: 0xff9b32,
        map: tex,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    ring.rotation.x = -pi / 2;
    ring.position.set(x, y, z);
    scene.add(ring);
    pools.push([ring, power]);
    return ring;
  }
  function lamp(x, z, n = -1, h = 2.48) {
    bounds.circle(x, z, 0.158);
    pool(x, Math.hypot(x, z) < 11.8 ? 0.14 : 0.044, z, 4.8, 4.8, 0.44);

    cyl(x, h * 0.5, z, 0.038, 0.071, h, ink);
    cyl(x, 0.23, z, 0.101, 0.158, 0.42, ink);
    cyl(x, h - 0.21, z, 0.201, 0.1, 0.12, brass, 6);
    cyl(x, h, z, 0.157, 0.115, 0.36, 0xffdf8f, 6, true);
    for (const d of [-1, 1])
      cyl(x + d * 0.12, h, z + 0.059, 0.012, 0.012, 0.39, ink, 6);
    cyl(x, h + 0.265, z, 0.024, 0.265, 0.178, ink, 8);
    oval(x, h + 0.379, z, 0.05, 0.077, 0.05, brass);
    lamps.push([bloom(x, h, z, 1.96), n]);
  }

  for (let j = -14; j <= 14; j++) {
    if (Math.abs(j) <= 1) continue;
    const x = j * 1.34;
    if (index !== 1) {
      cyl(x, 0.408, 14.84, 0.066, 0.094, 0.89, ink);
      oval(x, 0.91, 14.84, 0.088, 0.088, 0.088, brass);
      if (j !== -2)
        for (const y of [0.38, 0.79])
          box(x + 0.67, y, 14.84, 1.34, 0.053, 0.058, ink);
    }
    if (j % 4 === 0) lamp(x, 14.69, -1, 2.27);
  }
  spots.forEach(([x, z], i) =>
    lamp(x * 1.069 + (i === 0 ? 2.04 : 0), z * 1.069, i),
  );
  for (let j = 0; j < 16; j++) {
    const a = ((j + 0.5) * tau) / 16,
      [x, z] = road(a, 8);
    lamp(x, z, -1, 2.42);
    if (Math.abs(x) < 2.6) continue;
    for (let k = 0; k < 12; k++) {
      const [u, v] = road(a + k * 0.026, 7.29);
      if (index >= 2 && Math.abs(v) < 3.55) continue;
      bounds.circle(u, v, 0.29);
      oval(
        u,
        0.261,
        v,
        0.31,
        0.25,
        0.38,
        pick([0x30643f, 0x486a2b, 0x547a43]),
        0,
      );
      if (index >= 2 && Math.abs(v) < 3.55) continue;
      bounds.circle(u, v, 0.29);
      oval(
        u,
        0.466,
        v,
        0.113,
        0.128,
        0.121,
        pick([0xffad47, 0xff6b55, 0xf48635]),
        0,
      );
    }
  }
  function tree(x, z, h) {
    if (spots.some(([a, b]) => Math.hypot(x - a, z - b) < 1.19)) return;
    if (
      (Math.abs(x) < 4.6 && z < -12.7) ||
      (z > 2 && z < 7 && Math.abs(x) > 13)
    )
      return;
    if (bounds.blocked(x, z, 0.56)) return;
    bounds.circle(x, z, 0.172);
    const clr =
      index === 3 && random() > 0.54
        ? [0x963534, 0xe25232, 0xfc7d36]
        : [0x087e59, 0x38a950, 0x86cb46];
    cyl(x, h * 0.29, z, 0.08, 0.143, h * 0.6, 0x563832);
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4,
        r = h * 0.243 * (1 - i * 0.088),
        X = x + Math.sin(a) * r,
        Z = z + Math.cos(a) * r,
        Y = h * (0.54 + 0.037 * i);
      if (i < 5) pole([x, h * 0.33, z], [X, Y, Z], 0.048, wood);
      const size = (0.197 + random() * 0.094) * h;
      const leaf = oval(
        X,
        Y,
        Z,
        size,
        size * 0.84,
        size,
        clr[Math.floor(i / 4)],
        1,
      );
      leaf.flex = [2, h * 0.25];
    }
  }
  for (let i = 0; i < 47; i++) {
    const a = i * 2.4,
      r = 14.04 + random() * 3.25,
      x = Math.sin(a) * r,
      z = Math.cos(a) * r;
    if (z > -4 && Math.abs(x) > 4 && z < 7.4) tree(x, z, 2.6 + random() * 3.3);
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++)
      tree((9.5 + j * 2.8) * s, 11.8 - j * 0.9, 3.74 + random() * 1.98);
    if (index === 0)
      for (let j = 0; j < 5; j++)
        tree((5.78 + random() * 0.56) * s, 3 - j * 1.69, 2.4 + random() * 1.94);
  }
  // Bazaar fronts have continuous awnings, projecting balconies and hand-set signs.
  const shopNames = [
    "CITY SQUARE",
    "CHAI",
    "CAREER",
    "TRADING",
    "WORKSHOP",
    "GARDEN",
    "THE FAULT",
    "HALL OF FAME",
    "POST OFFICE",
  ];
  const awnings = [
    0x058c82, 0xdf351e, 0x1a59bf, 0x03618d, 0x964329, 0x038851, 0x7722b6,
    0xde7905, 0xcd1b34,
  ];
  function shop(x, z, stop, main = false) {
    const first = land.children.length;
    const wall =
        index === 2
          ? pick([0xcf6946, 0xee9768, 0xe68867])
          : [
              0xffcd57, 0xff9e42, 0x8cd8fe, 0x53baca, 0xea8950, 0x9bdd54,
              0xff9dbf, 0xffcb53, 0xff7455,
            ][stop],
      height =
        [5.3, 3.65, 5.1, 5.38, 4.94, 3.6, 4.86, 5.28, 3.7][stop] +
        random() * 0.16;
    const w = 3.4;
    const trim = awnings[stop];
    if (stop === 5) {
      // Glasshouse roof with repeating iron ribs and a planted interior.
      for (const side of [-1, 1]) {
        box(
          x + side * 0.79,
          height + 0.93,
          z,
          1.89,
          0.09,
          3.18,
          0x65daca,
        ).rotation.z = -side * 0.54;
        for (let j = -3; j <= 3; j++)
          pole(
            [x, height + 1.48, z + j * 0.514],
            [x + side * 1.65, height + 0.49, z + j * 0.514],
            0.047,
            0x14645b,
          );
      }
      for (const d of [-1, 1]) {
        cyl(x + d * 1.63, 0.32, z + 2.05, 0.305, 0.224, 0.58, 0xd96427, 12);
        for (let k = 0; k < 7; k++)
          oval(
            x + d * 1.63 + 0.17 * Math.sin(k * 2),
            0.89 + 0.075 * k,
            z + 2.05 + 0.14 * Math.cos(k * 2),
            0.137,
            0.357,
            0.16,
            k % 2 ? 0x38bc64 : 0x137b46,
            1,
          ).rotation.z = Math.sin(k) * 0.65;
      }
    }
    if (stop === 3) {
      for (let k = -4; k <= 4; k++) {
        const h = 0.38 + 0.143 * (k + 4) + 0.25 * Math.cos(k * 2.17);
        box(
          x + k * 0.329,
          height + 0.2 + h * 0.5,
          z,
          0.233,
          h,
          0.31,
          k % 3 === 0 ? 0xff4345 : 0x05df9b,
        );
      }
    }
    if (stop === 1) {
      cyl(x, height + 0.87, z, 0.72, 0.485, 1.12, ivory, 32);
      cyl(x, height + 1.431, z, 0.656, 0.656, 0.015, 0x914024, 32);
      mesh(
        new T.TorusGeometry(0.36, 0.094, 9, 28),
        ivory,
        x + 0.698,
        height + 0.94,
        z,
      );
    }
    if (stop === 6) {
      for (const d of [-1, 1])
        for (const r of [0.55, 0.86, 1.17])
          mesh(
            new T.TorusGeometry(r, 0.037, 5, 24, 1.37),
            0xfadd71,
            x,
            height + 1.02,
            z + 0.22,
          ).rotation.z = d === 1 ? -0.685 : Math.PI - 0.685;
    }
    // The roofline and signs stay legible from the opposite pavement.
    if (stop === 0 || stop === 7) {
      cyl(x, height + 0.48, z, 0.96, 0.96, 0.69, wall, 32);
      oval(x, height + 0.82, z, 0.96, 0.66, 0.96, trim, 3);
      cyl(x, height + 1.55, z, 0.024, 0.059, 0.36, brass);
      oval(x, height + 1.77, z, 0.082, 0.082, 0.082, brass);
    }
    for (let j = -3; j <= 3; j++) {
      box(x + j * 0.48, height + 0.43, z + 1.62, 0.065, 0.46, 0.068, trim);
    }
    box(x, height + 0.66, z + 1.62, 3.28, 0.056, 0.09, trim);
    if (stop === 6) {
      pole([x, height, z], [x, height + 1.74, z], 0.041, ink);
      for (let i = 0; i < 4; i++)
        box(
          x,
          height + 0.77 + i * 0.246,
          z,
          1.36 - i * 0.21,
          0.04,
          0.05,
          ivory,
        );
      oval(x, height + 1.75, z, 0.068, 0.068, 0.068, red, 1, true);
    } else if (stop === 5 || stop === 1) {
      for (let j = -2; j <= 2; j++) {
        cyl(x + j * 0.56, height + 0.4, z + 1.13, 0.19, 0.135, 0.33, 0xb55f37);
        oval(
          x + j * 0.56,
          height + 0.69,
          z + 1.13,
          0.26,
          0.36 + 0.09 * Math.cos(j * 2),
          0.24,
          0x448657,
          2,
        );
      }
    } else if (stop === 8 || stop === 2) {
      box(x, height + 0.69, z, 1.64, 0.96, 1.68, wall);
      box(x, height + 1.22, z, 1.89, 0.14, 1.9, ivory);
    }
    box(x, height * 0.5, z, w, height, 3.2, wall);
    box(x, height, z, w + 0.29, 0.162, 3.42, ivory);
    for (const s of [-1, 1]) {
      box(x + s * 1.416, 1.31, z + 1.61, 0.19, 2.67, 0.21, ivory);
      // Lit display cases and recessed shop doors.
      const u = x + s * 0.67;
      box(u, 1, z + 1.63, 1.19, 1.99, 0.08, wood);
      box(
        u,
        1.21,
        z + 1.68,
        1.06,
        1.31,
        0.03,
        stop === 3 || stop === 6 ? 0x72aab4 : 0xffbb67,
        0,
        true,
      );
      box(u, 0.32, z + 1.684, 0.94, 0.34, 0.035, trim);
      box(u, 1.69, z + 1.712, 1.09, 0.045, 0.055, wood);
      for (let i = -1; i <= 1; i++)
        box(u + i * 0.27, 1.79, z + 1.71, 0.026, 0.17, 0.04, wood);
      if (s < 0) {
        box(u, 1.11, z + 1.71, 0.046, 1.15, 0.053, wood);
        box(u + 0.49, 1.02, z + 1.749, 0.033, 0.25, 0.052, brass);
      } else {
        box(u, 0.62, z + 1.782, 1.12, 0.068, 0.284, wood);
        if (stop === 3 || stop === 6) {
          box(u, 1.1, z + 1.74, 0.89, 0.56, 0.073, ink);
          box(u, 1.1, z + 1.789, 0.812, 0.485, 0.03, 0x193953);
          box(u, 0.744, z + 1.74, 0.074, 0.182, 0.084, ink);
          for (let k = -7; k <= 7; k++) {
            const h = 0.05 + 0.31 * Math.abs(Math.sin(k * 1.87 + stop));
            box(
              u + 0.049 * k,
              0.912 + h * 0.5,
              z + 1.808,
              0.026,
              h,
              0.016,
              k % 3 ? 0x60f4ca : 0xff9970,
              0,
              true,
            );
          }
        } else {
          for (let row = 0; row < 2; row++) {
            box(u, 0.985 + row * 0.352, z + 1.747, 1.1, 0.037, 0.206, wood);
            for (let j = 0; j < 6; j++) {
              const h = 0.12 + 0.15 * Math.abs(Math.sin(row * 35 + j * 12));
              const X = u - 0.433 + j * 0.172,
                Y = 0.661 + row * 0.352;
              if (stop === 1)
                cyl(X, Y + 0.085, z + 1.762, 0.064, 0.048, 0.17, ivory, 12);
              else
                box(
                  X,
                  Y + h * 0.5,
                  z + 1.753,
                  0.128,
                  h,
                  0.122,
                  awnings[(j + stop + row) % 9],
                );
            }
          }
        }
      }
      box(x + s * 1.42, 0.174, z + 1.685, 0.297, 0.29, 0.238, trim);
      if (height > 4.27) {
        const U = x + s * 0.78;
        box(U, 3.97, z + 1.635, 0.97, 1.17, 0.09, ivory);
        box(U, 3.96, z + 1.695, 0.836, 1.062, 0.045, ink);
        for (const a of [-1, 1])
          for (const b of [-1, 1])
            box(
              U + a * 0.192,
              3.96 + b * 0.244,
              z + 1.728,
              0.332,
              0.442,
              0.026,
              a === b ? 0x416073 : 0x334e60,
            );
        box(U, 3.37, z + 1.72, 1.1, 0.083, 0.32, ivory);
        box(U, 4.6, z + 1.71, 1.08, 0.079, 0.28, trim);
        for (let i = -3; i <= 3; i++)
          box(U + i * 0.14, 3.6, z + 1.866, 0.024, 0.41, 0.028, ink);
        box(U, 3.81, z + 1.86, 1.01, 0.042, 0.038, ink);
      }
    }
    box(x, 2.87, z + 1.626, 2.9, 0.688, 0.039, brass);
    if (stop === 8) {
      cyl(x + 1.28, 0.66, z + 2.04, 0.216, 0.216, 1.27, red, 24);
      oval(x + 1.28, 1.285, z + 2.04, 0.234, 0.13, 0.234, red, 2);
      box(x + 1.28, 1.13, z + 2.246, 0.21, 0.069, 0.04, ink);
    }
    // Recessed first-floor windows and parapet cornices wrap the side streets.
    for (const side of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const v = z - 0.98 + k * 0.99;
        box(x + side * 1.709, 1.41, v, 0.05, 1.52, 0.715, 0x493230);
        box(x + side * 1.749, 1.41, v, 0.032, 1.28, 0.55, 0xc68343);
        box(x + side * 1.78, 1.41, v, 0.03, 1.27, 0.045, 0x402e22);
        for (let j = 0; j < 3; j++)
          box(x + side * 1.78, 1.03 + j * 0.39, v, 0.03, 0.04, 0.59, 0x402e22);
        box(x + side * 1.77, 0.67, v, 0.21, 0.11, 0.832, ivory);
        if (height > 4.2)
          box(x + side * 1.74, 3.51, v, 0.055, 0.858, 0.57, ink);
      }
    }
    for (const y of [height - 0.27, height + 0.22])
      box(x, y, z, 3.57, 0.108, 3.44, 0xb67e56);
    if ([0, 2, 3, 7].includes(stop)) {
      box(x, 2.334, z + 1.91, 3.32, 0.156, 0.744, trim);
      box(x, 2.282, z + 2.287, 3.29, 0.026, 0.026, brass);
      for (const d of [-1, 1]) {
        cyl(x + d * 1.44, 1.12, z + 2.04, 0.081, 0.118, 2.25, ivory, 16);
        cyl(x + d * 1.44, 2.19, z + 2.04, 0.159, 0.093, 0.157, brass, 16);
      }
    } else
      for (let k = -5; k <= 5; k++)
        box(
          x + k * 0.298,
          2.29,
          z + 1.94,
          0.303,
          0.099,
          0.905,
          k % 2 ? trim : ivory,
        ).rotation.x = 0.31;
    sign(
      scene,
      x,
      2.87,
      z + 1.654,
      2.8,
      0.61,
      shopNames[stop],
      "#" + trim.toString(16).padStart(6, "0"),
      "#ffd285",
    );
    const front = {
      stop,
      x,
      z,
      height,
      main,
      box: new T.Box3(
        new T.Vector3(x - 1.87, -0.05, z - 1.8),
        new T.Vector3(x + 1.87, height + 1.9, z + 2.5),
      ),
    };
    for (let i = first; i < land.children.length; i++)
      land.children[i].front = front;
  }
  const projectTicks = [];
  for (const { x, stop, project } of avenue) {
    if (project !== undefined)
      projectTicks.push(projectHouse(land, scene, x, -16, project));
    else shop(x, -16, stop, true);
  }
  for (const s of [-1, 1])
    for (let j = 0; j < 3; j++)
      shop((15 + j * 3.76) * s, 4.4, (s < 0 ? 1 : 5) + j);
  // Layered street trees soften the skyline without hiding interactive facades.
  for (let i = -7; i <= 7; i++) {
    const x = i * 5.32;
    tree(x, -22.4, 3.8 + random() * 2.5);
    const h = 2.5 + random() * 3;
    box(
      x,
      h / 2,
      -26,
      5.24,
      h,
      3.65,
      [0x51a3ab, 0x8e83bf, 0x568cd4, 0xe48b63][(i + 7) % 4],
    );
    box(x, h, -26, 5.3, 0.18, 3.73, ivory);
    for (let j = -2; j <= 2; j++)
      box(x + j * 0.97, h - 0.96, -24.15, 0.58, 0.91, 0.08, 0x2e6684);
    if (Math.abs(i) > 1) {
      cyl(x, 0.28, -14.73, 0.42, 0.34, 0.61, 0xca5534, 12);
      cyl(x, 0.83, -14.73, 0.066, 0.097, 0.7, wood);
      for (let k = 0; k < 4; k++) {
        const leaf = oval(
          x + Math.sin(k * 2.1) * 0.22,
          1.23 + k * 0.275,
          -14.73 + Math.cos(k * 2.1) * 0.18,
          0.43,
          0.534,
          0.42,
          k % 2 ? 0x68c547 : 0x06965a,
          2,
        );
        leaf.flex = [2, 0.55];
      }
    }
  }
  // The skyline is kept low around the landmark.
  for (let i = 0; i < 96; i++) {
    const a = i * 2.4,
      r = 24 + random() * 19,
      x = Math.sin(a) * r,
      z = Math.cos(a) * r;
    if (z > 10 || (z > -23 && z < -1 && Math.abs(x) < 38)) continue;
    const h =
        (x < -10 && x > -26 && z < -10 ? 0.46 : 1) *
        (3.4 + random() ** 2 * (index === 3 ? 20 : 13)) *
        (Math.abs(x) < 12 ? 0.54 : 1) *
        (index === 1 ? 0.63 : index === 2 ? 0.69 : 1),
      w = 2.7 + random() * 3.22;
    box(
      x,
      h * 0.5,
      z,
      w,
      h,
      3.4,
      pick([0x4b8ab9, 0x5c87a1, 0xcf8788, 0x31879a, 0x5869a4]),
    );
    box(x + 0.4, h + 0.34, z, 1.21, 0.86, 1.42, 0x3d4151);
    for (let j = 0; j < Math.floor(h / 0.75); j++)
      for (let k = -2; k <= 2; k++)
        if (random() > 0.48)
          box(
            x + w * k * 0.173,
            j * 0.76 + 0.517,
            z + 1.73,
            w * 0.099,
            0.27,
            0.073,
            pick([0xfab068, 0x8497bf, 0xfadf92]),
            0,
            true,
          );
  }
  if (index === 1) {
    for (let j = 0; j < 18; j++) {
      const x = (j - 9) * 1.36;
      for (let k = 0; k < 3; k++) {
        cyl(
          x,
          water + 0.74 - k * 0.129,
          15.44 + k * 0.289,
          0.087,
          0.064,
          0.086,
          wood,
        );
        oval(
          x,
          water + 0.83 - k * 0.129,
          15.44 + k * 0.289,
          0.036,
          0.077,
          0.039,
          glass,
          1,
          true,
        );
      }
      if (j % 3 === 0) bloom(x, 0.26, 15.44, 0.848);
    }
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 12; j++) {
      const k = j / 12,
        x = s * (5.4 + k * 10.5),
        y = 2.48 + 1.05 * k - 1.45 * k * (1 - k),
        z = 14.69 - k * 4.86;
      const q = (j + 1) / 12;
      pole(
        [x, y, z],
        [
          s * (5.4 + q * 10.5),
          2.48 + 1.05 * q - 1.45 * q * (1 - q),
          14.69 - q * 4.86,
        ],
        0.019,
        ink,
      );
      oval(x, y - 0.08, z, 0.072, 0.097, 0.072, 0xffcf71, 1, true);
      bloom(x, y - 0.1, z, 0.837);
    }
  }
  let train;
  if (index === 3) {
    box(0, 4.32, -19.76, 58, 0.53, 1.84, 0x8f919b);
    for (let i = -5; i <= 5; i++) {
      const x = i * 5.6 + 2.8;
      bounds.box(x, -19.76, 0.245, 0.29);
      box(x, 2.12, -19.76, 0.49, 4.21, 0.58, 0x777887);
    }
    train = new T.Group();
    scene.add(train);
    const metro = tools(train);
    for (let j = 0; j < 4; j++) {
      metro.box(j * 4.76, 5.28, -19.76, 4.67, 1.41, 1.52, 0xd4d2cd, 0.16);
      metro.box(j * 4.76, 4.91, -18.99, 4.65, 0.21, 0.042, 0x9d417b);
      for (let k = 0; k < 6; k++)
        metro.box(
          j * 4.76 - 1.83 + k * 0.717,
          5.484,
          -18.998,
          0.53,
          0.46,
          0.029,
          glass,
          0,
          true,
        );
    }
    batch(train);
  }
  for (let i = 0; i < 4; i++) {
    const g = new T.Group();
    scene.add(g);
    sedan(g, [0x11615b, 0x832923, 0xc0b8a1, 0x415b73][i]);
    g.scale.setScalar(0.76);
    vehicles.push({ g, a: (i * Math.PI) / 2 + 0.54 });
  }
  // A single fine ink pass across facade creases keeps adjacent bright
  // materials readable. Reuse edge templates for repeated shapes.
  const lines = [],
    edges = new Map(),
    vertex = new T.Vector3();
  for (const o of land.children) {
    if (!o.front || o.front.landmark || o.flex) continue;
    if (!edges.has(o.geometry))
      edges.set(
        o.geometry,
        new T.EdgesGeometry(o.geometry, 38).attributes.position,
      );
    const pos = edges.get(o.geometry);
    o.updateMatrix();
    for (let i = 0; i < pos.count; i++) {
      vertex.fromBufferAttribute(pos, i).applyMatrix4(o.matrix);
      lines.push(vertex.x, vertex.y, vertex.z);
    }
  }
  const outline = new T.BufferGeometry();
  outline.setAttribute("position", new T.Float32BufferAttribute(lines, 3));
  const strokes = new T.LineSegments(
    outline,
    new T.LineBasicMaterial({
      color: 0x102040,
      transparent: true,
      opacity: 0.54,
      depthWrite: false,
    }),
  );
  scene.add(strokes);
  const bustle = street(index, scene, land, random, bounds);
  assemble(land, time);
  delete land.templates;
  for (let j = -2; j <= 2; j++) {
    pool(j * 1.65, 0.169, 2.16, 4, 4, 0.41);
  }
  const lights = [-1, 1].map((s) => {
    const light = new T.PointLight(0xffa44c, 11, 9, 1.7);
    light.position.set(s * 2.86, 1.23, 3.81);
    scene.add(light);
    return light;
  });
  for (const v of vehicles) bounds.dynamic.push({ obj: v.g, radius: 1.46 });
  return (t, lit, night, dt, player) => {
    for (const l of lights) l.intensity = 13 + night * 42;
    for (const [ring, power] of pools)
      ring.material.opacity = power * (0.15 + night);

    time.value = t;
    for (const tick of projectTicks) tick(t);
    bustle(t, dt, player);
    if (train) train.position.x = ((t * 4.2 + 8) % 78) - 46;
    for (const v of vehicles) {
      const next = v.a - dt * 0.221,
        [x, z] = road(next, 9.13);
      const canMove =
        (!player || Math.hypot(player.x - x, player.z - z) > 1.94) &&
        vehicles.every(
          (other) =>
            other === v ||
            Math.hypot(other.g.position.x - x, other.g.position.z - z) > 3.16,
        );
      if (canMove) v.a = next;
      const [u, w] = road(v.a, 9.13);
      v.g.position.set(u, 0.038, w);
      v.g.rotation.y = v.a + pi / 2;
    }
    for (const [sprite, alpha] of bulbs)
      sprite.material.opacity = alpha * (0.25 + night * 1.01);
    lamps.forEach(([glow, i]) => glow.scale.setScalar(lit(i) ? 3.56 : 2.6));
  };
}
