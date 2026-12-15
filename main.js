import {
  atlas,
  artifacts,
  chapters,
  pins,
  routeSigns,
  clients,
  employers,
} from "./journey.js";
import {
  createIcons,
  VolumeX,
  Volume2,
  Map,
  BriefcaseBusiness,
  CarTaxiFront,
  Plane,
  Moon,
  Sun,
  Compass,
  ArrowUpRight,
  Github,
  Linkedin,
  Mail,
  X,
} from "lucide";
const $ = (s) => document.querySelector(s),
  body = document.body,
  dialog = $("dialog:not(#routes):not(#destinations)"),
  panel = $("#panel"),
  article = $("article"),
  sections = [...article.children];
const names = [
  "City Square",
  "The Chai Shop",
  "Career Avenue",
  "Trading Tower",
  "The Workshop",
  "Skill Garden",
  "Broadcast Tower",
  "Hall of Fame",
  "Post Office",
];
const labels = [
  "Welcome",
  "About",
  "Experience",
  "Trading",
  "Projects",
  "Skills",
  "The Fault",
  "Stats",
  "Contact",
];
const achievements = [
  "First Steps",
  "First Stop",
  "Market Open",
  "Time Traveller",
  "Crate Digger",
  "Green Thumb",
  "Tuned In",
  "Rubber Duck",
  "Cutting Chai",
  "Speedrunner",
  "Night Owl",
  "City Fully Lit",
  "Time Is Money",
  "Archaeologist",
];
const icons = () =>
  createIcons({
    icons: {
      VolumeX,
      Volume2,
      Map,
      BriefcaseBusiness,
      CarTaxiFront,
      Plane,
      Moon,
      Sun,
      Compass,
      ArrowUpRight,
      Github,
      Linkedin,
      Mail,
      X,
    },
  });
let data = {};
try {
  data = JSON.parse(localStorage.cityLights || "{}");
} catch {}
const save = () => {
  try {
    localStorage.cityLights = JSON.stringify(data);
  } catch {}
};
let timer,
  game,
  audio,
  current,
  loading,
  chai = 0;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.showPopover?.();
  clearTimeout(timer);
  timer = setTimeout(() => el.hidePopover?.(), 2800);
}
function tone(freq) {
  if (!audio || audio.state !== "running") return;
  const o = audio.createOscillator(),
    g = audio.createGain();
  o.frequency.value = freq;
  o.connect(g).connect(audio.destination);
  g.gain.value = 0.08;
  g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 1);
  o.start();
  o.stop(audio.currentTime + 1);
}
$("#sound").onclick = async () => {
  if (!audio) {
    audio = new AudioContext();
    const wave = audio.createBuffer(1, audio.sampleRate * 5, audio.sampleRate),
      samples = wave.getChannelData(0);
    let v = 0;
    for (let i = 0; i < samples.length; i++)
      samples[i] = v =
        v * 0.98 +
        (Math.random() - 0.5) *
          0.014 *
          Math.sin((i / samples.length) * Math.PI) ** 2;
    const sea = audio.createBufferSource();
    sea.buffer = wave;
    sea.loop = true;
    sea.connect(audio.destination);
    sea.start();
  } else if (audio.state === "running") await audio.suspend();
  else await audio.resume();
  const on = audio.state === "running",
    el = $("#sound");
  el.title = el.ariaLabel = on ? "Sound on" : "Sound off";
  el.innerHTML = '<i data-lucide="' + (on ? "volume-2" : "volume-x") + '"></i>';
  icons();
  tone(660);
};
const count = () => data.lit?.length || 0;
function update() {
  $(".trail").innerHTML = Array.from(
    { length: 8 },
    (_, i) => '<i class="' + (i < count() ? "on" : "") + '"></i>',
  ).join("");
  $("#count span").textContent = count() + " / 8 stops visited";
  $("#awards").innerHTML =
    "<h3>Your achievements</h3>" +
    achievements
      .map(
        (a, i) =>
          '<span class="' +
          (data.badges?.includes(i) ? "" : "dim") +
          '">✦ ' +
          a +
          "</span>",
      )
      .join("") +
    '<p><button id="reset">Reset my progress</button></p>';
  $("#reset").onclick = () => {
    if (confirm("Reset all stops and achievements?")) {
      data = { flat: data.flat };
      save();
      location.reload();
    }
  };
  $("#contact h2").textContent =
    count() === 8 ? "You lit the whole city. Say hello." : "Say hello";
  save();
}
function award(id, msg) {
  data.badges ??= [];
  if (data.badges.includes(id)) return;
  data.badges.push(id);
  update();
  toast(msg || achievements[id]);
}
function light(i) {
  data.lit ??= [];
  if (i === 8 || data.lit.includes(i)) return;
  data.start ??= Date.now();
  data.lit.push(i);
  tone(550);
  setTimeout(() => tone(825), 140);
  update();
  award(1);
  toast("Stop visited. " + (8 - count()) + " to go.");
  if (i === 3) award(2, "Market open. No real money was harmed.");
  if (count() === 8) {
    if (Date.now() - data.start < 120000) award(9);
    award(11, "City fully lit. The night sky is yours.");
    setTimeout(() => tone(1100), 320);
  }
}
const trailer = $("#trailer");
$("#playTrailer").onclick = () => {
  if (!trailer.paused) return trailer.pause();
  trailer.hidden = false;
  const ratio = matchMedia("(max-width: 600px) and (orientation: portrait)")
    .matches
    ? "9x16"
    : "16x9";
  const base = "/glowhall-" + ratio;
  if (trailer.getAttribute("src") !== base + ".mp4") {
    trailer.poster = base + ".jpg";
    trailer.src = base + ".mp4";
    trailer.style.aspectRatio = ratio.replace("x", "/");
  }
  trailer.play().catch(() => {
    /* Native controls remain available. */
  });
};
trailer.onplay = () => ($("#playTrailer").textContent = "Ⅱ Pause trailer");
trailer.onpause = () => ($("#playTrailer").textContent = "▶ Play trailer");
const locatorNode = $("#locator");
const stacked = matchMedia("(max-width: 800px)");
const scroller = () =>
  stacked.matches && !dialog.classList.contains("atlas") ? panel : dialog;
