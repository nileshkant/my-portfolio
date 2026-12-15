import { avenue, projects } from "./projects.js";
import { captureFronts, storefronts } from "./storefront.js";
import { assembleCity } from "./scenery.js";
import { advance, hitsCab, barriers } from "./collisions.js";
import * as T from "three";
import { road, spots, stops } from "./geometry.js";
import { district } from "./district.js";
import { chapters } from "./journey.js";
import { airplane, itinerary } from "./flight.js";
import { walker, cab } from "./travelers.js";
import { tide } from "./tide.js";

export async function cityWorld({
  names,
  labels,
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
      stencil: true,
      alpha: true,
      powerPreference: "high-performance",
    }),
    canvas = renderer.domElement;
  world.append(canvas);
  canvas.setAttribute("aria-label", "Interactive city view");
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(32, 1, 0.035, 180);
  cam.layers.enable(1);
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
  // The mesh worker accepts one district at a time, including fast scrolls followed by a flight.
  let queue = Promise.resolve();
  function prepare(index) {
    const load = queue.then(() => buildDistrict(index));
    queue = load.catch(() => {});
    return load;
  }
  async function buildDistrict(index) {
    const start = performance.now();
    const root = new T.Group(),
      bounds = barriers(index);
    let ready;
    seed = 71 + index * 217;
    const animate = district(index, root, random, bounds, (land, wind) => {
      const buildings = captureFronts(land);
      ready = assembleCity(land, wind).then(() => storefronts(land, buildings));
    });
    performance.measure("district", { start });
    const shops = await ready;
    return { root, bounds, animate, shops };
  }
  const initial = prepare(city);
  // Give input and the loading UI a paint opportunity between setup tasks.
  if (globalThis.scheduler?.yield) await scheduler.yield();
  const flightView = airplane(renderer);
  const explorer = walker(scene),
    car = cab(scene),
    ocean = tide(renderer, scene, cam, random);
  let { root: cityRoot, bounds, animate, shops } = await initial;
  scene.add(cityRoot);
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
    b.innerHTML =
      "<b>" +
      String(i + 1).padStart(2, "0") +
      "</b><span>" +
      labels[i] +
      "<small>" +
      name +
      "</small></span>";
    b.onclick = () => {
      travel(i);
      visit(i);
    };
    world.append(b);
    return b;
  });
  const radar = document.createElement("div");
  radar.id = "radar";
  radar.setAttribute("aria-label", "Local stops");
  radar.innerHTML = '<div class="ring"></div><i></i>';
  const compass = radar.querySelector("i");
  const stopTitle = document.createElement("span");
  radar.append(stopTitle);
  const blips = spots.map(([x, z], i) => {
    const b = document.createElement("button");
    b.textContent = String(i + 1);
    b.ariaLabel = labels[i] + " · " + names[i];
    b.onmouseenter = b.onfocus = () => {
      stopTitle.textContent = labels[i];
    };
    b.onmouseleave = b.onblur = () => {
      stopTitle.textContent = "";
    };
    b.style.left = 50 + x * 3.08 + "%";
    b.style.top = 50 + z * 3.08 + "%";
    b.onclick = () => markers[i].click();
    radar.append(b);
    return b;
  });
  world.append(radar);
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
    if (flight || i === city) return;
    if (state === "ride") endRide(false);
    browse(false);
    hovered = null;
    $("#toast").hidePopover?.();
    const journey = (flight = { i, elapsed: 0, origin: city });
    new Promise((resolve) => requestAnimationFrame(resolve))
      .then(() => prepare(i))
      .then((destination) => {
        journey.destination = destination;
        if (journey.skip) finish();
      })
      .catch((error) => {
        console.error(error);
        flightView(1, cam);
        flight = null;
        document.body.classList.remove("flying");
        toast("Couldn’t load that city. Please try again.");
      });
    journey.progress = itinerary($("#ticket"), city, i);
    journey.progress(0);
    document.body.classList.add("flying");
    keys.clear();
    goal = null;
  }
  function dispose(root) {
    root.traverse((o) => {
      o.geometry?.dispose();
      o.material?.map?.dispose();
      o.material?.dispose();
    });
    scene.remove(root);
  }
  // Preview a work location without changing the traveller's saved position.
  let preview,
    requested,
    fetching = false;
  async function previewCity(index) {
    requested = index;
    if (preview && preview.index !== index) {
      dispose(preview.root);
      preview = null;
      cityRoot.visible = true;
    }
    if (index == null || index === city || preview || fetching) return;
    fetching = true;
    try {
      const district = await prepare(index);
      if (requested !== index) dispose(district.root);
      else {
        preview = { ...district, index };
        cityRoot.visible = false;
        scene.add(preview.root);
      }
    } catch (error) {
      console.error(error);
    } finally {
      fetching = false;
      if (requested !== index) previewCity(requested);
    }
  }
  function land(i) {
    dispose(cityRoot);
    city = i;
    ({ root: cityRoot, bounds, animate, shops } = flight.destination);
    scene.add(cityRoot);
    animate(t, lit, phase, 0, null);
    explorer.setCity(city);
    put(spots[0]);
    heading = 0;
    pitch = 0.16;
    player.rotation.y = 0;
    angle = -0.3;
    placeCab(angle);
    saveCity(i);
    savePosition(spots[0]);
    updateLocation();
  }
  function finish() {
    if (!flight) return;
    if (!flight.destination) {
      flight.skip = true;
      $("#hint").textContent = "Preparing arrival…";
      return;
    }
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
    b.ariaLabel = b.title = dark ? "Switch to daylight" : "Switch to night";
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
    angle = -0.3,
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
  const strip = $("#streetNav"),
    shopLabel = $("#shopLabel");
  let browsing = false,
    selected = 0,
    reading = null,
    pageMix = 0,
    landmarkMix = 0,
    orbit = 0,
    orbitAngle = 0,
    scrollAt = 0,
    blend = 0,
    hovered = null,
    pointerDirty = false,
    edgeWidth = 0,
    lastPick = -1,
    lastEdge = null;
  const shopEye = new T.Vector3(),
    shopLook = new T.Vector3();
  const address = (stop, project) =>
    avenue.findIndex(
      (a) =>
        a.stop === stop && (project === undefined || a.project === project),
    );
  const titleFor = (front) => projects[front.project] ?? labels[front.stop];
  function openBuilding(front) {
    visit(front.stop, front.project);
  }
  function browse(on, index = selected) {
    if (!browsing && on) scrollAt = index;
    if (on && (state !== "walk" || flight)) return;
    browsing = on;
    hovered = null;
    goal = null;
    keys.clear();
    document.body.classList.toggle("browsing", on);
    if (!on) {
      $("#buildingTip").hidden = true;
      shops.highlight(null, 0);
      canvas.style.cursor = "";
      return;
    }
    selected = clamp(index, 0, avenue.length - 1);
    shopLabel.textContent = titleFor(avenue[selected]) + "  ↗";
    strip.querySelectorAll(".station").forEach((el, i) => {
      el.setAttribute("aria-pressed", String(i === selected));
      el.classList.toggle("visited", !!lit(avenue[i].stop));
    });
    $("#streetPrev").disabled = selected === 0;
    $("#streetNext").disabled = selected === avenue.length - 1;
  }
  $("#browse").onclick = () => browse(true, address(Math.max(near, 0)));
  $("#leaveStreet").onclick = () => browse(false);
  $("#streetPrev").onclick = () => browse(true, selected - 1);
  $("#streetNext").onclick = () => browse(true, selected + 1);
  shopLabel.onclick = () => openBuilding(avenue[selected]);
  avenue.forEach((building, i) => {
    const title = titleFor(building);
    const b = document.createElement("button");
    b.className = "station";
    b.title = b.ariaLabel = title;
    b.onclick = () => browse(true, i);
    $("#stations").append(b);
  });
  let wheelTime = -Infinity;
  addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < 6) return;
      if (
        state === "overview" &&
        !world.hidden &&
        !flight &&
        !$("dialog[open]") &&
        e.deltaY > 0
      ) {
        $("#start").click();
      }
      if (!active()) return;
      e.preventDefault();
      if (performance.now() - wheelTime < 430) return;
      wheelTime = performance.now();
      browse(true, browsing ? selected + Math.sign(e.deltaY) : 0);
    },
    { passive: false },
  );
  function focusStreet(dt) {
    const open = reading !== null;
    const street = browsing || open;
    const destination =
      reading === -1 ? (avenue.length - 1) / 2 : (reading ?? selected);
    const step = (value, on, rate) =>
      reduced ? Number(on) : clamp(value + (on ? 1 : -1) * dt * rate, 0, 1);
    if (street) landmarkMix = step(landmarkMix, reading === -1, 1.8);
    pageMix = step(pageMix, open, 1.8);
    blend = step(blend, street, open || pageMix ? 1.8 : 0.92);
    orbitAngle = reduced ? orbit : T.MathUtils.damp(orbitAngle, orbit, 9, dt);
    if (street)
      scrollAt = reduced
        ? destination
        : T.MathUtils.damp(scrollAt, destination, 7.4, dt);
    if (!blend) return;
    const x = lerp(
      avenue[0].x,
      avenue.at(-1).x,
      scrollAt / (avenue.length - 1),
    );
    const u = blend * blend * (3 - 2 * blend);
    const distance =
      cam.aspect < 0.85 ? Math.max(10, 5.24 / cam.aspect) : 10.35;
    shopEye.set(x + 2.48 + look.x * 0.74, 6.2 + look.y * 0.62, -15 + distance);
    const reveal = pageMix * pageMix * (3 - 2 * pageMix);
    const stacked = innerWidth <= 800;
    const width = stacked ? 1 : 0.46,
      height = stacked ? 0.32 : 1;
    const yaw = 0.25 + orbitAngle;
    shopEye.x = lerp(shopEye.x, x + Math.sin(yaw) * 10.6, reveal);
    shopEye.z = lerp(shopEye.z, -15 + Math.cos(yaw) * 10.6, reveal);
    const monument = landmarkMix ** 2 * (3 - 2 * landmarkMix);
    shopEye.y += monument * 1.8;
    shopEye.z += monument * 15;
    shopLook.set(x, 2.89 + monument * 1.3, -15 + 15 * monument);
    cam.position.lerp(shopEye, u);
    cam.position.y += Math.sin(u * Math.PI) * 15;
    focus.lerp(shopLook, u);
    cam.lookAt(focus);
    cam.fov = lerp(cam.fov, cam.aspect < 0.85 ? 60 : 51, u);
    if (reveal) {
      // Fit the facade to the unobscured part of the existing canvas.
      const span = Math.max(
        (9.4 + monument * 4.6) / height,
        (7.6 + monument * 6) / (cam.aspect * width),
      );
      cam.fov = lerp(cam.fov, (2 * Math.atan(span / 22.2) * 180) / pi, reveal);
      cam.setViewOffset(
        innerWidth,
        innerHeight,
        (innerWidth * (1 - width) * reveal) / 2,
        (innerHeight * (1 - height) * reveal) / 2,
        innerWidth,
        innerHeight,
      );
    } else cam.clearViewOffset();
    cam.updateProjectionMatrix();
  }
  function pickFront() {
    cast.setFromCamera({ x: pointer.x * 2, y: -pointer.y * 2 }, cam);
    const taxiHit = browsing
      ? null
      : cast.intersectObject(car.outside, true)[0];
    cast.far = taxiHit?.distance ?? Infinity;
    const building = shops.pick(cast, !browsing);
    cast.far = Infinity;
    return building;
  }
  function updateOutline(dt) {
    if (
      pointerDirty &&
      active() &&
      !drag &&
      (browsing ? blend === 1 : entry === 1 && t - lastPick > 0.08)
    ) {
      lastPick = t;
      hovered = pickFront();
      pointerDirty = false;
    }
    const item =
      active() && !drag
        ? hovered ||
          (browsing &&
            blend > 0.85 &&
            shops.fronts.find((b) => b.main && b.x === avenue[selected].x))
        : null;
    if (lastEdge !== item) edgeWidth = 0;
    lastEdge = item;
    edgeWidth = reduced ? 3 : T.MathUtils.damp(edgeWidth, 3, 17, dt);
    shops.highlight(item, edgeWidth);
    if (browsing && blend === 1 && Math.abs(scrollAt - selected) < 0.025) {
      if (strip.dataset.focused !== String(selected))
        strip.dataset.focused = String(selected);
    } else if (strip.hasAttribute("data-focused")) delete strip.dataset.focused;
    canvas.style.cursor = hovered ? "pointer" : browsing ? "grab" : "";
    const tip = $("#buildingTip");
    tip.hidden = !hovered || !item;
    if (!tip.hidden) {
      tip.textContent =
        (hovered.landmark ? chapters[city].place : titleFor(hovered)) + "  ↗";
      tip.style.left =
        clamp((pointer.x + 0.5) * innerWidth, 85, innerWidth - 85) + "px";
      tip.style.top =
        clamp((pointer.y + 0.5) * innerHeight - 52, 75, innerHeight - 80) +
        "px";
    }
  }
  function active() {
    return !flight && !world.hidden && !$("dialog[open]") && state === "walk";
  }
  function walkable(x, z) {
    return Math.abs(x) < 13.21 && z < 14.34 && z > -13.35 && !blocked(x, z);
  }
  function blocked(x, z, r = 0.44) {
    return bounds.blocked(x, z, r) || hitsCab(x, z, r, car.body);
  }
  function floor(x, z) {
    const r = Math.hypot(x, z);
    return r < 7.7 ? 0.16 : r < 8.6 ? 0.08 : r < 11.5 ? 0.034 : 0.02;
  }
  function put([x, z]) {
    p.set(x, floor(x, z), z);
    dirty = true;
  }
  explorer.setCity(city);
  placeCab(angle);
  animate(0, lit, 0, 0, null);
  put(position && walkable(...position) ? position : spots[0]);
  function enter() {
    if (flight) finish();
    browse(false);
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
  function placeCab(a) {
    const [x, z] = road(a, 10.83);
    car.body.position.set(x, 0.045, z);
    car.body.rotation.order = "YXZ";
    car.body.rotation.set(0, a - pi / 2, 0);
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
      if (!reduced)
        canvas.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 320,
          easing: "ease-out",
        });
      toast(names[i] + " · " + labels[i]);
    }
    route = null;
    state = "walk";
    pitch = 0.24;
    routes.close();
    car.inside.visible = false;
    car.outside.visible = true;
    player.visible = true;

    placeCab(angle);
  }
  function ride(i) {
    routes.close();
    goal = null;
    entry = 1;
    keys.clear();
    const from = angle,
      diff = delta(stops[i] - from);
    const distance = diff < 0.28 ? diff + 2 * pi : diff;
    route = {
      index: i,
      from,
      distance,
      elapsed: 0,
      duration: 2.3 + distance * 1.65,
    };
    car.setRoute(names[i].toUpperCase());
    state = "ride";
    player.visible = false;
    car.outside.visible = false;
    car.inside.visible = true;
    pointer.set(0, 0);
    world.classList.add("riding");
    if (!reduced)
      canvas.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 390,
        easing: "ease-out",
      });
  }
  function hail(parked = false) {
    if (state !== "walk") return;
    browse(false);
    if (!parked) angle = Math.atan2(p.x, p.z) - 0.2;
    placeCab(angle);
    if (hitsCab(p.x, p.z, 0.55, car.body)) {
      angle -= 0.28;
      placeCab(angle);
    }
    routes.showModal();
  }
  names.forEach((name, i) => {
    const b = document.createElement("button");
    b.innerHTML =
      "<b>" +
      String(i + 1).padStart(2, "0") +
      "</b><span>" +
      labels[i] +
      "<small>" +
      name +
      "</small></span>";
    b.onclick = () => ride(i);
    $("#stops").append(b);
  });
  $("#cancel").onclick = () => routes.close();
  taxi.onclick = () => hail();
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
    if (browsing) {
      if (e.code === "Escape") browse(false);
      else if (["ArrowLeft", "ArrowRight"].includes(e.code))
        browse(true, selected + (e.code === "ArrowRight" ? 1 : -1));
      else if (e.code === "KeyE") openBuilding(avenue[selected]);
      return;
    }
    if (e.code === "KeyT") return hail();
    if (e.code === "KeyE" && !e.repeat && near >= 0) return visit(near);
    if (e.code.startsWith("Arrow")) e.preventDefault();
    keys.add(e.code);
    entry = 1;
  });
  addEventListener("keyup", (e) => keys.delete(e.code));
  addEventListener("blur", () => keys.clear());
  addEventListener("pointermove", (e) => {
    pointerDirty = e.target === canvas;
    if (!pointerDirty) hovered = null;
    pointer.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
    if (!drag || drag.id !== e.pointerId || !active()) return;
    const x = e.clientX - drag.x,
      y = e.clientY - drag.y;
    if (Math.abs(x) + Math.abs(y) > 4) drag.pan = true;
    if (drag.pan) {
      if (browsing) return;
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
    const swipe = drag.x - e.clientX,
      dragY = drag.y - e.clientY;
    drag = null;
    if (pan) {
      const travel = Math.abs(swipe) > Math.abs(dragY) ? swipe : dragY;
      if (browsing && Math.abs(travel) > 38)
        browse(true, selected + Math.sign(travel));
      return;
    }
    pointer.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
    const front = pickFront();
    if (front) {
      if (front.landmark) return chapter(chapters[city]);

      hovered = null;
      openBuilding(front);
      return;
    }
    if (browsing) return;
    cast.setFromCamera(
      {
        x: (e.clientX / innerWidth) * 2 - 1,
        y: 1 - (e.clientY / innerHeight) * 2,
      },
      cam,
    );
    if (cast.intersectObject(car.outside, true).length) return hail(true);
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
    if (!active() || browsing || blend > 0.1) {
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
    hovered = null;
    const step = Math.min(speed * dt, len) / len;
    const [X, Z] = advance(p.x, p.z, x * step, z * step, walkable);
    if (X === p.x && Z === p.z) {
      goal = null;
      return 0;
    }
    put([X, Z]);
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
      placeCab(angle);
      car.charm.rotation.z =
        0.19 * Math.sin(t * 4) +
        Math.sign(route.distance) * 0.17 * Math.sin(u * pi);
      car.body.updateMatrixWorld();
      const narrow = cam.aspect < 0.85;
      // Look along the bend instead of straight out over the pavement.
      const boarding = reduced
        ? 0
        : 1 - T.MathUtils.smootherstep(route.elapsed, 0, 0.7);
      cam.position
        .set(
          (narrow ? -0.077 : -0.316) - 0.17 * boarding,
          1.012 + 0.082 * boarding + 0.008 * Math.sin(t * 8),
          (narrow ? 0.32 : 0.18) + 0.38 * boarding,
        )
        .applyMatrix4(car.body.matrixWorld);
      target
        .set(
          narrow ? -0.31 + look.x * 0.35 : -0.84 + look.x * 1.28,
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
    // Sweep the camera boom against the same footprints used by the walker.
    let range = mobile ? 3.65 : 3.14;
    for (let f = 0.18; f <= range; f += 0.12) {
      const x = p.x + Math.sin(heading) * f,
        z = p.z + Math.cos(heading) * f;
      if (blocked(x, z, 0.15) || z < -13.9 || Math.abs(x) > 14.2) {
        range = Math.max(0.42, f - 0.15);
        break;
      }
    }
    zoom = range < zoom ? range : lerp(zoom, range, 1 - Math.exp(-dt * 7));
    // Rise above a close obstacle rather than pushing the camera through the avatar.
    const lift = Math.max(0, 2.1 - zoom) * 0.88;
    eye.set(
      p.x + Math.sin(heading) * zoom,
      p.y + 1.57 + zoom * Math.sin(pitch) + lift,
      p.z + Math.cos(heading) * zoom,
    );
    target.set(
      p.x - Math.sin(heading) * 2,
      p.y + 1.53 - 2 * Math.sin(pitch) - lift * 0.83,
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
  function updateMarkers() {
    near = -1;
    let nd = 1.86;
    const riding = state === "ride";
    world.classList.toggle("riding", riding);
    if ((state === "overview" && !flight) || browsing) return;
    const occupied = [];
    const narrow = innerWidth < 760;
    const safeTop = narrow
      ? innerHeight * 0.22 + 25
      : innerWidth <= 1080
        ? innerHeight * 0.13 + 63
        : innerHeight * 0.05 + 63;
    const half = narrow ? 62 : 76;
    const candidates = [];
    markers.forEach((b, i) => {
      const [x, z] = spots[i],
        d = Math.hypot(p.x - x, p.z - z);
      if (d < nd) {
        nd = d;
        near = i;
      }
      b.hidden = true;
      if (entry < 1 || riding || d > 18 || d < 1.45) return;
      projected.set(x, floor(x, z) + 2.24, z).project(cam);
      if (projected.z < 0 || projected.z > 1 || Math.abs(projected.x) > 1.08)
        return;
      const left = clamp(
        ((1 + projected.x) * innerWidth) / 2,
        half + 6,
        innerWidth - half - 6,
      );
      const top = clamp(
        ((1 - projected.y) * innerHeight) / 2,
        safeTop + 48,
        innerHeight * 0.72,
      );
      candidates.push({ d, left, top, b, i });
    });
    for (const { d, left, top, b, i } of candidates.sort((a, b) => a.d - b.d)) {
      if (innerWidth > 870 && left < 324 && top < innerHeight * 0.17 + 244)
        continue;
      if (occupied.length >= (narrow ? 2 : 4)) break;
      if (
        occupied.some(
          ([x, y]) =>
            Math.abs(x - left) < 2 * half + 6 && Math.abs(y - top) < 63,
        )
      )
        continue;
      if (
        top > innerHeight * 0.48 &&
        Math.abs(left - innerWidth / 2) < half + 55
      )
        continue;
      b.classList.toggle("lit", !!lit(i));
      b.style.left = left + "px";
      b.style.top = top + "px";
      b.hidden = false;
      occupied.push([left, top]);
    }
    compass.style.left = 50 + p.x * 2.23 + "%";
    compass.style.top = 50 + p.z * 2.23 + "%";
    compass.style.transform =
      "translate(-50%,-50%) rotate(" + -heading + "rad)";
    blips.forEach((b, i) => {
      b.classList.toggle("here", i === near);
      b.classList.toggle("seen", !!lit(i));
    });
    $("#controls").textContent =
      near >= 0
        ? names[near] + "　·　" + labels[near]
        : "WASD to walk　·　Drag to look　·　T for taxi";
    const msg = flight
      ? flight.skip
        ? "Preparing arrival…"
        : "Skip flight"
      : riding
        ? "Arrive now · " + names[route.index]
        : entry < 1
          ? "Skip arrival"
          : near >= 0
            ? (narrow ? "Open " : "E  ·  ") + labels[near]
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
    if (
      reading === null &&
      $("dialog[open]") &&
      last > 0 &&
      canvas.dataset.ready
    ) {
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
    sky.intensity = lerp(1.86, 0.39, phase);
    sun.intensity = lerp(2.28, 0.86, phase);
    rim.intensity = lerp(1.15, 1.21, phase);
    sky.color.set(0xf3fcff).lerp(new T.Color(0x778dde), phase);
    sun.color.set(0xfff4dd).lerp(new T.Color(0x94b9ff), phase);
    rim.position.set(-11.2, lerp(1.5, 2.87, phase), -28);
    rim.color.set(0xffebb8).lerp(new T.Color(0xa6caff), phase);
    sun.position.set(13, 20, 15);
    scene.fog.near = lerp(Math.max(53, cam.aspect < 0.94 ? 66 : 53), 17, mix);
    scene.fog.far = lerp(116, 78, mix);
    scene.fog.color.set(0x9edaf0).lerp(new T.Color(0x172641), phase);
    if (preview) preview.animate(t, lit, phase, dt, null);
    else animate(t, lit, phase, dt, player.visible ? p : null);
    explorer.animate(t, dt, speed);
    camera(dt, mix);
    if (flight) {
      if (flight.destination || flight.elapsed < 2.6) flight.elapsed += dt;
      const f = flight.elapsed / 5.6;
      flight.progress(Math.min(1, f));
      if (f >= 0.5 && city !== flight.i) land(flight.i);
      if (f >= 1) {
        finish();
        camera(dt, mix);
      } else {
        flightView(f, cam, phase);
        mix = 1;
      }
    }
    if (!flight && (state === "walk" || reading !== null || blend))
      focusStreet(dt);
    cam.updateMatrixWorld();
    updateOutline(dt);
    if (reading === null) updateMarkers();
    const horizon = clamp(
      0.5 +
        cam.getWorldDirection(projected).y /
          (2 * Math.tan((cam.fov * pi) / 360)),
      0.01,
      0.79,
    );
    ocean(t, mix, phase, horizon, rim.position);
    if (flight) flightView.draw(cam);
    if (!canvas.dataset.ready) {
      canvas.dataset.ready = "true";
      $("#preparing").hidden = true;
    }
  }
  car.inside.visible = false;
  requestAnimationFrame(frame);
  return {
    travel,
    enter,
    fly,
    browse,
    read(i, project, location) {
      previewCity(location);
      reading = i == null ? null : address(i, project);
      if (reading !== null && !blend) {
        landmarkMix = Number(reading === -1);
        scrollAt = reading === -1 ? (avenue.length - 1) / 2 : reading;
      }
      orbit = 0;
    },
    turn(delta) {
      orbit = clamp(orbit + delta, -0.87, 0.42);
    },
    alignStop(i, project, force = false) {
      if (browsing || force) browse(true, address(i, project));
    },
  };
}
