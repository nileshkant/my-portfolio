import * as T from "three";
import { tools, batch } from "./geometry.js";
import { sign } from "./landmarks.js";

// Project entries share a single taxi destination and achievement, but each
// has a separate physical address, focus target and reader selection.
export const projects = [
  "CreativeShelf",
  "Glowhall",
  "City Lights",
  "Open-source starters",
];
export const avenue = [0, 1, 2, 3, ...projects.map(() => 4), 5, 6, 7, 8].map(
  (stop, i) => ({
    stop,
    project: stop === 4 ? i - 4 : undefined,
    x: (i - 5.5) * 5.32,
  }),
);

export function projectHouse(land, scene, x, z, project) {
  const first = land.children.length;
  const paint = tools(land);
  const navy = 0x172c52,
    cream = 0xfff2cf,
    gold = 0xffb51e,
    cyan = 0x00d4d5,
    coral = 0xff4b55,
    blue = 0x245ee6;
  const box = (u, y, v, ...args) => paint.box(x + u, y, z + v, ...args);
  const cyl = (u, y, v, ...args) => paint.cyl(x + u, y, z + v, ...args);
  const ball = (u, y, v, ...args) => paint.oval(x + u, y, z + v, ...args);
  const beam = (a, b, r, c) =>
    paint.pole(
      [x + a[0], a[1], z + a[2]],
      [x + b[0], b[1], z + b[2]],
      r,
      c,
      10,
    );
  const title = (label, y, v, bg, w = 3.5, h = 0.54) =>
    sign(scene, x, y, z + v, w, h, label, bg, "#fff9e6", 82);
  const ticks = [];
  function moving(u, y, v, draw, update) {
    const part = new T.Group();
    part.position.set(x + u, y, z + v);
    draw(tools(part));
    batch(part);
    scene.add(part);
    ticks.push((t) => update(part, t));
  }
  const trim = [0xf44d36, 0x058988, 0x5642cc, 0x1266c6][project];
  box(0, 0.12, 0, 4.88, 0.24, 3.94, navy);
  box(0, 0.26, 0, 4.84, 0.11, 3.9, trim);
  box(0, 0.35, 0, 4.78, 0.12, 3.84, cream);
  for (let i = 0; i < 3; i++)
    box(0, 0.07 + i * 0.12, 2.28 - i * 0.16, 2.05, 0.14, 0.34, cream);
  if (project === 0) {
    // A giant tape deck above a two-storey, open-front edit suite.
    box(0, 2.08, -0.3, 4.46, 3.4, 2.8, 0xff7643);
    box(0, 2.06, 1.13, 4.18, 3.1, 0.12, navy);
    for (const s of [-1, 1]) {
      box(s * 2.12, 2.11, 0.16, 0.24, 3.42, 3.09, coral);
      box(s * 1.23, 1.34, 1.21, 1.29, 1.8, 0.1, 0x253659);
      for (let row = 0; row < 3; row++) {
        box(s * 1.27, 0.52 + row * 0.57, 1.46, 1.41, 0.072, 0.57, cream);
        for (let j = 0; j < 7; j++) {
          const u = s * 1.27 + (j - 3) * 0.179,
            y = 0.56 + row * 0.57;
          const height = 0.31 + 0.14 * Math.abs(Math.sin(j * 4 + row));
          box(
            u,
            y + height / 2,
            1.46,
            0.157,
            height,
            0.394,
            [cyan, gold, coral, blue, cream][(row + j) % 5],
          );
          box(u, y + 0.092, 1.668, 0.1, 0.036, 0.016, cream);
        }
      }
      box(s * 0.236, 1.27, 1.23, 0.445, 1.69, 0.15, 0x47cfde);
      box(s * 0.075, 1.16, 1.34, 0.052, 0.35, 0.078, gold);
    }
    box(0, 2.23, 1.3, 4.56, 0.15, 1.14, 0xffbc22);
    box(0, 2.68, 1.22, 4.08, 0.77, 0.26, navy);
    for (let j = -12; j <= 12; j++) {
      const h =
        0.12 + 0.43 * Math.abs(Math.cos(j * 0.73) * Math.sin(j * 0.48 + 1.5));
      box(j * 0.144, 2.68, 1.365, 0.088, h, 0.04, j < 0 ? cyan : gold, 0, true);
    }
    moving(
      0,
      2.68,
      1.4,
      ({ box }) => box(0, 0, 0, 0.045, 0.68, 0.034, cream, 0, true),
      (o, t) => (o.position.x = x + ((t * 0.7) % 3.65) - 1.825),
    );
    title("CreativeShelf", 3.45, 1.36, "#da3c20", 4.04, 0.63);
    box(0, 3.88, 0, 4.73, 0.19, 3.58, gold);
    box(0, 4.06, 0, 4.46, 0.19, 3.27, coral);
    for (const s of [-1, 1]) {
      const u = s * 0.97;
      cyl(u, 4.99, 0.16, 0.94, 0.94, 0.32, navy, 40).rotation.x = Math.PI / 2;
      moving(
        u,
        4.99,
        0.36,
        ({ cyl }) => {
          function disc(x, y, z, r, c) {
            cyl(x, y, z, r, r, 0.08, c, 32).rotation.x = Math.PI / 2;
          }
          disc(0, 0, 0, 0.872, cream);
          for (let j = 0; j < 6; j++) {
            const a = (j * Math.PI) / 3;
            disc(0.547 * Math.sin(a), 0.547 * Math.cos(a), 0.05, 0.203, navy);
          }
          disc(0, 0, 0.075, 0.185, coral);
          disc(0, 0, 0.13, 0.082, navy);
        },
        (o, t) => (o.rotation.z = -t * 0.86),
      );
    }
  } else if (project === 1) {
    // Opposing team colours, crystal spires and a miniature match field.
    box(0, 0.45, 0, 4.55, 0.12, 3.62, 0x70d754);
    box(0, 0.52, 0.5, 0.08, 0.02, 2.49, cream);
    box(0, 1.68, -0.85, 3.8, 2.48, 1.56, 0x287982);
    box(0, 2.99, -0.84, 3.8, 0.21, 1.77, 0xffc844);
    box(0, 1.34, -0.023, 1.24, 1.66, 0.13, navy);
    for (let j = -3; j <= 3; j++)
      box(j * 0.164, 1.28, 0.07, 0.095, 1.5, 0.08, 0xb66838);
    for (let j = -2; j <= 2; j++)
      box(j * 0.665, 3.35, -0.21, 0.38, 0.55, 0.32, cream);
    for (const s of [-1, 1]) {
      const u = s * 1.56,
        team = s < 0 ? 0xeb3958 : 0x007ee8;
      cyl(u, 1.98, 0.02, 0.62, 0.77, 3.06, 0xffdaa2, 12);
      for (const y of [0.64, 2.89, 3.42])
        cyl(u, y, 0.02, 0.79, 0.79, 0.18, team, 12);
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4;
        box(
          u + Math.sin(a) * 0.614,
          3.7,
          0.02 + Math.cos(a) * 0.614,
          0.29,
          0.42,
          0.29,
          cream,
        ).rotation.y = a;
      }
      cyl(u, 4.57, 0.02, 0.047, 0.87, 1.23, team, 12);
      cyl(u, 5.37, 0.02, 0.026, 0.035, 0.61, navy);
      const cloth = paint.mesh(
        new T.PlaneGeometry(0.7, 0.38, 12, 3),
        team,
        x + u + 0.35,
        5.45,
        z + 0.02,
      );
      cloth.flex = [1, x + u];
      box(u, 2.17, 0.724, 0.48, 1.04, 0.074, team);
      box(u, 2.21, 0.773, 0.266, 0.266, 0.06, gold).rotation.z = Math.PI / 4;
      for (let j = 0; j < 3; j++) {
        const X = s * (0.66 + j * 0.51);
        cyl(X, 0.644, 1.31, 0.129, 0.17, 0.23, team);
        ball(X, 0.857, 1.31, 0.165, 0.174, 0.159, cream, 2);
        ball(X, 0.947, 1.31, 0.184, 0.111, 0.18, team, 2);
      }
    }
    box(0, 2.68, 0.69, 2.86, 0.655, 0.34, 0xd29630);
    title("Glowhall", 2.68, 0.88, "#125460", 2.8, 0.59);
    moving(
      0,
      1.32,
      1.23,
      ({ mesh }) => mesh(new T.OctahedronGeometry(0.39), 0x15fad9, 0, 0, 0),
      (o, t) => {
        o.rotation.y = t * 1.5;
        o.position.y = 1.35 + Math.sin(t * 2.36) * 0.128;
        o.scale.y = 1.43;
      },
    );
  } else if (project === 2) {
    // A city within the city. A taxi circles a miniature India Gate.
    box(0, 1.12, 0, 4.48, 1.46, 3.46, 0x584cda);
    box(0, 1.09, 1.748, 4.27, 1.04, 0.08, navy);
    for (let j = -7; j <= 7; j++)
      box(j * 0.279, 1.08, 1.82, 0.179, 0.78, 0.044, j % 2 ? cyan : 0x2979a4);
    box(0, 1.88, 0, 4.8, 0.17, 3.77, gold);
    title("City Lights", 1.92, 1.94, "#4c34ab", 3.06, 0.6);
    box(0, 2.017, 0, 4.69, 0.12, 3.69, 0x4abc87);
    for (let j = -3; j <= 3; j++) {
      const height = [1.38, 2.78, 1.78, 3.41, 2.34, 2.93, 1.38][j + 3],
        u = j * 0.618;
      box(
        u,
        2.07 + height / 2,
        -1.3,
        0.55,
        height,
        0.76,
        [0x3258bb, 0x7753d9, 0x1aabae][(j + 3) % 3],
      );
      for (let k = 0; k < Math.floor(height / 0.36); k++)
        for (const s of [-1, 1])
          box(
            u + s * 0.115,
            2.28 + k * 0.36,
            -0.907,
            0.128,
            0.182,
            0.04,
            (j + k) % 3 ? 0xffdd66 : 0xbdefff,
            0,
            true,
          );
    }
    cyl(0, 2.101, 0.37, 1.85, 1.85, 0.068, navy, 64).scale.z = 1.85 * 0.64;
    cyl(0, 2.137, 0.37, 1.25, 1.25, 0.07, 0x86d648, 64).scale.z = 1.25 * 0.61;
    for (const s of [-1, 1]) {
      box(s * 0.47, 2.839, 0.23, 0.385, 1.33, 0.65, 0xffad60);
      for (const y of [2.28, 3.13])
        box(s * 0.47, y, 0.23, 0.477, 0.14, 0.71, cream);
      for (const j of [0, 1])
        ball(s * 0.92, 2.44, 0.48 - j * 0.52, 0.218, 0.316, 0.215, 0x009651, 2);
    }
    paint.mesh(
      new T.TorusGeometry(0.298, 0.095, 7, 22, Math.PI),
      0xffae60,
      x,
      3.167,
      z + 0.449,
    );
    box(0, 3.66, 0.23, 1.36, 0.46, 0.66, 0xffad60);
    box(0, 3.91, 0.23, 1.52, 0.11, 0.79, cream);
    box(0, 4.034, 0.23, 1.148, 0.171, 0.56, 0xf08142);
    moving(
      0,
      2.15,
      0,
      ({ box }) => {
        box(0, 0.106, 0, 0.499, 0.167, 0.206, gold);
        box(0, 0.229, 0, 0.276, 0.12, 0.19, navy);
        box(0, 0.315, 0, 0.237, 0.055, 0.212, gold);
        for (const s of [-1, 1])
          for (const k of [-1, 1])
            box(s * 0.147, 0.054, k * 0.107, 0.093, 0.099, 0.038, navy);
      },
      (o, t) => {
        o.position.x = x + 1.54 * Math.sin(t);
        o.position.z = z + 0.37 + 0.968 * Math.cos(t);
        o.rotation.y = Math.atan2(0.968 * Math.sin(t), 1.54 * Math.cos(t));
      },
    );
  } else {
    // Two services, with events travelling over exposed conduits.
    box(0, 2.11, -0.38, 1.22, 3.44, 1.6, navy);
    for (let i = 0; i < 6; i++)
      box(0, 0.82 + i * 0.504, 0.45, 0.76, 0.371, 0.05, 0x2f8aa8);
    for (const s of [-1, 1]) {
      const u = s * 1.27,
        c = s < 0 ? blue : 0x633ac1;
      box(u, 2.45, 0, 1.73, 4.08, 2.84, c);
      for (let k = 0; k < 6; k++) {
        const y = 0.772 + k * 0.456;
        box(u, y, 1.46, 1.57, 0.387, 0.21, navy);
        for (let j = 0; j < 5; j++)
          box(u - 0.57 + j * 0.139, y, 1.576, 0.056, 0.19, 0.02, 0x6999bd);
        ball(
          u + 0.57,
          y,
          1.58,
          0.062,
          0.062,
          0.034,
          k % 3 ? cyan : gold,
          1,
          true,
        );
      }
      box(u, 4.48, 0, 1.847, 0.18, 3.05, cyan);
      sign(
        scene,
        x + u,
        3.862,
        z + 1.445,
        1.53,
        0.84,
        s < 0 ? "TS" : "Kafka",
        s < 0 ? "#1856dc" : "#522eae",
        "#ffffff",
        99,
      );
      for (const d of [-1, 1]) {
        cyl(u + d * 0.408, 4.85, 0, 0.21, 0.21, 0.66, navy);
        cyl(u + d * 0.408, 5.19, 0, 0.226, 0.226, 0.082, gold);
      }
    }
    for (const [y, c, dir] of [
      [1.1, cyan, 1],
      [2, gold, -1],
      [2.9, coral, 1],
    ]) {
      beam([-1.28, y, 1.77], [1.28, y, 1.77], 0.054, c);
      moving(
        0,
        y,
        1.77,
        ({ box }) => box(0, 0, 0, 0.262, 0.211, 0.189, c, 0, true),
        (o, t) => (o.position.x = x + dir * (((t * 0.96 + y) % 2.56) - 1.28)),
      );
    }
    box(0, 2.47, 1.747, 4.15, 0.51, 0.19, navy);
    title("Open-source starters", 2.47, 1.852, "#142549", 4.05, 0.48);
  }
  const front = {
    x,
    z,
    stop: 4,
    project,
    main: true,
    box: new T.Box3(
      new T.Vector3(x - 2.5, 0, z - 2),
      new T.Vector3(x + 2.5, 6.4, z + 2.5),
    ),
  };
  for (let i = first; i < land.children.length; i++)
    land.children[i].front = front;
  return (t) => ticks.forEach((tick) => tick(t));
}
