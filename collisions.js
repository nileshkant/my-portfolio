// Footprints in metres. Rotate the query into local space before testing
// a disk against a vehicle or a building, including rounded corner clearance.
export function hitsBox(x, z, r, cx, cz, halfWidth, halfDepth, yaw = 0) {
  const dx = x - cx,
    dz = z - cz,
    c = Math.cos(yaw),
    s = Math.sin(yaw);
  const u = Math.max(0, Math.abs(dx * c - dz * s) - halfWidth);
  const v = Math.max(0, Math.abs(dx * s + dz * c) - halfDepth);
  return u * u + v * v <= r * r;
}
export function hitsCab(x, z, r, cab) {
  return hitsBox(
    x,
    z,
    r,
    cab.position.x,
    cab.position.z,
    0.91,
    1.83,
    cab.rotation.y,
  );
}
export function barriers(city) {
  const tests = [];
  const circle = (cx, cz, size) =>
    tests.push((x, z, r) => (x - cx) ** 2 + (z - cz) ** 2 < (size + r) ** 2);
  const box = (cx, cz, w, d) =>
    tests.push((x, z, r) => hitsBox(x, z, r, cx, cz, w, d));
  if (city === 0) for (const s of [-1, 1]) box(2.5 * s, 0, 1.23, 1.95);
  else if (city === 1) circle(0, 0, 5.15);
  else box(0, 0, 7.48, city === 2 ? 2.52 : 3.4);
  box(city === 2 ? 6.15 : 5.19, 13.16, 1.01, 0.62);
  box(0, -16, 22, 2.34);
  for (const s of [-1, 1]) box(18.5 * s, 4.4, 5.25, 2.22);
  const dynamic = [];
  return {
    dynamic,
    circle,
    box,
    blocked: (x, z, r) =>
      tests.some((f) => f(x, z, r)) ||
      dynamic.some(
        ({ obj, radius }) =>
          (obj.position.x - x) ** 2 + (obj.position.z - z) ** 2 <
          (radius + r) ** 2,
      ),
  };
}
// Resolve motion in small increments to avoid tunnelling on slow frames.
// Slide along a free axis when diagonal travel meets a wall.
export function advance(x, z, dx, dz, free) {
  const n = Math.ceil(Math.hypot(dx, dz) / 0.075);
  for (let i = 0; i < n; i++) {
    const a = x + dx / n,
      b = z + dz / n;
    if (free(a, b)) {
      x = a;
      z = b;
    } else if (dx && free(a, z)) x = a;
    else if (dz && free(x, b)) z = b;
    else break;
  }
  return [x, z];
}