let activeJob,
  activeProject,
  entries = [],
  mobileLayout = stacked.matches;
const seen = new IntersectionObserver((records) => {
  for (const record of records) {
    if (
      !record.isIntersecting ||
      !dialog.open ||
      !current?.contains(record.target)
    )
      continue;
    const id = current.id,
      i = entries.indexOf(record.target);

    data[id] ??= [];
    if (!data[id].includes(i)) {
      data[id].push(i);
      save();
      if (data[id].length === entries.length)
        award({ work: 3, projects: 4, skills: 5 }[id]);
    }
  }
});
function restore() {
  seen.disconnect();
  entries = [];
  activeProject = activeJob = undefined;
  trailer.pause();
  $("#models")?.remove();
  $(".routeSigns")?.remove();
  if (current) {
    article.insertBefore(
      current,
      sections[sections.indexOf(current) + 1] || null,
    );
    current = null;
  }
  $("iframe")?.remove();
  $("#watch").hidden = false;
  dialog.classList.remove("atlas");
  panel.replaceChildren();
}
let exit;
function close() {
  if (!dialog.open) return;
  trailer.pause();
  game?.read(null);
  body.classList.remove("reading");
  dialog.close();
  clearTimeout(exit);
  // Keep the contents mounted for the native overlay exit transition.
  exit = setTimeout(() => {
    if (!dialog.open) restore();
  }, 240);
}
$("#close").onclick = close;
dialog.oncancel = (e) => {
  e.preventDefault();
  close();
};
function showJob(job) {
  if (job === activeJob) return;
  entries.forEach((entry, i) => entry.classList.toggle("here", i === job));
  activeJob = job;
  const rows = clients.filter((row) => row[3] === job);
  const city = rows[0][2];
  const [x, y] = pins[city];
  const button = $("#openAtlas");
  button.querySelector("circle").setAttribute("cx", x);
  button.querySelector("circle").setAttribute("cy", y);
  button.querySelector("span").textContent = chapters[city].name + " ↗";
  button.setAttribute(
    "aria-label",
    "Map of " + employers[job] + " in " + chapters[city].name,
  );
  button.onclick = () => map(city, job);
  $("#sceneTitle").textContent =
    employers[job] +
    " · " +
    [...new Set(rows.map((row) => row[1]))].join(" / ");
  game?.read(-1, undefined, city);
}
function followPage() {
  if (!dialog.open || mobileLayout !== stacked.matches) return;
  const el = scroller();
  const range = el.scrollHeight - el.clientHeight;
  dialog.style.setProperty("--progress", range > 0 ? el.scrollTop / range : 0);
  if (!entries.length || !["projects", "work"].includes(current?.id)) return;
  const line = el.getBoundingClientRect().top + el.clientHeight * 0.3;
  const index =
    range > 0 && el.scrollTop >= range - 2
      ? entries.length - 1
      : Math.max(
          0,
          entries.findLastIndex(
            (block) => block.getBoundingClientRect().top <= line,
          ),
        );
  if (current.id === "work") return showJob(index);
  if (activeProject === index) return;
  activeProject = index;
  if (index !== 1) trailer.pause();
  entries.forEach((block, i) => block.classList.toggle("here", index === i));
  $("#sceneTitle").textContent = entries[index].querySelector("h3").textContent;
  game?.read(4, index);
  game?.alignStop(4, index);
}
for (const el of [dialog, panel])
  el.addEventListener("scroll", followPage, { passive: true });
