import * as T from "three";
import assert from "node:assert/strict";
import { makeCord } from "./cord.js";
const root = new T.Group(),
  body = new T.Group(),
  c = new T.Group();
c.position.set(-0.55, -0.62, -0.5);
c.add(
  new T.Mesh(
    new T.TubeGeometry(
      new T.CatmullRomCurve3(
        [
          [0, 0],
          [-0.35, -0.94],
          [-1.08, -1.23],
          [-1.37, -0.86],
          [-1.07, -0.73],
          [-1, -1.08],
          [-1.49, -1.23],
          [-2.29, -1.17],
        ].map(([x, y]) => new T.Vector3(x, y, 0)),
      ),
      48,
      0.05,
      12,
    ),
  ),
);
const advance = makeCord(root, body, c);
function move(x, frames) {
  for (let i = 0; i < frames; i++) advance(1 / 60, x, 0, 1, false);
  return root.children[0].position.x + x;
}
const idle = move(0, 120);
const lag = move(2, 1);
const pull = move(2, 59);
const released = move(0, 1);
const settled = move(0, 180);
console.log({ idle, lag, pull, released, settled });
assert(Math.abs(idle - lag) < 0.2);
assert(pull > idle + 1);
assert(Math.abs(released - pull) < 0.2);
assert(Math.abs(settled - idle) < 0.15);
