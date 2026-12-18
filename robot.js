import { gloves } from "./gloves.js";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const V = T.Vector3;
function put(parent, obj, x = 0, y = 0, z = 0) {
  parent.add(obj);
  obj.position.set(x, y, z);
  return obj;
}
const group = (p, ...xyz) => put(p, new T.Group(), ...xyz);
const paint = (color, roughness = 0.29) =>
  new T.MeshStandardMaterial({ color, roughness });
const orange = paint(0xff5004, 0.21),
  red = paint(0xbc360b),
  ink = paint(0x441531),
  glass = paint(0x29091b, 0.24),
  white = paint(0xe9c3a2, 0.4),
  gold = paint(0xffb413),
  purple = paint(0x7224db),
  mint = paint(0x49ecc3);
const glow = new T.MeshBasicMaterial({ color: 0xffefbc });
const sphere = new T.SphereGeometry(1, 28, 20);
function oval(p, m, x, y, z, a, b = a, c = a) {
  const o = put(p, new T.Mesh(sphere, m), x, y, z);
  o.scale.set(a, b, c);
  return o;
}
function box(p, m, x, y, z, w, h, d, r = 0.05) {
  return put(p, new T.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), m), x, y, z);
}
function line(p, m, r, ...points) {
  const path = new T.CatmullRomCurve3(points.map((v) => new V(...v)));
  return put(
    p,
    new T.Mesh(
      new T.TubeGeometry(path, Math.max(16, points.length * 6), r, 12),
      m,
    ),
  );
}
function shadow(p) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d"),
    g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "#601d11a0");
  g.addColorStop(0.5, "#601d1130");
  g.addColorStop(1, "#601d1100");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return put(
    p,
    new T.Mesh(
      new T.PlaneGeometry(5, 0.44),
      new T.MeshBasicMaterial({
        map: new T.CanvasTexture(c),
        transparent: true,
        depthWrite: false,
      }),
    ),
    0,
    -1.89,
    -2,
  );
}
export function makeKit(scene) {
  const root = group(scene),
    body = group(root),
    head = group(body, 0, 0.36);
  const shade = shadow(root);
  box(head, orange, 0, 0, 0, 2.63, 2.47, 1.87, 0.4);
  box(head, red, 0, 0.25, 0.62, 2.36, 1.74, 0.73, 0.35);
  box(head, orange, 0, 0.25, 0.66, 2.32, 1.7, 0.72, 0.35);
  box(head, glass, 0, 0.25, 0.69, 2.16, 1.55, 0.79, 0.37);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++)
      box(
        head,
        red,
        s * 1.314,
        0.42 - i * 0.13,
        -0.1,
        0.044,
        0.068,
        0.78,
        0.022,
      );
  }
  box(head, red, -0.21, -0.785, 0.917, 1.32, 0.37, 0.09, 0.04);
  box(head, orange, -0.21, -0.785, 0.93, 1.28, 0.33, 0.1);
  box(head, ink, -0.21, -0.785, 0.98, 1.05, 0.075, 0.04);
  box(head, orange, 0.12, -0.785, 1.02, 0.22, 0.12, 0.12);
  oval(head, red, 0.79, -0.78, 0.94, 0.16, 0.16, 0.07);
  oval(head, glow, 0.79, -0.78, 0.995, 0.105, 0.105, 0.045);
  const hands = gloves();
  const arms = [],
    legs = [];
  for (const s of [-1, 1]) {
    const arm = group(head, s * 1.2, -0.26, 0),
      hand = group(arm, s * 0.94, s * 0.73, 0.18);
    arms.push(arm);
    line(
      arm,
      ink,
      0.119,
      [0, 0, 0],
      [s * 0.51, s * 0.16, 0],
      [s * 0.94, s * 0.73, 0.18],
    );
    hand.add(s === 1 ? hands.right : hands.left);
    const leg = group(root);
    line(leg, ink, 0.134, [0, 0, 0], [0, -0.5, 0.04], [0, -1, 0]);
    const boot = group(root);
    const contact = shadow(root);
    contact.scale.set(0.26, 0.49, 1);
    legs.push({ leg, boot, contact, side: s });
    oval(boot, orange, 0, 0.13, 0, 0.277, 0.2, 0.31);
    box(boot, orange, 0, -0.04, 0.12, 0.72, 0.52, 1.02, 0.255);
    box(boot, ink, 0, -0.285, 0.12, 0.69, 0.125, 0.96, 0.06);
    for (let i = 0; i < 5; i++)
      box(boot, red, 0, -0.35, i * 0.15 - 0.18, 0.54, 0.035, 0.08);
  }
  const cable = group(body, -0.55, -0.62, -0.5);
  line(
    cable,
    ink,
    0.05,
    [0, 0, 0],
    [-0.35, -0.94, 0],
    [-1.08, -1.23, 0],
    [-1.37, -0.86, 0],
    [-1.07, -0.73, 0],
    [-1, -1.08, 0],
    [-1.49, -1.23, 0],
    [-2.29, -1.17, 0],
  );
  box(cable, ink, -2.38, -1.17, 0, 0.34, 0.24, 0.27, 0.08);
  for (const y of [-1.22, -1.11])
    box(cable, white, -2.63, y, 0, 0.18, 0.04, 0.05);
  const modes = Array.from({ length: 4 }, (_, i) => {
    const m = group(head);
    m.name = "mode" + i;
    return m;
  });
  for (const s of [-1, 1]) {
    const wing = group(modes[1], s * 1.79, 0.69, 0.13);
    wing.rotation.y = -s * 0.48;
    box(wing, orange, 0, 0, 0, 1.2, 1.32, 0.23, 0.11);
    box(wing, glass, 0, 0, 0.11, 1.07, 1.18, 0.08);
    for (let i = 0; i < 7; i++) {
      const x = i * 0.13 - 0.39,
        y = Math.sin(i * 2 + s) * 0.13 + x * 0.54,
        m = i % 3 ? mint : orange;
      box(wing, m, x, y, 0.16, 0.08, 0.26, 0.03);
      box(wing, m, x, y, 0.16, 0.018, 0.47, 0.02);
    }
    oval(modes[3], purple, s * 1.34, 0.19, 0, 0.29, 0.54, 0.53);
    oval(modes[3], ink, s * 1.53, 0.19, 0, 0.16, 0.42, 0.41);
  }
  const folder = group(modes[2], 0, 1.25, 0);
  box(folder, gold, 0, 0, 0, 1.95, 0.86, 0.18);
  for (let i = -1; i <= 1; i++) {
    const pic = group(folder, i * 0.48, 0.38, 0.14);
    pic.rotation.z = -i * 0.29;
    box(pic, white, 0, 0, 0, 0.67, 0.82, 0.064);
    box(pic, [mint, purple, orange][i + 1], 0, 0.04, 0.038, 0.58, 0.64, 0.03);
    oval(pic, glow, 0.1, 0.13, 0.07, 0.113);
  }
  box(folder, gold, 0, 0.04, 0.32, 1.92, 0.61, 0.15);
  line(
    modes[3],
    purple,
    0.105,
    [-1.4, 0.28, 0],
    [-1.31, 1, 0],
    [-0.82, 1.51, 0],
    [0, 1.65, 0],
    [0.82, 1.51, 0],
    [1.31, 1, 0],
    [1.4, 0.28, 0],
  );
  const controller = group(modes[3]);
  // A removable controller plate clips over the disk drive.
  box(controller, orange, 0, -0.78, 1.055, 1.97, 0.46, 0.14);
  for (const angle of [0, Math.PI / 2])
    box(controller, ink, -0.61, -0.78, 1.15, 0.34, 0.115, 0.086).rotation.z =
      angle;
  for (const s of [-1, 1])
    oval(
      controller,
      s === 1 ? mint : purple,
      0.59 + s * 0.13,
      -0.78 + s * 0.046,
      1.16,
      0.105,
      0.105,
      0.07,
    );
  const lens = group(hands.grip, 0, 1.1, 0);
  put(lens, new T.Mesh(new T.TorusGeometry(0.385, 0.057, 12, 48), gold));
  line(lens, ink, 0.063, [0, -0.42, 0], [0, -0.77, 0], [0, -1.08, 0]);
  line(
    lens,
    white,
    0.023,
    [-0.25, 0.05, 0],
    [-0.19, 0.18, 0],
    [-0.09, 0.23, 0],
  );
  return {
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
  };
}
