// The photo and the robot share one change time, including manual selections.
export function setupPortraits(reduce) {
  const frame = document.querySelector(".portrait");
  const photos = [...frame.querySelectorAll("img")];
  const controls = document.querySelector(".photo-controls");
  const dots = [...controls.querySelectorAll("[aria-pressed]")];
  const toggle = controls.querySelector(".photo-toggle");
  let current = 0,
    changed = -Infinity,
    visible = false,
    paused = false,
    timer;
  function schedule() {
    clearTimeout(timer);
    if (visible && !paused && !reduce.matches && !document.hidden)
      timer = setTimeout(() => {
        for (let step = 1; step < photos.length; step++) {
          const next = (current + step) % photos.length;
          if (photos[next].naturalWidth) return select(next);
        }
        schedule();
      }, 4500);
  }
  function select(index) {
    schedule();
    if (!photos[index].naturalWidth || index === current) return;
    current = index;
    changed = performance.now();
    photos.forEach((photo, i) => {
      photo.classList.toggle("current", i === current);
      photo.setAttribute("aria-hidden", i !== current);
      dots[i].setAttribute("aria-pressed", i === current);
    });
    if (!reduce.matches)
      frame.animate(
        [
          { transform: "rotate(5deg) scale(1)" },
          { transform: "rotate(-4deg) scale(.93)", offset: 0.23 },
          { transform: "rotate(9deg) scale(1.045)", offset: 0.56 },
          { transform: "rotate(3deg) scale(.99)", offset: 0.8 },
          { transform: "rotate(5deg) scale(1)" },
        ],
        { duration: 640, easing: "ease-in-out" },
      );
  }
  dots.forEach((button, i) => (button.onclick = () => select(i)));
  toggle.onclick = () => {
    paused = !paused;
    toggle.classList.toggle("paused", paused);
    toggle.setAttribute(
      "aria-label",
      paused ? "Play slideshow" : "Pause slideshow",
    );
    schedule();
  };
  controls.hidden = false;
  new IntersectionObserver(
    ([entry]) => {
      const entering = entry.intersectionRatio >= 0.35;
      if (entering && !visible && !paused) changed = performance.now();
      visible = entering;
      schedule();
    },
    { threshold: [0, 0.35] },
  ).observe(frame);
  document.addEventListener("visibilitychange", schedule);
  reduce.addEventListener("change", schedule);
  return (now) => {
    const t = Math.max(0, (now - changed) / 1000);
    if (!visible || t > 2.4) return null;
    const beat = reduce.matches ? 0 : Math.sin(Math.PI * Math.min(1, t / 0.62));
    const pose = [
      { left: -1.1, right: -0.4, tilt: 0.12 },
      { left: 0.1, right: -1.2, tilt: -0.16 + 0.12 * beat },
      { left: -0.45, right: 0.47 + 0.25 * beat, tilt: 0.19 - 0.36 * beat },
    ][current];
    return {
      type: ["photo", "shades", "wink"][current],
      pose,
      hat: current === 2,
      beat,
      bounce: beat * [1.2, 0.3, 0.65][current],
    };
  };
}
