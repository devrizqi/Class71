(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const DATA = window.CLASS_DATA;

  const state = {
    theme: localStorage.getItem("k71_theme") || "dark",
    route: "home",
    achFilter: "Semua"
  };

  /* ========================================================================
     THEME (GOLDEN NIGHT & GOLDEN DAY)
     ======================================================================== */
  function applyTheme(theme) {
    state.theme = theme;
    localStorage.setItem("k71_theme", theme);
    if (theme === "light") {
      document.documentElement.setAttribute("data-theme", "light");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    const btn = $("#theme-toggle");
    if (btn) {
      btn.textContent = theme === "light" ? "🌙" : "☀️";
      btn.title = theme === "light" ? "Beralih ke Golden Night" : "Beralih ke Golden Day";
    }
  }

  function initThemeToggle() {
    applyTheme(state.theme);
    const btn = $("#theme-toggle");
    if (btn) {
      btn.addEventListener("click", () => {
        applyTheme(state.theme === "light" ? "dark" : "light");
      });
    }
  }

  /* ========================================================================
     PRELOADER
     ======================================================================== */
  function initPreloader() {
    const preloader = $("#intro-preloader");
    const fill = $("#preloader-fill");
    if (!preloader) return;

    requestAnimationFrame(() => {
      if (fill) fill.style.width = "100%";
    });

    setTimeout(() => {
      preloader.classList.add("done");
      setTimeout(() => preloader.classList.add("hidden"), 600);
    }, 650);
  }

  /* ========================================================================
     MINECRAFT YELLOW SKY CANVAS
     ======================================================================== */
  function initSkyCanvas() {
    const canvas = $("#sky-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;

    const stars = Array.from({ length: 75 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.72,
      size: Math.random() < 0.7 ? 2 : 3,
      phase: Math.random() * Math.PI * 2
    }));

    const clouds = Array.from({ length: 5 }, (_, i) => ({
      x: i * 0.25,
      y: 0.14 + (i % 3) * 0.1,
      w: 92 + (i % 3) * 34,
      speed: 0.00008 + (i % 2) * 0.00004
    }));

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    window.addEventListener("resize", resize);
    resize();

    let tick = 0;
    function draw() {
      tick += 0.005;
      const isLight = state.theme === "light";
      const dusk = (Math.sin(tick * 0.25) + 1) * 0.5;

      const grad = ctx.createLinearGradient(0, 0, 0, h);
      if (isLight) {
        // Golden Day — Kuning cerah hangat ala Minecraft siang
        grad.addColorStop(0, "#fde047");
        grad.addColorStop(0.55, "#fef08a");
        grad.addColorStop(1, "#fef9c3");
      } else {
        // Golden Night — Langit malam/senja keemasan gelap ala Minecraft
        grad.addColorStop(0, "#140f03");
        grad.addColorStop(0.65, dusk > 0.65 ? "#2d2106" : "#1f1705");
        grad.addColorStop(1, dusk > 0.65 ? "#422c08" : "#291e06");
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Bintang / Kunang-kunang Pixel Kuning Emas
      stars.forEach((s) => {
        const alpha = isLight
          ? 0.25 + 0.35 * Math.abs(Math.sin(tick * 2 + s.phase))
          : 0.35 + 0.55 * Math.abs(Math.sin(tick * 2 + s.phase));
        ctx.fillStyle = isLight
          ? `rgba(202, 138, 4, ${alpha.toFixed(2)})`
          : `rgba(254, 240, 138, ${alpha.toFixed(2)})`;
        ctx.fillRect(Math.floor(s.x * w), Math.floor(s.y * h), s.size, s.size);
      });

      // Pixel Moon (Golden Night) / Pixel Sun (Golden Day)
      ctx.fillStyle = isLight ? "rgba(234, 88, 12, 0.85)" : "rgba(250, 204, 21, 0.92)";
      ctx.fillRect(Math.floor(w * 0.82), Math.floor(h * 0.14), 26, 26);

      // Drifting Pixel Clouds
      ctx.fillStyle = isLight ? "rgba(255, 253, 240, 0.85)" : "rgba(66, 48, 12, 0.5)";
      clouds.forEach((c) => {
        if (!reduced) c.x = (c.x + c.speed) % 1.2;
        const cx = Math.floor((c.x - 0.1) * w);
        const cy = Math.floor(c.y * h);
        ctx.fillRect(cx, cy, c.w, 16);
        ctx.fillRect(cx + 16, cy - 10, c.w - 32, 12);
      });

      // Subtle Pixel Horizon Hills
      ctx.fillStyle = isLight ? "#eab308" : "#1c1504";
      ctx.fillRect(0, h - 38, w, 38);
      ctx.fillStyle = isLight ? "rgba(202, 138, 4, 0.45)" : "rgba(250, 204, 21, 0.2)";
      ctx.fillRect(0, h - 40, w, 2);

      if (!reduced) requestAnimationFrame(draw);
    }
    draw();
  }

  /* ========================================================================
     SPA ROUTER & MOBILE MENU
     ======================================================================== */
  const VALID_ROUTES = ["home", "journey", "structure", "achievements", "tiktok"];

  function navigateTo(route) {
    const target = VALID_ROUTES.includes(route) ? route : "home";
    state.route = target;

    $$(".page").forEach((sec) => {
      sec.classList.toggle("active", sec.dataset.page === target);
    });

    $$("#nav-links a").forEach((link) => {
      link.classList.toggle("active", link.dataset.route === target);
    });

    const navLinks = $("#nav-links");
    if (navLinks) navLinks.classList.remove("open");

    if (window.location.hash !== `#${target}`) {
      history.replaceState(null, "", `#${target}`);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function initRouter() {
    $$("[data-route]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        navigateTo(el.dataset.route);
      });
    });

    const initial = window.location.hash.replace("#", "") || "home";
    navigateTo(initial);

    window.addEventListener("hashchange", () => {
      const hashRoute = window.location.hash.replace("#", "") || "home";
      navigateTo(hashRoute);
    });

    const burger = $("#mobile-menu-btn");
    const navLinks = $("#nav-links");
    if (burger && navLinks) {
      burger.addEventListener("click", () => {
        navLinks.classList.toggle("open");
      });
    }
  }

  /* ========================================================================
     LIGHTBOX MODAL FOR DOKUMENTASI
     ======================================================================== */
  function openDocModal(imgSrc, tag, title, desc) {
    const modal = $("#doc-modal");
    if (!modal) return;
    $("#doc-modal-img").src = imgSrc;
    $("#doc-modal-tag").textContent = tag || "Dokumentasi Kelas 7.1";
    $("#doc-modal-title").textContent = title || "";
    $("#doc-modal-desc").textContent = desc || "";
    modal.classList.remove("hidden");
  }

  function initModal() {
    const modal = $("#doc-modal");
    const closeBtn = $("#doc-modal-close");
    const backdrop = $("#doc-modal-backdrop");
    if (!modal) return;

    const close = () => modal.classList.add("hidden");
    if (closeBtn) closeBtn.addEventListener("click", close);
    if (backdrop) backdrop.addEventListener("click", close);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.classList.contains("hidden")) close();
    });
  }

  /* ========================================================================
     RENDER CONTENT FROM DATA
     ======================================================================== */
  function renderHome() {
    const badgesEl = $("#hero-badges");
    if (badgesEl) {
      badgesEl.innerHTML = DATA.classInfo.badges
        .map((b) => `<span class="pill">${b}</span>`)
        .join("");
    }

    const statsEl = $("#hero-stats");
    if (statsEl) {
      statsEl.innerHTML = DATA.stats
        .map(
          (s) => `
          <div class="stat-box">
            <div class="stat-val">${s.value}</div>
            <div class="stat-lbl">${s.label}</div>
          </div>`
        )
        .join("");
    }
  }

  function renderJourney() {
    const list = $("#journey-list");
    if (!list) return;

    list.innerHTML = DATA.journey
      .map(
        (item, idx) => `
        <article class="timeline-item">
          <div class="timeline-head">
            <span class="tag">${item.date} · ${item.tag}</span>
          </div>
          <h3 class="timeline-title">${item.title}</h3>
          <p class="muted" style="margin:0;">${item.description}</p>
          ${
            item.docs && item.docs.length
              ? `<div class="doc-grid">
                  ${item.docs
                    .map(
                      (d, dIdx) => `
                      <div class="doc-thumb" role="button" tabindex="0" data-j-idx="${idx}" data-d-idx="${dIdx}">
                        <img src="${d.img}" alt="${d.caption}" loading="lazy" />
                        <div class="doc-thumb-cap">${d.caption}</div>
                      </div>`
                    )
                    .join("")}
                </div>`
              : ""
          }
        </article>`
      )
      .join("");

    $$(".doc-thumb", list).forEach((el) => {
      const open = () => {
        const j = DATA.journey[Number(el.dataset.jIdx)];
        const d = j.docs[Number(el.dataset.dIdx)];
        openDocModal(d.img, `${j.date} · ${j.tag}`, j.title, d.caption);
      };
      el.addEventListener("click", open);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function renderStructure() {
    const waliEl = $("#wali-card");
    if (waliEl) {
      const h = DATA.structure.homeroom;
      waliEl.innerHTML = `
        <div style="display:flex;align-items:center;gap:16px;flex:1;min-width:240px;">
          <div class="wali-avatar">BA</div>
          <div>
            <div class="member-role">${h.role}</div>
            <h3 class="member-name" style="font-size:1.35rem;">${h.name}</h3>
            <p class="muted" style="margin:0;font-size:0.9rem;">${h.fullName}</p>
          </div>
        </div>
        <p class="muted" style="margin:0;max-width:440px;font-size:0.92rem;">${h.bio}</p>
      `;
    }

    const officersEl = $("#officers-list");
    if (officersEl) {
      officersEl.innerHTML = DATA.structure.officers
        .map(
          (o) => `
          <div class="card">
            <div class="member-role">${o.role}</div>
            <h4 class="member-name">${o.name}</h4>
            <p class="muted" style="margin:0;font-size:0.9rem;">${o.desc}</p>
          </div>`
        )
        .join("");
    }
  }

  function renderAchievements() {
    const filterRow = $("#ach-filters");
    const listEl = $("#achievements-list");
    if (!filterRow || !listEl) return;

    const categories = ["Semua", ...new Set(DATA.achievements.map((a) => a.category))];
    filterRow.innerHTML = categories
      .map(
        (cat) => `
        <button type="button" class="filter-btn ${state.achFilter === cat ? "active" : ""}" data-cat="${cat}">
          ${cat}
        </button>`
      )
      .join("");

    $$(".filter-btn", filterRow).forEach((btn) => {
      btn.addEventListener("click", () => {
        state.achFilter = btn.dataset.cat;
        renderAchievements();
      });
    });

    const filtered =
      state.achFilter === "Semua"
        ? DATA.achievements
        : DATA.achievements.filter((a) => a.category === state.achFilter);

    listEl.innerHTML = filtered
      .map(
        (a, idx) => `
        <article class="card ach-card">
          <div class="ach-img-wrap" data-ach-idx="${idx}" role="button" tabindex="0">
            <img src="${a.img}" alt="${a.title}" loading="lazy" />
          </div>
          <span class="ach-rank">🏆 ${a.rank}</span>
          <div>
            <span class="tag" style="margin-bottom:4px;">${a.category} · ${a.date}</span>
            <h3 style="margin:0 0 6px;font-size:1.1rem;">${a.title}</h3>
            <p class="muted" style="margin:0;font-size:0.92rem;">${a.description}</p>
          </div>
        </article>`
      )
      .join("");

    $$(".ach-img-wrap", listEl).forEach((el) => {
      const item = filtered[Number(el.dataset.achIdx)];
      const open = () => openDocModal(item.img, `🏆 ${item.rank} · ${item.date}`, item.title, item.description);
      el.addEventListener("click", open);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  /* ========================================================================
     INIT
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    initPreloader();
    initThemeToggle();
    initSkyCanvas();
    initRouter();
    initModal();
    renderHome();
    renderJourney();
    renderStructure();
    renderAchievements();
  });
})();
