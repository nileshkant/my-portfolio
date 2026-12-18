import * as T from "three";

// Simulate in Kit-sized units. The rest curve preserves the loose loop when
// the robot settles, but only the socket is pinned during a drag.
export function makeCord(root, body, cable) {
  const socket = cable.position.clone();
  const tube = cable.children[0];
  const rest = tube.geometry.parameters.path.getSpacedPoints(28);
  const n = rest.length - 1;
  const pos = rest.map((p) => p.clone()),
    prev = rest.map((p) => p.clone());
  const curve = new T.CatmullRomCurve3(pos);
  const {
    tubularSegments: steps,
    radialSegments: sides,
    radius,
  } = tube.geometry.parameters;
  const { position, normal } = tube.geometry.attributes;
  tube.frustumCulled = false;
  const plug = new T.Group();
  const tip = rest[n];
  for (const part of cable.children.slice(1)) {
    part.position.sub(tip);
    plug.add(part);
  }
  root.add(plug, tube);
  cable.removeFromParent();
  const delta = new T.Vector3(),
    anchor = new T.Vector3(),
    point = new T.Vector3(),
    tangent = new T.Vector3();
  const target = rest.map((p) => p.clone());
  let lastX = 0,
    lastY = 0,
    ready = false;
  function draw() {
    // Sweep the circular cross-section along the simulated centreline.
    for (let i = 0; i <= steps; i++) {
      curve.getPoint(i / steps, point);
      curve.getTangent(i / steps, tangent);
      for (let j = 0; j <= sides; j++) {
        const a = (j * 2 * Math.PI) / sides,
          k = i * (sides + 1) + j;
        const x = -tangent.y * Math.cos(a),
          y = tangent.x * Math.cos(a),
          z = -Math.sin(a);
        normal.setXYZ(k, x, y, z);
        position.setXYZ(
          k,
          point.x + x * radius,
          point.y + y * radius,
          point.z + z * radius,
        );
      }
    }
    position.needsUpdate = normal.needsUpdate = true;
    plug.position.copy(pos[n]);
    delta.subVectors(pos[n - 3], pos[n]);
    plug.rotation.z = Math.atan2(delta.y, delta.x);
  }
  return (dt, x, y, width, calm) => {
    anchor.copy(socket).applyQuaternion(body.quaternion).add(body.position);
    const floor = -1.91 - Math.max(0, y);
    for (let i = 0; i <= n; i++) {
      target[i].set(-0.68 + rest[i].x * width, rest[i].y - 0.67, -0.62);
    }
    target[0].copy(anchor);
    if (!ready || calm) {
      for (let i = 0; i <= n; i++) {
        pos[i].copy(target[i]);
        prev[i].copy(target[i]);
      }
      ready = true;
    } else {
      const steps = Math.max(1, Math.ceil(dt * 120)),
        h = dt / steps;
      const dx = (x - lastX) / steps,
        dy = (y - lastY) / steps;
      for (let step = 0; step < steps; step++) {
        pos[0].copy(anchor);
        for (let i = 1; i <= n; i++) {
          const p = pos[i],
            old = prev[i],
            end = i === n;
          delta.subVectors(p, old).multiplyScalar(Math.exp(-(end ? 7 : 9) * h));
          p.x -= dx;
          p.y -= dy;
          old.copy(p);
          p.add(delta);
          p.y -= h * h * (end ? 14 : 3.2);
          p.lerp(target[i], h * h * (end ? 18 : 35));
        }
        for (let pass = 0; pass < 10; pass++) {
          for (let i = 1; i <= n; i++) {
            const a = pos[i - 1],
              b = pos[i];
            delta.subVectors(b, a);
            const length = Math.max(0.0001, delta.length());
            const size =
              rest[i].distanceTo(rest[i - 1]) * (0.54 + 0.46 * width);
            delta.multiplyScalar((length - size) / length);
            const weight = i === 1 ? 0 : i === n ? 0.82 : 0.5;
            a.addScaledVector(delta, weight);
            b.addScaledVector(delta, weight - 1);
            const ground = floor + (i === n ? 0.115 : 0.05);
            if (b.y < ground) {
              b.y = ground;
              prev[i].x += (b.x - prev[i].x) * 0.006;
            }
          }
        }
      }
    }
    lastX = x;
    lastY = y;
    draw();
  };
}
