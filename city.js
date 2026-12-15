import * as T from "three";
import { road, spots, stops } from "./geometry.js";
import { district } from "./district.js";
import { chapters } from "./landmarks.js";
import { airplane } from "./flight.js";
import { walker, cab } from "./travelers.js";
import { tide } from "./tide.js";

export function cityWorld({
  names,
  chapter,
  city,
  saveCity,
  visit,
  lit,
  full,
  move,
  toast,
  position,
  savePosition,
}) {
  const $ = (s) => document.querySelector(s),
    world = $("#world"),
    hint = $("#hint"),
    stick = $("#stick"),
    taxi = $("#taxi"),
    routes = $("#routes");
  const renderer = new T.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    }),
    canvas = renderer.domElement;
  world.append(canvas);
  canvas.setAttribute("aria-label", "Interactive city view");
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(32, 1, 0.035, 180);
  const sky = new T.HemisphereLight(0xffeee6, 0xaf9bb6, 1.47),
    sun = new T.DirectionalLight(0xffcb89, 2.45),
    rim = new T.DirectionalLight(0xff9564, 2.45);
  sun.position.set(-16, 21, 9);
  rim.position.set(8, 7, -15);
  scene.add(sky, sun, rim);
  scene.fog = new T.Fog(0x545070, 55, 115);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -19,
    right: 19,
    top: 20,
    bottom: -20,
    near: 0.25,
    far: 65,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.normalBias = 0.023;
  sun.shadow.bias = -0.0002;
  let seed = 71;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const cityRoot = new T.Group();
  scene.add(cityRoot);
  function build() {
    seed = 71 + city * 217;
    return district(city, cityRoot, random);
  }
  let animate = build();
  const flightView = airplane(scene);
  const explorer = walker(scene),
    car = cab(scene),
    ocean = tide(renderer, scene, cam, random);
  const player = explorer.body,
    p = player.position;
  const keys = new Set(),
    joy = new T.Vector2(),
    pointer = new T.Vector2(),
    cast = new T.Raycaster(),
    projected = new T.Vector3();
  const markers = names.map((name, i) => {
    const b = document.createElement("button");
    b.className = "marker";
    b.textContent = name;
    b.onclick = () => {
      travel(i);
      visit(i);
    };
    world.append(b);
    return b;
  });
  let forcedNight,
    flight = null,
    phase = 0;
  const destination = $("#destinations");
  function updateLocation() {
    $("#location").textContent = chapters[city].name;
    $("#chapter").textContent = chapters[city].place + " · My story";
    $("#cities").replaceChildren();
    chapters.forEach((c, i) => {
      const b = document.createElement("button");
      b.innerHTML =
        "<b>" +
        c.code +
        "</b><span>" +
        c.name +
        "<small>" +
        c.place +
        "</small></span><em>" +
        (i === city ? "Here" : "Fly →") +
        "</em>";
      b.onclick = () => {
        destination.close();
        if (i !== city) fly(i);
        else chapter(c);
      };
      $("#cities").append(b);
    });
  }
  updateLocation();
  function fly(i) {
    if (flight) return;
    if (state === "ride") endRide(false);
    $("#toast").hidePopover?.();
    flight = { i, elapsed: 0, origin: city };
    $("#ticket").textContent =
      chapters[city].code +
      "　✈　" +
      chapters[i].code +
      "　·　" +
      chapters[i].name;
    document.body.classList.add("flying");
    keys.clear();
    goal = null;
  }
  function land(i) {
    cityRoot.traverse((o) => {
      o.geometry?.dispose();
      o.material?.map?.dispose();
      o.material?.dispose();
    });
    cityRoot.clear();
    city = i;
    animate = build();
    put(spots[0]);
    heading = 0;
    pitch = 0.16;
    player.rotation.y = 0;
    angle = -0.28;
    placeCab(angle);
    saveCity(i);
    savePosition(spots[0]);
    updateLocation();
  }
  function finish() {
    if (!flight) return;
    if (city !== flight.i) land(flight.i);
    flightView(1, cam);
    flight = null;
    document.body.classList.remove("flying");
    if (state === "walk")
      toast(chapters[city].name + " · " + chapters[city].title);
  }
  $("#chapter").onclick = () => chapter(chapters[city]);
  $("#flights").onclick = () => destination.showModal();
  $("#dismiss").onclick = () => destination.close();
  $("#previous").onclick = () => fly((city + 3) % 4);
  $("#next").onclick = () => fly((city + 1) % 4);
  $("#night").onclick = () => {
    forcedNight = !(forcedNight ?? full());
    updateNightIcon();
  };
  function updateNightIcon() {
    const dark = forcedNight ?? full(),
      b = $("#night");
    b.ariaLabel = b.title = dark ? "Switch to sunset" : "Switch to night";
    b.setAttribute("aria-pressed", String(dark));
  }
  updateNightIcon();
  let state = "overview",
    route,
    near = -1,
    goal,
    dirty = false,
    moved = false,
    heading = 0,
    pitch = 0.24,
    angle = -0.24,
    entry = 0,
    last = 0,
    t = 0,
    drag,
    zoom = 1;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = T.MathUtils.clamp,
    lerp = T.MathUtils.lerp,
    pi = Math.PI;
  const delta = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  function resize() {
    cam.aspect = innerWidth / innerHeight;
    renderer.setPixelRatio(
      Math.min(
        1.65,
        devicePixelRatio,
        Math.sqrt(2950000 / (innerWidth * innerHeight)),
      ),
    );
    renderer.setSize(innerWidth, innerHeight);
  }
  resize();
  addEventListener("resize", resize);
  function active() {
    return !flight && !world.hidden && !$("dialog[open]") && state === "walk";
  }
  function walkable(x, z) {
    return Math.abs(x) < 13.21 && z < 14.34 && z > -13.35 && !blocked(x, z);
  }
  function blocked(x, z) {
    if (
      Math.abs(x - (city === 2 ? 6.15 : 5.19)) < 1.08 &&
      Math.abs(z - 12.15) < 0.65
    )
      return true;
    if (city === 0)
      return Math.abs(z) < 2.01 && Math.abs(x) > 1.31 && Math.abs(x) < 3.86;
    if (city === 1) return Math.hypot(x, z) < 5.12;
    return Math.abs(x) < 7.6 && Math.abs(z) < 3.17;
  }
  function floor(x, z) {
    const r = Math.hypot(x, z);
    return r < 7.7 ? 0.16 : r < 8.6 ? 0.08 : r < 11.5 ? 0.034 : 0.02;
  }
  function put([x, z]) {
    p.set(x, floor(x, z), z);
    dirty = true;
  }
  put(position && walkable(...position) ? position : spots[0]);
  function enter() {
    if (flight) finish();
    if (state === "overview") {
      state = "walk";
      entry = reduced ? 1 : 0;
      pitch = 0.13;
    }
  }
  function travel(i) {
    enter();
    endRide(false);
    entry = 1;
    goal = null;
    put(spots[i]);
    heading = i === 0 ? 0 : Math.atan2(p.x, p.z) + 0.85;
    pitch = 0.16;
    player.rotation.y = heading;
    savePosition(spots[i]);
  }
  function placeCab(a, dir = 1) {
    const [x, z] = road(a, 10.64);
    car.body.position.set(x, 0.045, z);
    car.body.rotation.order = "YXZ";
    car.body.rotation.set(0, a - pi / 2 + (dir < 0 ? pi : 0), 0);
  }
  placeCab(angle);
  function endRide(arrive) {
    if (route && arrive) {
      const i = route.index;
      near = i;
      goal = null;
      angle = stops[i];
      put(spots[i]);
      heading = i === 0 ? 0 : Math.atan2(p.x, p.z) + 0.85;
      player.rotation.y = heading;
      savePosition(spots[i]);
      toast("Arrived at " + names[i] + ". Press E or tap the sign.");
    }
    route = null;
    state = "walk";
    pitch = 0.24;
    routes.close();
    car.inside.visible = false;
    car.outside.visible = true;
    player.visible = true;
    if (arrive) angle -= 0.31;
    placeCab(angle);
  }
  function ride(i) {
    routes.close();
    goal = null;
    entry = 1;
    keys.clear();
    const from = angle,
      diff = delta(stops[i] - from);
    const distance =
      Math.abs(diff) < 0.28 ? diff + (diff < 0 ? -2 * pi : 2 * pi) : diff;
    route = {
      index: i,
      from,
      distance,
      elapsed: 0,
      duration: 3 + Math.abs(distance) * 2.75,
    };
    car.setRoute(names[i].toUpperCase());
    state = "ride";
    player.visible = false;
    car.outside.visible = false;
    car.inside.visible = true;
    pointer.set(0, 0);
    world.classList.add("riding");
  }
  function hail() {
    if (state !== "walk") return;
    angle = Math.atan2(p.x, p.z);
    placeCab(angle);
    routes.showModal();
  }
  names.forEach((name, i) => {
    const b = document.createElement("button");
    b.textContent = name;
    b.onclick = () => ride(i);
    $("#stops").append(b);
  });
  $("#cancel").onclick = () => routes.close();
  taxi.onclick = hail;
  hint.onclick = () => {
    if (flight) return finish();
    if (state === "ride") return endRide(true);
    if (entry < 1) {
      entry = 1;
      return;
    }
    if (near >= 0) visit(near);
    else $("#map").click();
  };
  addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || world.hidden || $("dialog[open]")) return;
    if (flight) {
      e.preventDefault();
      return finish();
    }
    if (state === "ride" && e.code === "Escape") return endRide(true);
    if (!active()) return;
    if (e.code === "KeyT") return hail();
    if (e.code === "KeyE" && !e.repeat && near >= 0) return visit(near);
    if (e.code.startsWith("Arrow")) e.preventDefault();
    keys.add(e.code);
    entry = 1;
  });
  addEventListener("keyup", (e) => keys.delete(e.code));
  addEventListener("blur", () => keys.clear());
  addEventListener("pointermove", (e) => {
    pointer.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
    if (!drag || drag.id !== e.pointerId || !active()) return;
    const x = e.clientX - drag.x,
      y = e.clientY - drag.y;
    if (Math.abs(x) + Math.abs(y) > 4) drag.pan = true;
    if (drag.pan) {
      heading = drag.heading - x * 0.006;
      pitch = clamp(drag.pitch + y * 0.004, -0.055, 0.54);
      goal = null;
    }
  });
  canvas.onpointerdown = (e) => {
    if (flight) return finish();
    if (!active()) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId, heading, pitch };
  };
  canvas.onpointercancel = () => (drag = null);
  canvas.onpointerup = (e) => {
    if (!drag || !active()) return;
    const pan = drag.pan;
    drag = null;
    if (pan) return;
    cast.setFromCamera(
      {
        x: (e.clientX / innerWidth) * 2 - 1,
        y: 1 - (e.clientY / innerHeight) * 2,
      },
      cam,
    );
    if (cast.intersectObject(car.outside, true).length) return hail();
    for (let d = 0.1; d < 42; d += 0.085) {
      const at = cast.ray.at(d, projected);
      if (at.y <= floor(at.x, at.z)) {
        goal = at.clone();
        break;
      }
    }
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
    stick.firstElementChild.style.transform =
      "translate(" + joy.x * 30 + "px," + joy.y * 30 + "px)";
  };
  stick.onlostpointercapture = () => {
    joy.set(0, 0);
    stick.firstElementChild.style.transform = "";
  };
  const held = (k) => Number(keys.has(k));
  function walk(dt) {
    if (!active()) {
      keys.clear();
      return 0;
    }
    heading += (held("ArrowLeft") - held("ArrowRight")) * dt * 1.94;
    const side = held("KeyD") - held("KeyA") + joy.x,
      forward =
        held("KeyW") +
        held("ArrowUp") -
        held("KeyS") -
        held("ArrowDown") -
        joy.y;
    let x = side * Math.cos(heading) - forward * Math.sin(heading),
      z = -forward * Math.cos(heading) - side * Math.sin(heading);
    if (side || forward) goal = null;
    if (goal) {
      x = goal.x - p.x;
      z = goal.z - p.z;
      if (Math.hypot(x, z) < 0.15) {
        goal = null;
        return 0;
      }
      heading += delta(Math.atan2(-x, -z) - heading) * Math.min(1, dt * 4);
    }
    const len = Math.hypot(x, z),
      speed = keys.has("ShiftLeft") || keys.has("ShiftRight") ? 4.7 : 2.7;
    if (!len) {
      if (dirty) {
        savePosition([p.x, p.z]);
        dirty = false;
      }
      return 0;
    }
    const step = Math.min(speed * dt, len) / len,
      X = p.x + x * step,
      Z = p.z + z * step;
    if (walkable(X, Z)) put([X, Z]);
    else if (walkable(X, p.z) && Math.abs(x) > 0.01) put([X, p.z]);
    else if (walkable(p.x, Z) && Math.abs(z) > 0.01) put([p.x, Z]);
    else {
      goal = null;
      return 0;
    }
    player.rotation.y +=
      delta(Math.atan2(-x, -z) - player.rotation.y) * Math.min(1, dt * 14);
    if (!moved) {
      moved = true;
      move();
    }
    return speed;
  }
  const home = new T.Vector3(),
    focus = new T.Vector3(),
    eye = new T.Vector3(),
    target = new T.Vector3();
  const look = new T.Vector2();
  function camera(dt, mix) {
    look.lerp(pointer, 1 - Math.exp(-dt * 3.6));
    if (state === "ride") {
      route.elapsed += dt;
      const u = Math.min(1, route.elapsed / route.duration);
      const ease = u - Math.sin(2 * pi * u) / (2 * pi);
      angle = route.from + route.distance * ease;
      placeCab(angle, Math.sign(route.distance));
      car.charm.rotation.z =
        0.19 * Math.sin(t * 4) +
        Math.sign(route.distance) * 0.17 * Math.sin(u * pi);
      car.body.updateMatrixWorld();
      const narrow = cam.aspect < 0.85;
      cam.position
        .set(
          narrow ? -0.077 : -0.316,
          1.012 + 0.008 * Math.sin(t * 8),
          narrow ? 0.32 : 0.18,
        )
        .applyMatrix4(car.body.matrixWorld);
      target
        .set(
          narrow ? 0.094 + look.x * 0.23 : -0.31 + look.x * 1.28,
          0.976 - look.y * 0.48,
          -2.1,
        )
        .applyMatrix4(car.body.matrixWorld);
      cam.lookAt(target);
      cam.fov = narrow ? 74 : 65;
      cam.clearViewOffset();
      cam.updateProjectionMatrix();
      if (u >= 1) {
        endRide(true);
        camera(dt, 1);
      }
      return;
    }
    const mobile = cam.aspect <= 0.94,
      framing = mobile
        ? Math.max(39, 20 / cam.aspect)
        : Math.max(23.5, 38.8 / cam.aspect);
    const azimuth =
      (mobile ? 0.303 : 0.218) +
      look.x * (mobile ? 0.02 : 0.084) +
      Math.sin(t * 0.129) * (mobile ? 0.01 : 0.024);
    const openingFov = mobile ? 42 : 32,
      distance = framing / (2 * Math.tan((pi * openingFov) / 360));
    focus.set(0, mobile ? 2.32 : 1.92, 0);
    home
      .set(
        Math.sin(azimuth) * 0.991,
        (mobile ? 0.054 : 0.116) + look.y * 0.022,
        Math.cos(azimuth) * 0.991,
      )
      .multiplyScalar(distance)
      .add(focus);
    // Keep the lens in front of buildings and cliffs when backing up.
    let range = mobile ? 3.65 : 3.14;
    for (let f = 0.18; f <= range; f += 0.12) {
      const x = p.x + Math.sin(heading) * f,
        z = p.z + Math.cos(heading) * f;
      if (blocked(x, z) || z < -13.9 || Math.abs(x) > 14.2) {
        range = Math.max(0.74, f - 0.15);
        break;
      }
    }
    zoom = range < zoom ? range : lerp(zoom, range, 1 - Math.exp(-dt * 7));
    eye.set(
      p.x + Math.sin(heading) * zoom,
      p.y + 1.32 + zoom * Math.sin(pitch),
      p.z + Math.cos(heading) * zoom,
    );
    target.set(
      p.x - Math.sin(heading) * 2,
      p.y + 1.37 - 2 * Math.sin(pitch),
      p.z - Math.cos(heading) * 2,
    );
    cam.position.copy(home).lerp(eye, mix);
    focus.lerp(target, mix);
    cam.lookAt(focus);
    cam.fov = lerp(openingFov, 62, mix);
    cam.setViewOffset(
      innerWidth,
      innerHeight,
      (mobile ? 0 : -0.213) * innerWidth * (1 - mix),
      (mobile ? 0.192 : -0.008) * innerHeight * (1 - mix),
      innerWidth,
      innerHeight,
    );
    cam.updateProjectionMatrix();
  }
  function labels() {
    near = -1;
    let nd = 1.86;
    const riding = state === "ride";
    world.classList.toggle("riding", riding);
    markers.forEach((b, i) => {
      const [x, z] = spots[i],
        d = Math.hypot(p.x - x, p.z - z);
      if (d < nd) {
        nd = d;
        near = i;
      }
      projected.set(x, floor(x, z) + 1.94, z).project(cam);
      b.hidden =
        entry < 1 ||
        riding ||
        d > 11 ||
        projected.z > 1 ||
        projected.z < 0 ||
        Math.abs(projected.x) > 1 - 110 / innerWidth ||
        projected.y > 1 - 215 / innerHeight ||
        projected.y < -0.68 ||
        d < 1.05;
      if (!b.hidden) {
        b.classList.toggle("lit", !!lit(i));
        b.style.left = (1 + projected.x) * 50 + "%";
        b.style.top = (1 - projected.y) * 50 + "%";
      }
    });
    const msg = flight
      ? "Skip flight"
      : riding
        ? "Arrive now · " + names[route.index]
        : entry < 1
          ? "Skip arrival"
          : near >= 0
            ? "E  ·  " + names[near]
            : "M  ·  City map";
    if (hint.textContent !== msg) hint.textContent = msg;
  }
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (world.hidden || document.hidden) {
      keys.clear();
      return;
    }
    if ($("dialog[open]") && last > 0 && canvas.dataset.ready) {
      keys.clear();
      return;
    }
    t += dt;
    const speed = walk(dt);
    if (state !== "overview") entry = Math.min(1, entry + dt * 0.44);
    let mix = entry ** 2 * (3 - 2 * entry);
    const night = forcedNight ?? full();
    if ($("#night").getAttribute("aria-pressed") !== String(night))
      updateNightIcon();
    phase = lerp(phase, Number(night), 1 - Math.exp(-dt * 2.8));
    sky.intensity = lerp(1.22, 0.39, phase);
    sun.intensity = lerp(1.93, 0.86, phase);
    rim.intensity = lerp(3.16, 1.21, phase);
    sky.color.set(0xffeee6).lerp(new T.Color(0x778dde), phase);
    sun.color.set(0xffc38b).lerp(new T.Color(0x94b9ff), phase);
    rim.position.set(-11.2, lerp(1.5, 2.87, phase), -28);
    rim.color.set(0xffab5e).lerp(new T.Color(0xa6caff), phase);
    sun.position.set(13, 20, 15);
    scene.fog.near = lerp(Math.max(53, cam.aspect < 0.94 ? 66 : 53), 17, mix);
    scene.fog.far = lerp(116, 78, mix);
    scene.fog.color.set(0x836586).lerp(new T.Color(0x172641), phase);
    animate(t, lit, phase);
    explorer.animate(t, dt, speed);
    camera(dt, mix);
    if (flight) {
      flight.elapsed += dt;
      const f = flight.elapsed / 5.6;
      if (f >= 0.5 && city !== flight.i) land(flight.i);
      if (f >= 1) {
        finish();
        camera(dt, mix);
      } else {
        flightView(f, cam);
        mix = 1;
      }
    }
    cam.updateMatrixWorld();
    labels();
    const horizon = clamp(
      0.5 +
        cam.getWorldDirection(projected).y /
          (2 * Math.tan((cam.fov * pi) / 360)),
      0.01,
      0.79,
    );
    ocean(t, mix, phase, horizon, rim.position);
    if (!canvas.dataset.ready) canvas.dataset.ready = "true";
  }
  car.inside.visible = false;
  requestAnimationFrame(frame);
  return { travel, enter };
}
