import * as T from "three";
import { MarchingCubes } from "three/addons/objects/MarchingCubes.js";

// Blend rounded finger and palm volumes into a single continuous mitten.
function sculpt(open) {
  const size = 42,
    radius = 0.66;
  const surface = new MarchingCubes(
    size,
    new T.MeshBasicMaterial(),
    false,
    false,
    18000,
  );
  surface.isolation = 0;
  const shapes = open
    ? [
        [0, 0.31, 0, 0.31, 0.3, 0.195, 0],
        [-0.188, 0.59, 0, 0.112, 0.267, 0.111, 0.25],
        [0.035, 0.625, 0, 0.115, 0.292, 0.115, -0.035],
        [0.248, 0.554, 0, 0.109, 0.245, 0.109, -0.36],
        [-0.31, 0.315, 0.073, 0.124, 0.227, 0.128, 0.88],
      ]
    : [
        [0, 0.298, 0, 0.32, 0.296, 0.248, 0],
        [-0.191, 0.437, -0.025, 0.14, 0.158, 0.185, 0.13],
        [0.005, 0.47, -0.026, 0.141, 0.158, 0.185, 0],
        [0.192, 0.434, -0.026, 0.134, 0.145, 0.177, -0.17],
        [-0.264, 0.28, 0.115, 0.142, 0.21, 0.145, 0.48],
      ];
  surface.field.fill(-2);
  const step = (2 * radius) / size;
  for (const [cx, cy, cz, a, b, d, angle] of shapes) {
    const co = Math.cos(angle),
      si = Math.sin(angle);
    for (let k = 0; k < size; k++)
      for (let j = 0; j < size; j++)
        for (let i = 0; i < size; i++) {
          const x = i * step - radius - cx,
            y = j * step - radius + 0.4 - cy,
            z = k * step - radius - cz;
          const value =
            (1 -
              Math.sqrt(
                ((x * co + y * si) / a) ** 2 +
                  ((y * co - x * si) / b) ** 2 +
                  (z / d) ** 2,
              )) *
            Math.min(a, b, d);
          const index = i + size * (j + size * k),
            old = surface.field[index];
          const blend = 0.055;
          surface.field[index] =
            Math.max(value, old) +
            Math.max(0, blend - Math.abs(value - old)) ** 2 / (4 * blend);
        }
  }
  surface.update();
  const geo = new T.BufferGeometry();
  for (const name of ["position", "normal"])
    geo.setAttribute(
      name,
      new T.BufferAttribute(
        surface.geometry.attributes[name].array.slice(0, surface.count * 3),
        3,
      ),
    );
  geo.scale(radius, radius, radius);
  geo.translate(0, 0.4, 0);
  surface.geometry.dispose();
  surface.material.dispose();
  return geo;
}

export function gloves() {
  const fabric = new T.MeshStandardMaterial({
    color: 0xe1bd9f,
    roughness: 0.52,
    envMapIntensity: 0.67,
  });
  const seam = new T.MeshStandardMaterial({ color: 0x542039 });
  const fist = sculpt(false);
  const wave = new T.Mesh(sculpt(true), fabric);
  const grip = new T.Mesh(fist, fabric);
  grip.visible = false;
  const left = new T.Group(),
    right = new T.Group();
  left.rotation.z = Math.PI - 0.19;
  left.rotation.y = -0.35;
  left.add(new T.Mesh(fist, fabric));
  for (const x of [-0.12, 0, 0.12]) {
    const stitch = new T.Mesh(new T.CapsuleGeometry(0.016, 0.105, 5, 8), seam);
    stitch.position.set(x, 0.302, 0.25 - (0.023 * Math.abs(x)) / 0.12);
    stitch.rotation.z = -x * 0.8;
    left.add(stitch);
  }
  right.add(wave, grip);
  for (const hand of [left, right]) {
    const cuff = new T.Mesh(new T.TorusGeometry(0.19, 0.077, 12, 32), fabric);
    cuff.rotation.x = Math.PI / 2;
    hand.add(cuff);
  }
  return { left, right, wave, grip };
}
