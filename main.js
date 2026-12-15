import { atlas, artifacts, chapters } from "./journey.js";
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
$("#glowhall").addEventListener("toggle", (event) => {
  if (!event.currentTarget.open) {
    trailer.pause();
    return;
  }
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
});
function restore() {
  trailer.pause();
  $("#models")?.remove();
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
dialog.addEventListener(
  "scroll",
  () => {
    const range = dialog.scrollHeight - dialog.clientHeight;
    dialog.style.setProperty(
      "--progress",
      range > 0 ? dialog.scrollTop / range : 0,
    );
  },
  { passive: true },
);
function locator() {
  const node = $("#locator");
  node.innerHTML =
    '<div id="atlasArt"></div><button id="openAtlas">All stops ↗</button>';
  $("#openAtlas").onclick = map;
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
      visit(2);
      const list = [...document.querySelectorAll("#work details")];
      list.forEach((el, i) => (el.open = i === job));
      list[job].scrollIntoView({ block: "center" });
    },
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
  show(info.name + " · " + info.place);
}
function show(title) {
  $("#place").textContent = title;
  clearTimeout(exit);
  locator();
  if (!dialog.open) dialog.showModal();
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
  dialog.scrollTop = 0;
}
function visit(i, project) {
  restore();
  light(i);
  game?.alignStop(i, project);
  current = sections[i];
  panel.append(current);
  if (i === 4) {
    const models = document.createElement("button");
    models.id = "models";
    models.textContent = "Browse project buildings →";
    models.onclick = async () => {
      close();
      await start();
      game?.alignStop(4, project, true);
    };
    current.querySelector("h2").after(models);
  }
  if (i === 4 && project !== undefined) {
    current
      .querySelectorAll("details")
      .forEach((d, j) => (d.open = j === project));
  }
  const next = document.createElement("button");
  next.id = "readNext";
  next.textContent = labels[(i + 1) % labels.length] + "  →";
  next.onclick = () => visit((i + 1) % labels.length);
  panel.append(next);
  show(names[i] + " · " + labels[i]);
  if (i === 4 && project !== undefined)
    current.querySelector("details[open]").scrollIntoView({ block: "start" });
}
function map() {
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
  show("City Lights · Travel guide");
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
for (const [id, badge] of [
  ["work", 3],
  ["projects", 4],
  ["skills", 5],
]) {
  const items = [...$("#" + id).querySelectorAll("details")];
  items.forEach(
    (el, i) =>
      (el.ontoggle = () => {
        if (!el.open || !dialog.open) return;
        data[id] ??= [];
        if (!data[id].includes(i)) data[id].push(i);
        save();
        if (data[id].length === items.length) award(badge);
      }),
  );
}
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
