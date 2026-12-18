// How far a finger may drift on Kit before it counts as a scroll.
export const holdSlop = 8;

// Delay the input itself. Applying a reverse offset after a native scroll
// lets the compositor show one frame of the destination before cleanup.
export function setupKitScroll(beginCleanup) {
  let pending, debounce, touchY, motion;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function queue(event, delta, link) {
    if (
      event.defaultPrevented ||
      !event.cancelable ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      reduced.matches
    )
      return;
    if (motion) {
      // Direct input takes priority over a previous destination.
      motion = null;
    }
    if (!pending) {
      if (delta <= 0 && !link) return;
      const remaining = beginCleanup();
      if (!remaining && !link) return;
      pending = { until: performance.now() + remaining, top: scrollY };
    }
    event.preventDefault();
    pending.link = link;
    if (link) pending.top = scrollY;
    pending.top = Math.max(
      0,
      Math.min(
        document.documentElement.scrollHeight - innerHeight,
        pending.top + delta,
      ),
    );
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      debounce = null;
    }, 160);
  }
  addEventListener(
    "wheel",
    (e) => {
      if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      queue(
        e,
        e.deltaY *
          (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1),
      );
    },
    { passive: false },
  );
  addEventListener(
    "touchstart",
    (e) => {
      touchY = e.touches.length === 1 ? e.touches[0].clientY : null;
    },
    { passive: true },
  );
  addEventListener(
    "touchmove",
    (e) => {
      if (
        touchY == null ||
        e.touches.length !== 1 ||
        document.body.classList.contains("dragging")
      )
        return;
      const y = e.touches[0].clientY;
      if (e.target.closest(".kit") && Math.abs(touchY - y) <= holdSlop) return;
      queue(e, touchY - y);
      touchY = y;
    },
    { passive: false },
  );
  addEventListener("keydown", (e) => {
    if (
      e.shiftKey ||
      e.target.closest(
        "input,textarea,select,button,summary,video,[contenteditable]",
      )
    )
      return;
    const amount = {
      ArrowDown: 40,
      PageDown: innerHeight * 0.9,
      " ": innerHeight * 0.9,
      End: document.documentElement.scrollHeight,
    }[e.key];
    if (amount) queue(e, amount);
  });
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || e.shiftKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (target) queue(e, target.getBoundingClientRect().top, link);
  });
  // Native scrollbar and script jumps must never be pulled back.
  let last = scrollY;
  addEventListener(
    "scroll",
    () => {
      if (scrollY === last) return;
      pending = null;
      motion = null;
      if (scrollY > last) beginCleanup();
      last = scrollY;
    },
    { passive: true },
  );

  // Advance on the same frame as the Three.js scene. Bound the time step so
  // a dropped frame cannot skip a large chunk of the character's journey.
  return function resume(now) {
    if (pending && now >= pending.until && (!debounce || pending.link)) {
      const { top, link } = pending;
      pending = null;
      const distance = Math.abs(top - scrollY);
      motion = {
        from: scrollY,
        top,
        link,
        elapsed: 0,
        last: now,
        duration: Math.min(
          1500,
          Math.max(350, 1080 * Math.sqrt(distance / innerHeight)),
        ),
      };
    }
    if (!motion) return;
    motion.elapsed += Math.min(34, now - motion.last);
    motion.last = now;
    const t = reduced.matches
      ? 1
      : Math.min(1, motion.elapsed / motion.duration);
    const ease = (1 - Math.cos(Math.PI * t)) / 2;
    scrollTo({
      top: motion.from + (motion.top - motion.from) * ease,
      behavior: "instant",
    });
    last = scrollY;
    if (t === 1) {
      const { link } = motion;
      motion = null;
      if (link) {
        if (location.hash !== link.hash) history.pushState(null, "", link.hash);
        const section = document.getElementById(link.hash.slice(1));
        if (section) {
          section.tabIndex = -1;
          section.focus({ preventScroll: true });
        }
      }
    }
  };
}
