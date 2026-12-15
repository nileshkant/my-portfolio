import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export function island({
  names,
  visit,
  lit,
  full,
  move,
  toast,
  position,
  savePosition,
}) {
  const world = document.querySelector("#world"),
    hint = document.querySelector("#hint"),
    stick = document.querySelector("#stick");
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 160),
    renderer = new T.WebGLRenderer({ antialias: true });
  const canvas = renderer.domElement;
  world.append(canvas);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  function resize() {
    renderer.setPixelRatio(Math.min(1.6, devicePixelRatio));
    renderer.setSize(innerWidth, innerHeight);
    const h = Math.min(31, Math.max(17, (30 * innerHeight) / innerWidth)),
      w = (h * innerWidth) / innerHeight;
    Object.assign(cam, {
      left: -w / 2,
      right: w / 2,
      top: h / 2,
      bottom: -h / 2,
    });
    cam.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);
  scene.background = new T.Color(0x343979);
  const sky = new T.HemisphereLight(0xc6baff, 0x9d8cbc, 1.55);
  scene.add(sky);
  const sun = new T.DirectionalLight(0xffdeb0, 2.1);
  sun.position.set(-14, 17, 8);
  scene.add(sun);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -19,
    right: 19,
    top: 20,
    bottom: -20,
    near: 0.1,
    far: 55,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.035;
  sun.shadow.bias = -0.0003;
  const wood = 0x935039,
    bark = 0x472947,
    cream = 0xffdfa4,
    red = 0xd94054,
    gold = 0xffb538,
    stone = 0x686587,
    navy = 0x242043;
  const fixed = new T.Group(),
    player = new T.Group(),
    beam = new T.Group();
  scene.add(fixed, player, beam);
  function shape(g, c, x, y, z, parent = fixed, glow = false) {
    const m = new T.Mesh(
      g,
      glow
        ? new T.MeshBasicMaterial({ color: c })
        : new T.MeshStandardMaterial({ color: c, flatShading: true }),
    );
    if (parent === player) m.castShadow = true;
    parent.add(m);
    m.position.set(x, y, z);
    return m;
  }
  const box = (x, y, z, w, h, d, c, p, g) =>
    shape(new T.BoxGeometry(w, h, d), c, x, y, z, p, g);
  const cyl = (x, y, z, a, b, h, c, n = 8, p, g) =>
    shape(new T.CylinderGeometry(a, b, h, n), c, x, y, z, p, g);
  const sea = box(0, -1.05, 0, 200, 0.2, 200, 0x344887, scene, true);
  let seed = 71;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 800; i++)
    box(
      rnd() * 55 - 27,
      -0.93,
      rnd() * 55 - 27,
      0.12 + rnd() * 1.25,
      0.012,
      0.035 + rnd() * 0.07,
      i % 3 ? 0x646bb9 : 0xa198da,
    );
  cyl(0, -0.68, 0, 12.7, 13.2, 1, stone, 32);
  cyl(0, -0.13, 0, 12.5, 12.8, 0.26, 0x508668, 32);
  for (let i = 0; i < 100; i++) {
    const a = i * 2.4,
      r = 12.5 + rnd() * 1.5,
      x = r * Math.cos(a),
      z = r * Math.sin(a);
    if (Math.abs(x) > 1.8 || z < 0)
      cyl(x, -0.76, z, 0.15 + rnd() * 0.5, 0.75, rnd() * 1.3, stone, 6);
  }
  function tree(x, z, h) {
    cyl(x, 0.5, z, 0.14, 0.21, 1.2, wood);
    for (let j = 0; j < 3; j++)
      cyl(
        x,
        h * (0.44 + j * 0.22),
        z,
        0,
        h * (0.32 - j * 0.05),
        h * 0.62,
        [0x165362, 0x20766d, 0x419575][j],
        7,
      );
  }
  for (let i = 0; i < 44; i++) {
    const a = i * 0.143,
      x = Math.sin(a) * 11.4,
      z = Math.cos(a) * 11.4;
    if (Math.abs(x) > 2.2 || z < 0) tree(x, z, 1.4 + rnd() * 2.6);
  }
  for (let i = 0; i < 420; i++) {
    const x = rnd() * 24 - 12,
      z = rnd() * 24 - 12;
    if (Math.hypot(x, z) < 12)
      box(x, 0.05, z, 0.1, 0.1, 0.1, [0xff8499, 0xffcb63, 0x96bc67][i % 3]);
  }
  const spots = [
    [0, 13],
    [-6, 6],
    [-8, 0],
    [-6, -6],
    [6, 6],
    [8, 0],
    [6, -6],
    [0, 2],
    [0, -8],
  ];
  const lamps = [],
    markers = [];
  for (const x of [-6, 6]) {
    const hearth = new T.PointLight(0xff9f39, 14, 5);
    hearth.position.set(x, 1.35, 5.9);
    scene.add(hearth);
  }
  for (const [i, [x, z]] of spots.entries()) {
    for (let j = 0; j < 15; j++)
      cyl(
        (x * j) / 15,
        0.008 + i * 0.002,
        (z * j) / 15,
        0.77,
        0.77,
        0.025,
        0xc39971,
        8,
      );
    const lampX = x - 1.3;
    box(lampX, 0.82, z, 0.12, 1.65, 0.12, bark);
    box(lampX, 1.92, z, 0.49, 0.14, 0.49, wood);
    lamps.push(box(lampX, 1.64, z, 0.35, 0.44, 0.35, 0x77556b, scene, true));
    const b = document.createElement("button");
    b.className = "marker";
    b.textContent = names[i];
    b.onclick = () => {
      travel(i);
      visit(i);
    };
    world.append(b);
    markers.push(b);
  }
  for (let i = 0; i < 13; i++)
    box(0, 0.02, 10.3 + i * 0.43, 3, 0.18, 0.4, wood);
  for (let i = 0; i < 4; i++)
    for (const s of [-1, 1])
      cyl(s * 1.46, -0.19, 11 + i * 1.5, 0.15, 0.16, 1.8, bark);
  const boat = cyl(2.8, -0.77, 14, 0.92, 0.55, 0.65, wood);
  boat.scale.z = 2;
  box(2.8, -0.43, 14, 1.3, 0.14, 0.35, cream);
  function cabin(x, z, roof) {
    box(x, 1, z, 3, 2, 2.3, cream);
    for (const s of [-1, 1]) {
      box(x + s * 0.92, 2.5, z, 2.28, 0.26, 2.9, roof).rotation.z = -s * 0.58;
      box(x + s * 1.4, 1, z + 1.16, 0.18, 2, 0.16, wood);
      box(x + s * 0.94, 1.18, z + 1.17, 0.59, 0.72, 0.12, gold, fixed, true);
      box(x + s * 0.94, 1.18, z + 1.25, 0.06, 0.75, 0.05, bark);
    }
    box(x, 1.92, z, 1.63, 1.63, 2.25, wood).rotation.z = Math.PI / 4;
    box(x, 0.78, z + 1.22, 0.86, 1.56, 0.18, wood);
    box(x + 0.25, 0.78, z + 1.34, 0.12, 0.12, 0.1, gold);
    box(x + 1, 2.78, z - 0.42, 0.45, 1.55, 0.48, stone);
  }
  cabin(-6, 4, red);
  cabin(6, 4, 0x40538b);
  for (let i = 0; i < 3; i++) {
    box(7.9, 0.39 + i * 0.03, 4 + i * 0.84, 0.76, 0.78, 0.78, wood);
    box(7.9, 0.4, 4.41 + i * 0.84, 0.1, 0.96, 0.04, cream).rotation.z = 0.75;
  }
  box(4, 0.9, 4, 1, 1.8, 0.9, navy);
  box(4, 1.24, 4.46, 0.78, 0.59, 0.04, 0xff7399);
  box(-8, 0.04, -1, 3.8, 0.09, 5.4, 0x316495);
  for (let i = 0; i < 12; i++)
    box(-8, 0.14, 1.44 - i * 0.45, 2, 0.2, 0.41, wood);
  for (let i = 0; i < 4; i++)
    for (const s of [-1, 1])
      box(-8 + s, 0.55, 1.2 - i * 1.55, 0.15, 1.1, 0.15, bark);
  for (const s of [-1, 1]) box(-8 + s, 0.93, -1, 0.09, 0.1, 5, cream);
  box(-6, 2.4, -7.5, 2.8, 4.8, 2.2, navy);
  for (let j = 0; j < 5; j++)
    for (let k = 0; k < 5; k++)
      box(
        -7 + j * 0.5,
        0.65 + k * 0.81,
        -6.38,
        0.29,
        0.53,
        0.08,
        rnd() > 0.35 ? 0xffcb79 : 0x756789,
      );
  for (let j = 0; j < 8; j++) {
    let h = 0.34 + rnd() * 0.8;
    box(-7 + j * 0.29, 4.8 + h / 2, -6.4, 0.2, h, 0.15, j % 3 ? 0x50e4b0 : red);
  }
  for (let j = 0; j < 6; j++) {
    const x = 7 + (j % 3) * 1.2,
      z = -1 - Math.floor(j / 3) * 1.5;
    box(x, 0.22, z, 1, 0.44, 1.2, wood);
    for (let k = 0; k < 3; k++)
      cyl(
        x,
        0.65,
        z - 0.35 + k * 0.35,
        0.04,
        0.27,
        0.65,
        [red, gold, 0x62c570][j % 3],
        6,
      );
  }
  for (let i = 0; i < 5; i++) {
    box(6, 0.5 + i, -7, 0.25, 1, 0.25, red);
    box(6, i + 1, -7, 2 - i * 0.36, 0.12, 0.16, cream);
  }
  cyl(6, 5, -7, 0.24, 0.24, 0.34, red, 8, fixed, true);
  box(6, 1.1, -6.5, 2.4, 1.7, 0.24, navy);
  box(6, 1.1, -6.35, 1.85, 1.21, 0.1, red);
  for (let i = 0; i < 3; i++)
    cyl(0, 0.2 + i * 0.36, 0.5, 1.55 - i * 0.35, 1.6 - i * 0.35, 0.38, stone);
  cyl(0, 1.35, 0.5, 0.14, 0.32, 0.6, gold);
  cyl(0, 1.93, 0.5, 0.71, 0.2, 0.8, gold);
  for (const s of [-1, 1])
    shape(new T.TorusGeometry(0.3, 0.08, 6, 12), gold, s * 0.59, 2, 0.5);
  for (let i = 0; i < 5; i++)
    cyl(
      0,
      0.59 + i * 1.18,
      -9.7,
      1.35 - i * 0.13,
      1.48 - i * 0.13,
      1.18,
      i % 2 ? red : cream,
      12,
    );
  cyl(0, 6, -9.7, 1.33, 1.33, 0.23, navy, 12);
  const light = cyl(0, 6.65, -9.7, 0.85, 0.85, 1.16, navy, 10, scene, true);
  cyl(0, 7.65, -9.7, 0, 1.36, 1, red, 12);
  beam.position.set(0, 6.7, -9.7);
  const ray = cyl(9, 0, 0, 2, 0.35, 18, 0xffdb76, 20, beam, true);
  ray.rotation.z = -Math.PI / 2;
  ray.material.transparent = true;
  ray.material.opacity = 0.27;
  // Batch static geometry to keep draw calls low on phones.
  for (const basic of [true, false]) {
    const parts = [];
    for (const mesh of fixed.children) {
      if (!!mesh.material.isMeshBasicMaterial !== basic) continue;
      mesh.updateMatrix();
      const geo = mesh.geometry.toNonIndexed().applyMatrix4(mesh.matrix);
      geo.deleteAttribute("uv");
      const colors = new Float32Array(geo.attributes.position.count * 3);
      for (let j = 0; j < colors.length; j += 3)
        mesh.material.color.toArray(colors, j);
      geo.setAttribute("color", new T.BufferAttribute(colors, 3));
      parts.push(geo);
    }
    const mat = basic
      ? new T.MeshBasicMaterial({ vertexColors: true })
      : new T.MeshStandardMaterial({ vertexColors: true, flatShading: true });
    const batch = new T.Mesh(mergeGeometries(parts), mat);
    batch.castShadow = batch.receiveShadow = !basic;
    scene.add(batch);
  }
  scene.remove(fixed);
  box(0, 0.85, 0, 0.67, 0.8, 0.5, navy, player);
  box(0, 1.47, 0, 0.76, 0.69, 0.72, 0xe6a072, player);
  box(0, 1.77, 0, 0.85, 0.41, 0.81, 0x251c34, player);
  box(0, 1.48, -0.29, 0.84, 0.6, 0.29, 0x251c34, player);
  box(0, 1.14, 0, 0.81, 0.19, 0.74, red, player);
  box(0, 0.8, -0.32, 0.55, 0.58, 0.28, wood, player);
  const feet = [];
  for (const s of [-1, 1]) {
    feet.push(box(s * 0.2, 0.32, 0, 0.3, 0.47, 0.38, bark, player));
    box(s * 0.17, 1.45, 0.37, 0.08, 0.13, 0.06, navy, player);
    box(s * 0.43, 0.9, 0, 0.2, 0.55, 0.26, navy, player);
  }
  box(0.57, 0.6, 0.21, 0.31, 0.42, 0.31, gold, player, true);
  const torch = new T.PointLight(0xff9933, 4, 3);
  torch.position.set(0.65, 0.75, 0.32);
  player.add(torch);
  const keys = new Set(),
    joy = new T.Vector2(),
    projected = new T.Vector3(),
    cast = new T.Raycaster(),
    ground = new T.Plane(new T.Vector3(0, 1, 0));
  let arrival =
    position || matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : performance.now() + 3000;
  const skip = () => {
    arrival = 0;
  };
  window.addEventListener("keydown", skip, { once: true });
  window.addEventListener("pointerdown", skip, { once: true });
  let goal,
    near = -1,
    last = 0,
    walking = false,
    dirty = false;
  const active = () => !world.hidden && !document.querySelector("dialog").open;
  function place([x, z]) {
    player.position.set(x, 0.12, z);
    goal = null;
    dirty = true;
  }
  function travel(i) {
    skip();
    place(spots[i]);
    savePosition(spots[i]);
  }
  place(position || spots[0]);
  window.addEventListener("keydown", (e) => {
    if (!active() || e.metaKey || e.ctrlKey) return;
    keys.add(e.code);
    if (e.code === "KeyE" && !e.repeat && near >= 0) visit(near);
    if (e.code.startsWith("Arrow")) e.preventDefault();
  });
  window.addEventListener("keyup", (e) => keys.delete(e.code));
  window.addEventListener("blur", () => keys.clear());
  canvas.onpointerdown = (e) => {
    cast.setFromCamera(
      {
        x: (e.clientX / innerWidth) * 2 - 1,
        y: 1 - (e.clientY / innerHeight) * 2,
      },
      cam,
    );
    goal = cast.ray.intersectPlane(ground, new T.Vector3());
  };
  stick.onpointerdown = (e) => {
    stick.setPointerCapture(e.pointerId);
    stick.onpointermove(e);
  };
  stick.onpointermove = (e) => {
    if (!stick.hasPointerCapture(e.pointerId)) return;
    const r = stick.getBoundingClientRect();
    joy
      .set((e.clientX - r.x - 47) / 38, (e.clientY - r.y - 47) / 38)
      .clampLength(0, 1);
    stick.firstChild.style.transform =
      "translate(" + joy.x * 30 + "px," + joy.y * 30 + "px)";
  };
  stick.onlostpointercapture = () => {
    joy.set(0, 0);
    stick.firstChild.style.transform = "";
  };
  hint.onclick = () => {
    if (hint.textContent === "Skip intro") return skip();
    if (near >= 0) visit(near);
    else document.querySelector("#map").click();
  };
  const axis = (a, b) => Number(keys.has(a) || keys.has(b));
  const obstacles = [
    [-6, 4, 1.85, 1.41],
    [6, 4, 2.42, 1.41],
    [0, -9.7, 1.46, 1.44],
    [-6, -7.5, 1.5, 1.25],
    [6, -7, 1.2, 0.75],
    [0, 0.5, 1.25, 1.18],
    [8, -1.75, 1.65, 1.38],
  ];
  function frame(t) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    if (!active()) {
      keys.clear();
      return;
    }
    const p = player.position,
      speed = dt * (keys.has("ShiftLeft") || keys.has("ShiftRight") ? 8 : 4.6);
    let dx = axis("KeyD", "ArrowRight") - axis("KeyA", "ArrowLeft") + joy.x,
      dz = axis("KeyS", "ArrowDown") - axis("KeyW", "ArrowUp") + joy.y;
    if (dx || dz) goal = null;
    if (goal) {
      dx = goal.x - p.x;
      dz = goal.z - p.z;
      if (Math.hypot(dx, dz) < 0.12) {
        goal = null;
        dx = dz = 0;
      }
    }
    const len = Math.hypot(dx, dz);
    if (len) {
      const step = Math.min(speed, len) / len,
        x = p.x + dx * step,
        z = p.z + dz * step;
      if (
        obstacles.some(
          ([ox, oz, w, d]) => Math.abs(ox - x) < w && Math.abs(oz - z) < d,
        )
      ) {
        goal = null;
      } else if (
        Math.hypot(x, z) < 12.22 ||
        (Math.abs(x) < 1.42 && z > 10 && z < 15.5)
      ) {
        p.x = x;
        p.z = z;
        player.rotation.y = Math.atan2(dx, dz);
        dirty = true;
        if (!walking) {
          move();
          walking = true;
        }
      } else {
        goal = null;
        if (!walking) toast("That’s the sea. Turn back.");
      }
    } else if (dirty) {
      savePosition([p.x, p.z]);
      dirty = false;
    }
    feet.forEach(
      (f, j) =>
        (f.position.z = len ? Math.sin(t * 0.016 + j * Math.PI) * 0.18 : 0),
    );
    p.y = 0.11 + Math.abs(Math.sin(t * 0.016)) * (len ? 0.1 : 0.018);
    const night = full();
    sky.intensity = night ? 0.78 : 1.55;
    sun.intensity = night ? 0.85 : 2.1;
    beam.visible = night;
    beam.rotation.y = t * 0.0008;
    light.material.color.setHex(night ? 0xffed90 : navy);
    sea.material.color.setHex(night ? 0x101944 : 0x344887);
    const cx = p.x * (innerWidth < 760 ? 0.86 : 0.68),
      cz = p.z * 0.77 - 1.4;
    const fly = Math.max(0, (arrival - t) / 3000) ** 2;
    cam.position.set(cx, 29 - fly * 15, cz + 23 + fly * 12);
    cam.lookAt(cx, 0, cz + fly * 6);
    cam.updateMatrixWorld();
    near = -1;
    spots.forEach(([x, z], i) => {
      if (Math.hypot(x - p.x, z - p.z) < 1.84) near = i;
      const on = lit(i) || (i === 8 && night);
      lamps[i].material.color.setHex(on ? 0xffce51 : 0x996483);
      projected.set(x, 2.45, z).project(cam);
      const b = markers[i];
      b.classList.toggle("lit", !!on);
      b.style.left = (projected.x + 1) * 50 + "%";
      b.style.top = (1 - projected.y) * 50 + "%";
      b.hidden =
        Math.abs(projected.x) > 1 - 100 / innerWidth ||
        projected.y > 1 - 210 / innerHeight ||
        projected.y < -0.85;
    });
    hint.textContent = fly
      ? "Skip intro"
      : near >= 0
        ? "E · " + names[near]
        : "M · Island map";
    renderer.render(scene, cam);
  }
  requestAnimationFrame(frame);
  return { travel };
}