stacked.addEventListener("change", () => {
  mobileLayout = stacked.matches;
  if (
    dialog.open &&
    (activeProject ?? activeJob) !== undefined &&
    entries.length
  )
    jump(activeProject ?? activeJob);
});
window.addEventListener("resize", followPage);
function jump(index) {
  entries[index].scrollIntoView({ block: "start" });
  followPage();
}
function locator(stop, focus, jobIndex) {
  const node = locatorNode;
  if (stop !== undefined) {
    const city = data.city || 0;
    const [x, y] = pins[city];
    node.innerHTML = `<button id="openAtlas" aria-label="Open the map">
      <svg viewBox="0 0 360 360" aria-hidden="true"><image href="/india.svg" width="360" height="360"/><circle cx="${x}" cy="${y}" r="26" fill="#edcc97" stroke="white" stroke-width="12"/></svg>
      <span>${chapters[city].name} ↗</span></button>
      <div id="streetSign"><button aria-label="Previous stop">←</button><strong id="sceneTitle"></strong><button aria-label="Next stop">→</button></div>`;
    $("#sceneTitle").textContent = current ? names[stop] : chapters[city].place;
    $("#openAtlas").onclick = map;
    node.querySelectorAll("#streetSign button").forEach((button, j) => {
      button.onclick = () => {
        const step = j ? 1 : -1;
        const index = activeProject ?? activeJob;
        if (index !== undefined && entries[index + step])
          return jump(index + step);
        const next = (stop + step + labels.length) % labels.length;
        visit(next, next === 4 && !j ? 3 : undefined);
      };
    });
    return;
  }
  node.innerHTML = '<div id="atlasArt"></div>';
  atlas(
    $("#atlasArt"),
    data.city || 0,
    async (i) => {
      close();
      await start(undefined, true);
      if (!game) return;
      if (i !== (data.city || 0)) game.fly(i);
      else {
        await start(0);
        chapter(chapters[i]);
      }
    },
    (job) => {
      visit(2, undefined, job);
    },
    focus,
    jobIndex,
  );
}
function chapter(info) {
  restore();
  panel.innerHTML =
    "<h2>" +
    info.title +
    "</h2><small>" +
    info.era +
    "</small><p>" +
    info.story +
    '</p><p class="prop">Carrying · ' +
    artifacts[data.city || 0] +
    '</p><button class="primary">' +
    labels[info.panel] +
    " →</button>";
  panel.querySelector("button").onclick = () => visit(info.panel);
  show(info.name + " · " + info.place, info.panel);
}
let dragX;
locatorNode.onpointerdown = (e) => {
  if (e.target !== locatorNode || !body.classList.contains("reading")) return;
  dragX = e.clientX;
  locatorNode.setPointerCapture(e.pointerId);
};
locatorNode.onpointermove = (e) => {
  if (!locatorNode.hasPointerCapture(e.pointerId) || dragX == null) return;
  game?.turn(((dragX - e.clientX) / locatorNode.clientWidth) * 1.8);
  dragX = e.clientX;
};
locatorNode.onlostpointercapture = () => (dragX = null);
function show(title, stop, project, focus, jobIndex) {
  $("#place").textContent = title;
  clearTimeout(exit);
  body.classList.toggle("reading", stop !== undefined);
  game?.read(stop !== undefined && !current ? -1 : stop, project);
  locator(stop, focus, jobIndex);
  if (!dialog.open) dialog.showModal();
  $("#close").focus({ preventScroll: true });
  dialog.style.setProperty("--progress", 0);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    panel.animate(
      [
        { opacity: 0, transform: "translateY(24px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 390, easing: "cubic-bezier(.2,.8,.2,1)" },
    );
  }
  dialog.scrollTop = panel.scrollTop = 0;
  if (current) {
    entries = [...current.querySelectorAll(".entry")];
    entries.forEach((entry) => seen.observe(entry));
    if (stop === 3) showJob(0);
    if (stop === 2 && jobIndex !== undefined) jump(jobIndex);
    else if (project !== undefined) jump(project);
    else followPage();
  }
}
function visit(i, project, jobIndex) {
  restore();
  light(i);
  game?.alignStop(i, project);
  current = sections[i];
  panel.append(current);
  if (i < 2)
    current.querySelector("p").after(
      routeSigns((city) => {
        map();
        locatorNode.querySelectorAll(".pin")[city].click();
      }),
    );
  if (i === 4) {
    const models = document.createElement("button");
    models.id = "models";
    models.textContent = "Browse project buildings →";
    models.onclick = async () => {
      close();
      await start();
      game?.alignStop(4, activeProject, true);
    };
    current.append(models);
  }
  const next = document.createElement("button");
  next.id = "readNext";
  next.textContent = labels[(i + 1) % labels.length] + "  →";
  next.onclick = () => visit((i + 1) % labels.length);
  panel.append(next);
  $("#toast").hidePopover?.();
  if (i === 2 && jobIndex === undefined && data.city === 3) jobIndex = 1;
  show(names[i] + " · " + labels[i], i, project, undefined, jobIndex);
}
function map(focus, jobIndex) {
  if (typeof focus !== "number") focus = data.city || 0;
  restore();
  dialog.classList.add("atlas");
  panel.innerHTML =
    '<h2>City stops</h2><div id="places"></div><button id="quick">Recruiter mode</button>';
  names.forEach((name, i) => {
    const b = document.createElement("button");
    b.innerHTML =
      "<b>" +
      (data.lit?.includes(i) ? "✓" : String(i + 1).padStart(2, "0")) +
      "</b><span>" +
      labels[i] +
      "<small>" +
      name +
      "</small></span>";
    b.onclick = async () => {
      close();
      await start(i);
      if (game && !data.flat) visit(i);
    };
    $("#places").append(b);
  });
  $("#quick").onclick = () => flat(true);
  show("City Lights · Travel guide", undefined, undefined, focus, jobIndex);
}
$("#map").onclick = map;
$("#count").onclick = () => visit(7);
const tourRoute = [1, 2, 3, 0];
function story(active, city = data.city || 0) {
  body.classList.toggle("touring", active);
  $("#welcome").hidden = active;
  $("#story").hidden = !active;
  $("#tour strong").textContent = active ? "End tour" : "Follow my journey";
  if (!active) return;
  const index = tourRoute.indexOf(city),
    info = chapters[city];
  $("#story .eyebrow").textContent =
    "0" + (index + 1) + " / 04　·　" + info.era;
  $("#story h2").textContent = info.name;
  $("#story p").textContent = info.place;
  $("#continue").textContent =
    index === 3
      ? "View my work →"
      : "Fly to " + chapters[tourRoute[index + 1]].name + " →";
  document
    .querySelectorAll("#tour i")
    .forEach((dot, i) => dot.classList.toggle("reached", i <= index));
}
$("#tour").onclick = async () => {
  if (body.classList.contains("touring")) return story(false);
  await start(undefined, true);
  if (!game || body.matches(".flat,.playing,.flying")) return;
  story(true, 1);
  if (data.city !== 1) game.fly(1);
};
$("#walkHere").onclick = () => start(0);
$("#continue").onclick = () => {
  const city = data.city || 0;
  if (city === 0) return visit(2);
  game.fly(tourRoute[tourRoute.indexOf(city) + 1]);
};
function flat(value, manual = true) {
  if (value) {
    story(false);
    game?.browse(false);
  }
  close();
  if (value) restore();
  body.classList.toggle("flat", value);
  if (manual) {
    data.flat = value;
    save();
    if (value) award(12, "Time Is Money. Here’s the short version.");
  }
  $("#mode").innerHTML = value
    ? "Back to the city"
    : '<i data-lucide="briefcase-business"></i>Recruiter mode';
  icons();
  $("#world").hidden = value || !game;
  window.scrollTo(0, 0);
  if (!value && !game) start(undefined, true);
  if (!value && location.hash)
    history.replaceState(null, "", location.pathname);
}
$("#mode").onclick = () => flat(!body.classList.contains("flat"));
async function start(dest, overview = false) {
  if (!game) {
    if (!overview) toast("Approaching City Lights…");
    try {
      loading ??= import("./city.js").then((m) =>
        m.cityWorld({
          names,
          labels,
          chapter,
          visit,
          lit: (i) => data.lit?.includes(i),
          full: () => count() === 8,
          move: () => {
            award(0, "First Steps. The city is yours.");
            light(0);
          },
          toast,
          position: data.position,
          city: data.city || 0,
          saveCity: (i) => {
            data.city = i;
            if (body.classList.contains("touring")) story(true, i);
            save();
          },
          savePosition: (p) => {
            data.position = p;
            save();
          },
        }),
      );
      game = await loading;
    } catch (err) {
      console.error(err);
      flat(true, false);
      toast(
        "Your browser couldn’t draw the city. Here’s the one-page version.",
      );
      return;
    }
  }
  if (body.classList.contains("flat")) return;
  if (!overview) {
    story(false);
    body.classList.add("playing");
  }
  $("#world").hidden = false;
  if (overview) return;
  game.enter();
  if (dest !== undefined) {
    game.travel(dest);
    $("#toast").hidePopover?.();
  }
}
$("#start").onclick = () => start();
$("#duck").onclick = () =>
  award(7, "Rubber Duck found. He’s fixed more bugs than I have.");
$("#chai").onclick = () => {
  tone(260 + chai * 60);
  if (++chai >= 3) award(8, "Cutting Chai. Refuelled.");
  else toast("Cutting chai. Fuel for most of this city.");
};
$("#old").onclick = () =>
  award(
    13,
    "Archaeologist · Version 1. Playing with UI and focus on code quality.",
  );
$("#watch").onclick = () => {
  const f = document.createElement("iframe");
  f.title = "The Fault on YouTube";
  f.allow = "autoplay; fullscreen";
  f.src =
    "https://www.youtube-nocookie.com/embed/videoseries?list=UU3aJhztMpy0G0yQNrE9w3eQ&autoplay=1";
  $("#watch").hidden = true;
  $("#watch").after(f);
  award(6, "Tuned In. Shukriya for watching.");
};
const email = "nileshkant10@gmail.com";
$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(email);
    toast("Copied");
  } catch {
    toast(email);
  }
};
$("form").onsubmit = (e) => {
  e.preventDefault();
  const [name, from, topic, msg] = e.target.elements;
  location.href =
    "mailto:" +
    email +
    "?subject=" +
    encodeURIComponent(topic.value) +
    "&body=" +
    encodeURIComponent(msg.value + "\n\n" + name.value + " · " + from.value);
};
$("body").addEventListener("click", (e) => {
  if (e.target.closest('a[href="#trading"]') && dialog.open) {
    e.preventDefault();
    visit(3);
  }
  if (e.target.closest('a[href="#contact"]') && dialog.open) {
    e.preventDefault();
    visit(8);
  }
});
let typed = "";
window.addEventListener("keydown", (e) => {
  if (
    body.classList.contains("flat") ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    e.target.matches("input,textarea,select")
  )
    return;
  if (
    $("#routes").open ||
    $("#destinations").open ||
    body.classList.contains("flying")
  )
    return;
  if (e.key.toLowerCase() === "m")
    dialog.classList.contains("atlas") && dialog.open ? close() : map();
  typed = (typed + e.key).slice(-4);
  if (typed === "sudo")
    toast("Nice try. You’re already the admin of this city.");
});
update();
icons();
const fallback =
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  navigator.connection?.saveData ||
  navigator.deviceMemory <= 2 ||
  /bot|crawler|spider/i.test(navigator.userAgent) ||
  !document.createElement("canvas").getContext("webgl2");
if (
  (data.flat ?? fallback) ||
  sections.some((s) => location.hash === "#" + s.id)
) {
  flat(true, false);
  if (location.hash)
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
} else if (count())
  toast("Welcome back. You’ve visited " + count() + " of 8 stops.");
if (new Date().getHours() < 5)
  award(10, "Night Owl. Go to sleep. Then email me.");
console.info("Hey, fellow dev. We should probably talk: " + email);

if (!body.classList.contains("flat")) start(undefined, true);
