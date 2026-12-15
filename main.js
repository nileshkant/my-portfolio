import {
  createIcons,
  VolumeX,
  Volume2,
  Map,
  BriefcaseBusiness,
  Download,
  Github,
  Linkedin,
  Mail,
  X,
} from "lucide";
const $ = (s) => document.querySelector(s),
  body = document.body,
  dialog = $("dialog"),
  panel = $("#panel"),
  article = $("article"),
  sections = [...article.children];
const names = [
  "Arrival Dock",
  "The Cabin",
  "Timeline Bridge",
  "Trading Tower",
  "The Workshop",
  "Skill Garden",
  "Broadcast Tower",
  "Trophy Shrine",
  "Lighthouse",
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
  "Lantern Lighter",
  "Market Open",
  "Time Traveller",
  "Crate Digger",
  "Green Thumb",
  "Tuned In",
  "Rubber Duck",
  "Cutting Chai",
  "Speedrunner",
  "Night Owl",
  "Island Fully Lit",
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
      Download,
      Github,
      Linkedin,
      Mail,
      X,
    },
  });
let data = {};
try {
  data = JSON.parse(localStorage.isle || "{}");
} catch {}
const save = () => {
  try {
    localStorage.isle = JSON.stringify(data);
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
  $("#count span").textContent = count() + " / 8 lanterns lit";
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
    if (confirm("Reset all lanterns and achievements?")) {
      data = { flat: data.flat };
      save();
      location.reload();
    }
  };
  $("#contact h2").textContent =
    count() === 8 ? "You lit the whole island. Say hello." : "Say hello";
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
  toast("Lantern lit. " + (8 - count()) + " to go.");
  if (i === 3) award(2, "Market open. No real money was harmed.");
  if (count() === 8) {
    if (Date.now() - data.start < 120000) award(9);
    award(11, "Island fully lit. The lighthouse is on.");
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
  if (current) {
    article.insertBefore(
      current,
      sections[sections.indexOf(current) + 1] || null,
    );
    current = null;
  }
  $("iframe")?.remove();
  $("#watch").hidden = false;
  panel.replaceChildren();
}
function close() {
  dialog.close();
  restore();
}
$("#close").onclick = close;
dialog.oncancel = restore;
dialog.onclick = (e) => {
  if (
    e.target === dialog &&
    (e.clientX < dialog.offsetLeft ||
      e.clientX > dialog.offsetLeft + dialog.offsetWidth ||
      e.clientY < dialog.offsetTop ||
      e.clientY > dialog.offsetTop + dialog.offsetHeight)
  )
    close();
};
function show(title) {
  $("#place").textContent = title;
  dialog.showModal();
  dialog.scrollTop = 0;
}
function visit(i) {
  restore();
  light(i);
  current = sections[i];
  panel.append(current);
  show(names[i] + " · " + labels[i]);
}
function map() {
  restore();
  panel.innerHTML =
    '<h2>Island map</h2><div id="places"></div><p>Walk with WASD or arrow keys. Hold Shift to run. Press E to interact, M for the map, or tap a destination to travel.</p><button id="quick">Recruiter mode</button>';
  names.forEach((name, i) => {
    const b = document.createElement("button");
    b.innerHTML =
      '<img src="/lantern.svg" alt="" class="' +
      (data.lit?.includes(i) ? "" : "dim") +
      '">' +
      labels[i] +
      "<br>" +
      name;
    b.onclick = async () => {
      close();
      await start(i);
      if (game && !data.flat) visit(i);
    };
    $("#places").append(b);
  });
  $("#quick").onclick = () => flat(true);
  show("Lantern Isle · " + count() + " of 8 lit");
}
$("#map").onclick = map;
$("#count").onclick = () => visit(7);
function flat(value, manual = true) {
  close();
  body.classList.toggle("flat", value);
  if (manual) {
    data.flat = value;
    save();
    if (value) award(12, "Time Is Money. Here’s the short version.");
  }
  $("#mode").innerHTML = value
    ? "Back to the island"
    : '<i data-lucide="briefcase-business"></i>Recruiter mode';
  icons();
  $("#world").hidden = value || !game;
  window.scrollTo(0, 0);
  if (!value && location.hash)
    history.replaceState(null, "", location.pathname);
}
$("#mode").onclick = () => flat(!body.classList.contains("flat"));
async function start(dest) {
  if (!game) {
    toast("Placing the island on the sea…");
    try {
      loading ??= import("./island.js").then((m) =>
        m.island({
          names,
          visit,
          lit: (i) => data.lit?.includes(i),
          full: () => count() === 8,
          move: () => {
            award(0, "First Steps. The island is yours.");
            light(0);
          },
          toast,
          position: data.position,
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
        "Your browser couldn’t draw the island. Here’s the one-page version.",
      );
      return;
    }
  }
  if (body.classList.contains("flat")) return;
  body.classList.add("playing");
  $("#world").hidden = false;
  if (dest !== undefined) {
    game.travel(dest);
    $("#toast").hidePopover?.();
  } else toast("Walk to the glowing signs. Eight lanterns to light.");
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
  else toast("Cutting chai. Fuel for most of this island.");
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
  if (e.key.toLowerCase() === "m") dialog.open ? close() : map();
  typed = (typed + e.key).slice(-4);
  if (typed === "sudo")
    toast("Nice try. You’re already the admin of this island.");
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
  toast("Welcome back. You’ve lit " + count() + " of 8 lanterns.");
if (new Date().getHours() < 5)
  award(10, "Night Owl. Go to sleep. Then email me.");
console.info("Hey, fellow dev. We should probably talk: " + email);
