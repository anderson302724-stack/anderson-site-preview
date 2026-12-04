/* Preview helpers: unconnected hero form + ServiceTitan scheduler open. */
(function () {
  var SCHEDULER_URL =
    "https://go.servicetitan.com/webscheduler?tenantid=4539477154&campaignid=6657";

  var forms = document.querySelectorAll("form.js-preview-form, #hero-book-form");
  for (var i = 0; i < forms.length; i++) {
    (function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        e.stopPropagation();
        var hp = form.querySelector('[name="company_website"]');
        if (hp && hp.value) return; // honeypot tripped; still send nothing
        if (typeof form.checkValidity === "function" && !form.checkValidity()) {
          if (typeof form.reportValidity === "function") form.reportValidity();
          return;
        }
        var status = form.querySelector(".hero-book-status");
        if (status) {
          status.hidden = false;
          if (typeof status.focus === "function") status.focus();
        }
      });
    })(forms[i]);
  }

  var modal = document.getElementById("st-scheduler-modal");
  var frame = modal ? modal.querySelector("iframe") : null;

  function officialVisible() {
    var nodes = document.querySelectorAll("div");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.style || el.style.zIndex !== "9999999") continue;
      var cs = window.getComputedStyle(el);
      if (cs.visibility !== "hidden" && cs.display !== "none" && cs.opacity !== "0") {
        return true;
      }
    }
    return false;
  }

  function openModal() {
    if (!modal) {
      window.open(SCHEDULER_URL, "_blank", "noopener");
      return;
    }
    if (frame && !frame.getAttribute("src")) {
      frame.setAttribute("src", SCHEDULER_URL);
    }
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    var close = modal.querySelector(".st-sched-close");
    if (close) close.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  var SHIM_SRC = "https://static.servicetitan.com/webscheduler/shim.js";
  var ST_WIDGET_ID = "24999df3-8c3e-4eda-bee7-b97e432eb5a0";
  var shimCallbacks = null;

  function loadShim(cb) {
    if (window.__stShimReady && typeof window.STWidgetManager === "function") {
      cb(true);
      return;
    }
    if (shimCallbacks) {
      shimCallbacks.push(cb);
      return;
    }
    shimCallbacks = [cb];
    window.STWidgetManager = window.STWidgetManager || function () {
      (window.STWidgetManager.q = window.STWidgetManager.q || []).push(arguments);
    };
    window.STWidgetManager.l = 1 * new Date();
    /* Queue init BEFORE the shim loads, exactly like ServiceTitan's install snippet.
       Calling init after onload left the shim without an iframe, so every tap fell
       back to the legacy go.servicetitan.com scheduler (thin, light font). */
    window.STWidgetManager("init", ST_WIDGET_ID);
    var s = document.createElement("script");
    s.async = true;
    s.src = SHIM_SRC;
    s.onload = function () {
      window.__stShimReady = true;
      var q = shimCallbacks || [];
      shimCallbacks = null;
      q.forEach(function (fn) { fn(true); });
    };
    s.onerror = function () {
      var q = shimCallbacks || [];
      shimCallbacks = null;
      q.forEach(function (fn) { fn(false); });
    };
    document.head.appendChild(s);
  }

  function tryOfficialOpen(done) {
    var tried = false;
    if (typeof window.STWidgetManager === "function") {
      try {
        window.STWidgetManager("ws-open");
        tried = true;
      } catch (err) {
        tried = false;
      }
    }
    if (!tried) {
      done(false);
      return;
    }
    var start = Date.now();
    var timer = setInterval(function () {
      if (officialVisible()) {
        clearInterval(timer);
        done(true);
        return;
      }
      if (Date.now() - start > 2500) {
        clearInterval(timer);
        done(false);
      }
    }, 100);
  }

  function openScheduler(e) {
    if (e) e.preventDefault();
    loadShim(function (ok) {
      if (!ok) {
        openModal();
        return;
      }
      tryOfficialOpen(function (shown) {
        if (!shown) openModal();
      });
    });
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest(
      ".js-open-scheduler, .web-scheduler-trigger, a[href*='go.servicetitan.com/webscheduler']"
    );
    if (!a) return;
    openScheduler(e);
  });

  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });
    var closeBtn = modal.querySelector(".st-sched-close");
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal && modal.classList.contains("is-open")) closeModal();
  });
})();

