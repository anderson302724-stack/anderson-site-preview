/* Interactive service-area map. County and city URLs are real <a href> in the panel + fallback list; this only reveals a panel. */
(function () {
  const root = document.querySelector("[data-coast-map]");
  if (!root) return;
  const counties = Array.from(root.querySelectorAll(".county"));
  const panels = Array.from(root.querySelectorAll(".county-panel"));

  function show(id, setFocus) {
    counties.forEach((el) => {
      const on = el.dataset.county === id;
      el.classList.toggle("is-active", on);
      el.setAttribute("aria-pressed", on ? "true" : "false");
    });
    panels.forEach((p) => {
      const on = p.dataset.county === id;
      p.hidden = !on;
      p.classList.toggle("is-active", on);
    });
    const fallback = root.querySelector('.map-fallback details[data-county="' + id + '"]');
    if (fallback) {
      root.querySelectorAll(".map-fallback details").forEach((d) => {
        if (d !== fallback) d.open = false;
      });
      fallback.open = true;
    }
    if (setFocus) {
      const panel = root.querySelector('.county-panel[data-county="' + id + '"]');
      const heading = panel && panel.querySelector("h3, a");
      if (heading) heading.focus({ preventScroll: true });
    }
  }

  counties.forEach((el) => {
    const id = el.dataset.county;
    el.addEventListener("mouseenter", () => show(id));
    el.addEventListener("focus", () => show(id));
    el.addEventListener("click", (e) => {
      e.preventDefault();
      show(id, true);
    });
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        show(id, true);
      }
    });
  });

  /* If arriving from #membership, open the plans accordion */
  const membership = document.getElementById("membership");
  const acc = membership && membership.querySelector("details.member-acc");
  function openMembership() {
    if (acc && location.hash === "#membership") acc.open = true;
  }
  openMembership();
  window.addEventListener("hashchange", openMembership);

  /* Mobile menu toggle */
  const btn = document.querySelector(".menu-btn");
  const nav = document.querySelector("nav.primary");
  if (btn && nav) {
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
})();
