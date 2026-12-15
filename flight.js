import * as T from "three";
import { batch, tools, colors } from "./geometry.js";

export function airplane(scene) {
  const plane = new T.Group(),
    clouds = new T.Group();
  scene.add(plane, clouds);
  const { box, oval } = tools(plane);
  const { ivory, ink, red } = colors;
  oval(0, 0, 0, 0.59, 0.67, 4.65, ivory, 3);
  box(0, 0, 3.33, 0.136, 1.93, 1.18, red, 0.065).rotation.x = 0.48;
  for (const s of [-1, 1]) {
    box(s * 2.33, 0, 0.448, 4.6, 0.119, 1.39, ivory, 0.054).rotation.y =
      -s * 0.415;
    box(s * 4.44, 0.185, 1.38, 0.105, 0.483, 0.78, red, 0.03).rotation.z =
      -s * 0.32;
    box(s * 0.99, 0.22, 3.24, 2.04, 0.092, 0.741, ivory, 0.04).rotation.y =
      -s * 0.32;
    oval(s * 1.816, -0.35, -0.321, 0.34, 0.34, 1.067, red, 2);
    oval(s * 1.816, -0.35, 0.471, 0.25, 0.25, 0.31, ink);
    for (let j = -8; j <= 8; j++)
      oval(
        s * (0.563 - 0.0021 * j * j),
        0.165,
        j * 0.316,
        0.054,
        0.082,
        0.071,
        ink,
        1,
      );
  }
  batch(plane);
  const cloud = tools(clouds);
  for (let i = 0; i < 86; i++)
    cloud.oval(
      Math.sin(i * 452) * 36,
      14 + Math.sin(i * 2.6) * 2,
      Math.cos(i * 57) * 42,
      3 + (i % 5),
      1.5 + (i % 3),
      4,
      0xd1c6d5,
      1,
    );
  batch(clouds);
  plane.visible = clouds.visible = false;
  return (f, cam) => {
    plane.visible = clouds.visible = f < 1;
    if (f >= 1) return;
    const x = Math.sin(f * 6.28) * 3,
      z = 26 - 52 * f;
    plane.position.set(x, 18 + Math.sin(f * Math.PI) * 3, z);
    plane.rotation.set(
      0.141 * Math.cos(f * 3.14),
      -0.315 * Math.cos(f * 6.28),
      -0.257 * Math.sin(f * 6.28),
    );
    cam.position.set(x + 6.4, 23.4, z + 12.7);
    cam.lookAt(x, plane.position.y, z - 1);
    cam.clearViewOffset();
    cam.fov = cam.aspect < 1 ? 76 : 47;
    cam.updateProjectionMatrix();
  };
}