(function () {
  /* Hide seasonal offers after their America/Chicago expiry (e.g. Dec 31, 2026). */
  document.querySelectorAll("[data-offer-expires]").forEach(function (el) {
    var end = new Date(el.getAttribute("data-offer-expires"));
    if (!isNaN(end.getTime()) && new Date() > end) {
      el.hidden = true;
      el.setAttribute("hidden", "hidden");
    }
  });
})();


(function () {
  /* Hamburger + nav dropdowns: one-line items, aria-expanded, Escape/click-out. */
  var btn = document.querySelector(".menu-btn");
  var nav = document.querySelector("nav.primary");
  function setExpanded(el, open) {
    if (el) el.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      setExpanded(btn, open);
    });
  }
  var drops = document.querySelectorAll("details.nav-drop");
  function syncDrop(d) {
    var s = d.querySelector("summary");
    setExpanded(s, d.open);
  }
  drops.forEach(function (d) {
    syncDrop(d);
    d.addEventListener("toggle", function () {
      if (d.open) {
        drops.forEach(function (other) {
          if (other !== d) other.open = false;
        });
      }
      syncDrop(d);
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    drops.forEach(function (d) {
      if (d.open) {
        d.open = false;
        syncDrop(d);
        var s = d.querySelector("summary");
        if (s) s.focus();
      }
    });
    if (btn && nav && nav.classList.contains("is-open")) {
      nav.classList.remove("is-open");
      setExpanded(btn, false);
      btn.focus();
    }
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest("details.nav-drop")) {
      drops.forEach(function (d) {
        if (d.open) {
          d.open = false;
          syncDrop(d);
        }
      });
    }
  });
})();

/* Homepage collapsed forms: aria-expanded + open when linked to the section. Details works without this. */
(function () {
  function sync(d) {
    var s = d.querySelector("summary.form-disclose-btn");
    if (!s) return;
    s.setAttribute("aria-expanded", d.open ? "true" : "false");
  }
  function openForHash() {
    var id = (location.hash || "").replace(/^#/, "");
    if (!id) return;
    var el = document.getElementById(id);
    if (!el) return;
    var d = el.matches("details.form-disclose") ? el : el.querySelector("details.form-disclose");
    if (d) d.open = true;
  }
  document.querySelectorAll("details.form-disclose").forEach(function (d) {
    sync(d);
    d.addEventListener("toggle", function () { sync(d); });
  });
  openForHash();
  window.addEventListener("hashchange", openForHash);
})();

/* Home proof stats: count up once when scrolled into view. Final value stays in the HTML. */
(function () {
  var els = document.querySelectorAll(".stat-count");
  if (!els.length) return;

  function format(n, sample) {
    var useComma = sample.indexOf(",") !== -1;
    var rounded = Math.round(n);
    if (!useComma) return String(rounded);
    return String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function prefersReduced() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  els.forEach(function (el) {
    var sample = (el.textContent || "").trim();
    el.style.minWidth = sample.length + "ch";
  });

  if (prefersReduced()) return;

  els.forEach(function (el) {
    var sample = (el.textContent || "").trim();
    var suffixMatch = sample.match(/^([\d,]+)(.*)$/);
    el._statSample = sample;
    el._statSuffix = suffixMatch ? suffixMatch[2] : "";
    el._statTarget = parseInt(el.getAttribute("data-target") || sample.replace(/[^\d]/g, ""), 10) || 0;
    el.textContent = format(0, sample) + el._statSuffix;
  });

  var duration = 1500;
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  function animate(el) {
    if (el._statDone) return;
    el._statDone = true;
    var start = performance.now();
    var target = el._statTarget;
    var sample = el._statSample;
    var suffix = el._statSuffix;
    function frame(now) {
      var t = Math.min(1, (now - start) / duration);
      el.textContent = format(target * easeOut(t), sample) + suffix;
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if (!("IntersectionObserver" in window)) {
    els.forEach(animate);
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      animate(entry.target);
      io.unobserve(entry.target);
    });
  }, { threshold: 0.4 });
  els.forEach(function (el) { io.observe(el); });
})();
