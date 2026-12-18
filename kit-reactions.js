// Each control has an invitation and a response. Capture the intent before
// the browser toggles a disclosure so the face doesn't flip mid-click.
function expression(el, clicked) {
  const href = el.getAttribute("href") || "";
  const pair = (a, b) => (clicked ? b : a);
  if (el.id === "play")
    return el.parentElement.open ? pair("pause", "stop") : pair("play", "film");
  if (el.matches(".kit")) return pair("print", "paper");
  if (el.closest(".toolbox")) return pair("spark", "code");
  if (el.closest(".ledger") && el.matches("summary")) {
    const cue = el.dataset.cue;
    return pair(
      cue,
      { trend: "chart", tag: "check", chat: "branch", bars: "steps" }[cue],
    );
  }
  if (el.matches("summary")) {
    const section = el.closest("section").id;
    return {
      work: pair("chart", "trend"),
      creativeshelf: pair("photo", "palette"),
      glowhall: pair("pad", "win"),
      about: pair("folder", "stars"),
    }[section];
  }
  if (href.startsWith("mailto:")) return pair("mail", "love");
  if (href === "#hello") return pair("love", "mail");
  if (href.includes("github.com")) return pair("code", "branch");
  if (href.endsWith(".pdf")) return pair("read", "paper");
  if (href.includes("linkedin")) return pair("chat", "wink");
  if (href === "#about") return pair("wink", "love");
  if (href === "#career") return pair("case", "steps");
  if (href === "#home") return pair("up", "stars");
  if (href === "#work")
    return el.matches(".down") ? pair("down", "chart") : pair("folder", "down");
  return pair("stars", "check");
}

// Joint targets in radians, shared by the full-size and pocket robots.
function gesture(type, bounce) {
  switch (type) {
    case "play":
    case "film":
    case "pause":
    case "stop":
      return { left: -1.05, right: -0.82, tilt: -0.08 + bounce * 0.18 };
    case "read":
    case "photo":
    case "paper":
    case "folder":
    case "case":
      return { left: 0.28, right: -0.48, tilt: 0.16 - bounce * 0.15 };
    case "chart":
    case "trend":
    case "up":
    case "steps":
      return { left: 0.18, right: 0.22 + bounce * 0.35, tilt: -0.12 };
    case "palette":
      return { left: -0.95, right: -0.36, tilt: -0.12 };
    case "pad":
      return { left: 0.04, right: -1.38, tilt: 0.08 };
    case "code":
    case "branch":
    case "spark":
    case "down":
      return { left: -0.64, right: -1.32, tilt: 0.06 + bounce * 0.2 };
    case "love":
    case "win":
    case "stars":
    case "check":
      return {
        left: -1.38 - bounce * 0.28,
        right: 0.19 + bounce * 0.32,
        tilt: 0.1,
      };
    default:
      return { left: -0.32, right: -1.02, tilt: -0.14 };
  }
}
export function reactions() {
  let hover,
    focus,
    pressed,
    response,
    start = -Infinity;
  const action = (e) =>
    e.target.closest?.(".photo-controls")
      ? null
      : e.target.closest?.("button,summary,a");
  document.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "touch") hover = action(e);
  });
  document.addEventListener("pointerout", (e) => {
    if (action(e) === hover) hover = null;
  });
  document.addEventListener("focusin", (e) => {
    focus = e.target.matches(":focus-visible") ? action(e) : null;
  });
  document.addEventListener("focusout", () => (focus = null));
  function activate(e) {
    const el = action(e);
    if (!el) return;
    response = expression(el, true);
    pressed = el;
    start = performance.now();
  }
  document.addEventListener("pointerdown", activate, true);
  document.addEventListener("click", activate, true);
  window.addEventListener("blur", () => {
    focus = hover = null;
  });
  return (now, calm) => {
    const age = Math.max(0, now - start);
    const clicked = age < 850;
    const el = clicked ? pressed : hover || focus;
    if (!el) return null;
    // Keep the project cartoons playing when the pointer rests on Kit.
    if (!clicked && el.matches(".kit") && !focus) return null;
    const type = clicked ? response : expression(el, false);
    const bounce =
      clicked && !calm ? Math.sin(age * 0.018) * Math.exp(-age * 0.005) : 0;
    return {
      pose: gesture(type, bounce),
      type,
      clicked,
      bounce,
      section: el.closest("section,footer"),
      el,
    };
  };
}
