import * as T from "three";
import { tools } from "./geometry.js";
export function sign(
  group,
  x,
  y,
  z,
  width,
  height,
  text,
  bg,
  fg,
  size = 75,
  angle = 0,
) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = fg;
  ctx.font = "bold " + size + "px Georgia";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 68, 485);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  const panel = new T.Mesh(
    new T.PlaneGeometry(width, height),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  panel.position.set(x, y, z);
  panel.rotation.y = angle;
  group.add(panel);
}
export function landmark(index, group, scene, bloom, flag) {
  const { mesh, box, cyl, oval, pole } = tools(group);
  const sandstone = 0xe6ac72,
    trim = 0xffda96,
    rust = 0x9d4733,
    bronze = 0x573631,
    gold = 0xffbb52;
  function dome(x, y, z, r, color) {
    cyl(x, y, z, r, r, 0.2 * r, trim, 24);
    oval(x, y + r * 0.12, z, r, 0.85 * r, r, color, 2);
    cyl(x, y + r, z, 0.028, r * 0.21, 0.62 * r, gold, 12);
    oval(x, y + 1.34 * r, z, 0.085 * r, 0.1 * r, 0.085 * r, gold);
  }
  function arch(x, y, z, w, h, d, color) {
    const r = w / 2,
      path = new T.Shape();
    path.moveTo(-r, 0);
    path.absarc(0, 0, r, Math.PI, 0, true);
    path.lineTo(r, h);
    path.lineTo(-r, h);
    path.closePath();
    mesh(
      new T.ExtrudeGeometry(path, {
        depth: d,
        bevelEnabled: false,
        curveSegments: 24,
      }),
      color,
      x,
      y,
      z - d / 2,
    );
  }
  function rim(x, y, z, r, w, color) {
    mesh(new T.TorusGeometry(r, w, 6, 48, Math.PI), color, x, y, z);
  }
  if (index === 0) {
    // The two massive piers carry a deep barrel vault, with an open sight line.
    const stone = 0xdd9b62;
    for (const s of [-1, 1]) {
      const x = s * 2.5;
      box(x, 3.7, 0, 1.92, 7.4, 3.28, stone, 0.04);
      for (const [y, w, h, c] of [
        [0.25, 2.46, 0.5, rust],
        [0.69, 2.21, 0.42, stone],
        [1.02, 2.26, 0.18, trim],
        [4.52, 2.1, 0.16, trim],
        [4.74, 2.03, 0.15, rust],
        [7.14, 2.11, 0.19, trim],
      ]) {
        box(x, y, 0, w, h, w + 1.43, c, 0.043);
      }
      for (const f of [1, -1]) {
        for (const d of [-1, 1])
          box(x + 0.75 * d, 2.76, 1.65 * f, 0.146, 3.23, 0.16, sandstone);
        box(x, 2.73, 1.655 * f, 1.16, 2.69, 0.056, 0xc88454);
        for (let j = 0; j < 26; j++)
          box(
            x,
            1.53 + 0.09 * j,
            1.69 * f,
            1 - 0.1 * (j % 4),
            0.018,
            0.015,
            0xac6744,
          );
        for (let j = 0; j < 4; j++)
          box(x, 5.16 + j * 0.42, 1.656 * f, 1.83, 0.022, 0.026, 0xaa6544);
        const medal = cyl(x, 6.38, 1.7 * f, 0.389, 0.389, 0.145, sandstone, 32);
        medal.rotation.x = Math.PI / 2;
        mesh(new T.TorusGeometry(0.37, 0.058, 8, 32), trim, x, 6.38, 1.786 * f);
        for (let j = 0; j < 12; j++)
          box(
            x + Math.cos(j * 0.524) * 0.24,
            6.38 + Math.sin(j * 0.524) * 0.24,
            1.8 * f,
            0.16,
            0.035,
            0.03,
            rust,
          ).rotation.z = j * 0.524;
      }
      for (const d of [-1, 1]) {
        box(x + d * 0.99, 2.63, 0, 0.17, 3.12, 2.08, rust);
        box(x + d * 1.09, 2.69, 0, 0.1, 2.95, 1.83, sandstone);
      }
    }
    arch(0, 4.45, 0, 3.12, 2.96, 3.27, stone);
    for (const s of [-1, 1]) {
      for (const r of [1.57, 1.67, 1.79])
        rim(0, 4.45, 1.669 * s, r, 0.048, trim);
      for (const d of [-1, 1])
        box(1.66 * d, 2.28, 1.68 * s, 0.18, 4.47, 0.16, trim);
      box(0, 6.2, 1.76 * s, 0.39, 0.58, 0.28, trim);
    }
    for (const [y, w, h, d, c] of [
      [7.37, 7.39, 0.22, 3.85, trim],
      [7.57, 7.18, 0.21, 3.67, rust],
      [7.78, 7.73, 0.22, 4.2, trim],
      [8.23, 6.21, 0.77, 3.32, stone],
      [8.7, 6.53, 0.21, 3.65, trim],
      [8.94, 5.51, 0.28, 3.24, stone],
      [9.16, 4.11, 0.23, 2.92, trim],
    ])
      box(0, y, 0, w, h, d, c, 0.044);
    for (let j = -13; j <= 13; j++)
      box(j * 0.259, 7.55, 1.91, 0.151, 0.152, 0.16, trim);
    for (const s of [-1, 1])
      sign(
        scene,
        0,
        8.25,
        1.68 * s,
        2.87,
        0.612,
        "I N D I A",
        "transparent",
        "#5e2f20",
        107,
        s < 0 ? Math.PI : 0,
      );
    cyl(0, 9.39, 0, 1.24, 1.37, 0.29, stone, 36);
    cyl(0, 9.57, 0, 1.36, 1.28, 0.12, trim, 36);
    for (const side of [-1, 1]) {
      for (let n = 0; n < 35; n++) {
        const a = (n * Math.PI) / 34;
        pole(
          [1.81 * Math.cos(a), 4.45 + 1.81 * Math.sin(a), side * 1.654],
          [2.04 * Math.cos(a), 4.45 + 2.04 * Math.sin(a), side * 1.654],
          0.011,
          0x995638,
        );
      }
      flag(side * 4.98, 5.68, 1.83, 1.62);
    }
  } else if (index === 1) {
    const ochre = 0xdab57b;
    cyl(0, 0.28, 0, 4.86, 5.08, 0.56, rust, 48);
    const points = Array.from(
      { length: 23 },
      (_, j) =>
        new T.Vector2(
          0.57 + 3.89 * Math.cos((j / 22) * Math.PI * 0.5),
          0.49 + 6.9 * Math.sin((j / 22) * Math.PI * 0.5),
        ),
    );
    mesh(new T.LatheGeometry(points, 64), ochre, 0, 0, 0);
    cyl(0, 7.43, 0, 0.98, 1.26, 0.23, trim, 36);
    const rails = [null, null];
    for (let i = 0; i < 66; i++) {
      const a = (i / 66) * Math.PI * 1.23,
        r = 0.57 + 3.89 * Math.sqrt(1 - (i / 66) ** 2) + 0.26;
      for (const s of [-1, 1]) {
        const x = Math.sin(a) * r * s,
          z = Math.cos(a) * r,
          y = 0.59 + i * 0.104;
        box(x, y, z, 0.37, 0.14, 0.732, rust).rotation.y = s * a;
        const handrail = [
          x + Math.sin(a) * s * 0.286,
          y + 0.39,
          z + Math.cos(a) * 0.286,
        ];
        pole([handrail[0], y, handrail[2]], handrail, 0.025, trim);
        if (rails[(s + 1) / 2])
          pole(rails[(s + 1) / 2], handrail, 0.034, bronze);
        rails[(s + 1) / 2] = handrail;
      }
    }
    for (let j = 0; j < 34; j++)
      cyl(
        Math.sin(j * 0.185) * 1.17,
        7.75,
        Math.cos(j * 0.185) * 1.17,
        0.024,
        0.024,
        0.47,
        rust,
      );
    mesh(new T.TorusGeometry(1.175, 0.034, 6, 48), rust, 0, 8, 0).rotation.x =
      Math.PI / 2;
    box(0, 1.38, 4.518, 0.91, 1.7, 0.16, bronze);
    for (let i = 0; i < 8; i++) {
      const x = -21 + i * 5;
      box(x, 1.6, -22, 0.4, 3.7, 0.6, 0x6d5148);
      box(x, 3.35, -22, 5, 0.32, 0.82, trim);
      for (let j = 0; j <= 5; j++)
        pole([x, 6, -22], [x + j * 0.8, 3.53, -22], 0.028, trim);
    }
  } else if (index === 2) {
    const pink = 0xe87851;
    for (let j = 0; j < 5; j++) {
      const n = [6, 6, 5, 3, 1][j],
        y = 0.3 + j * 1.77;
      box(0, y + 0.73, 0, 2.25 * n + 1.27, 1.91, 3.29, pink);
      for (let i = -n; i <= n; i++) {
        const x = i * 1.13,
          z = 1.88 + 0.15 * Math.cos(i * Math.PI);
        cyl(x, y + 0.67, z, 0.517, 0.519, 1.52, 0xb7503e, 8);
        // Projecting jharokhas with pale stone lattice and scalloped arches.
        for (let k = -1; k <= 1; k++) {
          const a = k * 0.692,
            X = x + Math.sin(a) * 0.483,
            Z = z + Math.cos(a) * 0.483;
          box(
            X,
            y + 0.68,
            Z,
            0.234,
            0.687,
            0.045,
            (i + j + k) % 3 ? 0x692e32 : gold,
            0,
            (i + j + k) % 3 === 0,
          ).rotation.y = a;
          const front = (u, v, w, h, color = trim) =>
            (box(
              X + Math.sin(a) * 0.044 + Math.cos(a) * u,
              y + v,
              Z + Math.cos(a) * 0.044 - Math.sin(a) * u,
              w,
              h,
              0.023,
              color,
            ).rotation.y = a);
          for (const side of [-1, 1]) {
            front(side * 0.123, 0.659, 0.028, 0.688);
            front(side * 0.056, 0.656, 0.009, 0.61);
          }
          front(0, 0.656, 0.013, 0.61);
          for (let row = 0; row < 5; row++)
            front(0, 0.431 + row * 0.11, 0.233, 0.009);
          for (let n = 0; n < 5; n++) {
            const angle = (n * Math.PI) / 4;
            const u = 0.098 * Math.cos(angle),
              v = 0.956 + 0.1 * Math.sin(angle);
            const arc = mesh(
              new T.TorusGeometry(0.045, 0.012, 4, 7, Math.PI),
              trim,
              X + Math.sin(a) * 0.058 + u * Math.cos(a),
              y + v,
              Z + Math.cos(a) * 0.058 - u * Math.sin(a),
            );
            arc.rotation.order = "YXZ";
            arc.rotation.y = a;
            arc.rotation.z = angle - Math.PI / 2;
          }
          front(0, 1.148, 0.213, 0.027);
          front(0, 0.341, 0.284, 0.044);
        }
        for (const h of [0.25, 1.23, 1.41])
          cyl(x, y + h, z, 0.57, 0.55, 0.064, trim, 8);
        dome(x, y + 1.49, z, 0.5, rust);
      }
    }
    for (const s of [-1, 1])
      for (let i = 0; i < 2; i++) {
        const x = (5.7 - i * 1.41) * s,
          y = 5.12 + i * 1.48;
        cyl(x, y, 0, 0.72, 0.76, 1.99, pink);
        dome(x, y + 0.97, 0, 0.94, trim);
      }
  } else {
    const mint = 0xe0cfac;
    box(0, 2.27, 0, 14, 4.51, 3.45, mint);
    for (let i = -9; i <= 9; i++) {
      for (let j = 0; j < 3; j++)
        box(
          i * 0.711,
          0.81 + j * 1.33,
          1.741,
          0.401,
          0.89,
          0.11,
          (i + j) % 3 ? bronze : gold,
          0,
          (i + j) % 3 === 0,
        );
      cyl(i * 0.72, 2.25, 1.964, 0.137, 0.178, 4.25, trim, 16);
      for (const y of [0.52, 3.98, 4.1])
        cyl(i * 0.72, y, 1.964, 0.213, 0.217, 0.088, mint, 16);
      for (const y of [1.44, 2.76])
        box(i * 0.72, y, 1.776, 0.713, 0.105, 0.112, trim);
    }
    for (const y of [0.31, 4.29, 4.64]) box(0, y, 0, 14.54, 0.21, 4.38, trim);
    for (const i of [-1, 0, 1]) {
      const x = i * 5.88,
        r = i ? 1.18 : 2.12;
      cyl(x, 4.7 + r * 0.37, 0, r * 0.871, r, 0.77 * r, mint, 24);
      for (let j = 0; j < 18; j++)
        cyl(
          x + Math.sin(j * 0.349) * r * 0.957,
          4.72 + r * 0.393,
          Math.cos(j * 0.349) * r * 0.957,
          0.077,
          0.077,
          0.77 * r,
          trim,
          8,
        );
      dome(x, 4.69 + r * 0.79, 0, r, 0x998869);
    }
    for (let i = 0; i < 9; i++)
      box(0, 0.07 * i, 3.2 - i * 0.16, 6.6, 0.12, 0.36, mint);
    for (let i = -5; i <= 5; i++)
      cyl(i * 0.532, 2.597, 2.78, 0.14, 0.164, 3.987, trim, 16);
    for (let i = -5; i <= 5; i++)
      for (const y of [0.712, 4.257])
        box(i * 0.532, y, 2.78, 0.387, 0.196, 0.385, mint, 0.018);
    for (let j = -14; j <= 14; j++)
      box(j * 0.218, 5.008, 3, 0.104, 0.157, 0.173, trim);
    box(0, 4.66, 2.42, 6.42, 0.544, 1.47, mint);
    sign(
      scene,
      0,
      4.666,
      3.17,
      5.75,
      0.5,
      "VIDHANA SOUDHA",
      "transparent",
      "#53341e",
      90,
    );
    flag(0, 10.3, 0, 1.71, 8.39);
  }
}
