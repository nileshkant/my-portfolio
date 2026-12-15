import assert from "node:assert/strict";
import { advance, barriers, hitsCab } from "./collisions.js";
import { road, spots } from "./geometry.js";
import { district } from "./district.js";
import * as T from "three";

// Simulate large movement steps against the taxi from all sides, even at a
// diagonal. The final position must still be outside the physical footprint.
for (let i = 0; i < 32; i++) {
  const a = (i * Math.PI) / 16;
  const [cx, cz] = road(a, 10.83);
  const cab = { position: { x: cx, z: cz }, rotation: { y: a - Math.PI / 2 } };
  for (let j = 0; j < 16; j++) {
    const [dx, dz] = road((j * Math.PI) / 8, 4);
    const free = (x, z) => !hitsCab(x, z, 0.44, cab);
    const [x, z] = advance(cx + dx, cz + dz, -dx, -dz, free);
    assert(free(x, z), "Avatar crossed a taxi panel");
  }
}
// Only sign and glow textures require a canvas. Build the actual geometry
// and obstacle layout without opening another WebGL context.
globalThis.document = {
  createElement: () => ({
    getContext: () => ({
      fillRect() {},
      fillText() {},
      createRadialGradient: () => ({ addColorStop() {} }),
    }),
  }),
};
for (let city = 0; city < 4; city++) {
  let seed = 71 + city * 217;
  const layout = barriers(city);
  const tick = district(
    city,
    new T.Group(),
    () => (seed = (seed * 16807) % 2147483647) / 2147483647,
    layout,
  );
  for (let frame = 0; frame < 300; frame++) {
    tick(frame * 0.1, () => false, 0, 0.1, null);
    for (const [i, [x, z]] of spots.entries()) {
      assert(
        !layout.blocked(x, z, 0.44),
        "Blocked arrival " + i + " in city " + city + " at frame " + frame,
      );
    }
  }
}
delete globalThis.document;
console.log("Taxi approach and district clearance checks passed");
