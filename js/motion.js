/* Subtle desktop-only parallax. Off on mobile, coarse pointers, and reduced motion. */
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const desktop = window.matchMedia("(min-width: 900px) and (pointer: fine)");
  const nodes = Array.from(document.querySelectorAll("[data-parallax]"));
  if (!nodes.length) return;

  let active = false;
  let ticking = false;

  function allowed() {
    return desktop.matches && !reduce.matches;
  }

  function reset() {
    nodes.forEach((el) => {
      el.style.transform = "";
      el.style.willChange = "auto";
    });
  }

  function update() {
    ticking = false;
    if (!allowed()) return;
    const vh = window.innerHeight;
    nodes.forEach((el) => {
      const speed = Math.min(0.18, Math.max(0.04, parseFloat(el.dataset.parallax) || 0.1));
      const rect = el.getBoundingClientRect();
      // Offset from mid-viewport, so first screen barely moves
      const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
      const y = Math.round(progress * -40 * (speed / 0.1));
      el.style.transform = "translate3d(0," + y + "px,0) scale(1.07)";
    });
  }

  function onScroll() {
    if (!active || ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }

  function sync() {
    const should = allowed();
    if (should && !active) {
      active = true;
      nodes.forEach((el) => { el.style.willChange = "transform"; });
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
      update();
    } else if (!should && active) {
      active = false;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      reset();
    } else if (should) {
      update();
    } else {
      reset();
    }
  }

  desktop.addEventListener("change", sync);
  reduce.addEventListener("change", sync);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", sync);
  } else {
    sync();
  }
})();
