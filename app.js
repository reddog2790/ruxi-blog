/* ==========================================================================
   Dr. Ruxandra Constantina — Interactive App Logic
   Zero dependencies, accessible modals, filtering, search & scroll polish
   ========================================================================== */

(() => {
  "use strict";

  const data = window.SITE_DATA;
  if (!data) return;

  const ICONS = {
    leaf: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
    sprout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/></svg>`,
    wave: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`,
    eye: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
    hand: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0"/><path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>`,
    arrowRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7"/></svg>`,
    play: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
    external: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`,
    copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  };

  let state = {
    category: "toate",
    query: "",
    page: 1,
  };
  const HOME_PER_PAGE = 8;

  let lastFocusedEl = null;

  // Escape HTML safely for dynamic strings
  const esc = (str = "") =>
    String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");

  // Normalize Romanian diacritics for forgiving search
  const normalize = (str = "") =>
    String(str)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  // Toast helper
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2800);
  }

  // Modal helpers
  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    lastFocusedEl = document.activeElement;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    const closeBtn = modal.querySelector("[data-close-modal]");
    if (closeBtn) closeBtn.focus();
  }

  function closeAllModals() {
    document.querySelectorAll(".modal.is-open").forEach((m) => {
      m.classList.remove("is-open");
      m.setAttribute("aria-hidden", "true");
    });
    const vidBody = document.getElementById("video-modal-body");
    if (vidBody) vidBody.innerHTML = "";
    document.body.classList.remove("modal-open");
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
      lastFocusedEl = null;
    }
  }

  // Render Services
  function renderServices() {
    const container = document.getElementById("services-grid");
    if (!container) return;

    container.innerHTML = data.services
      .map(
        (srv) => `
        <article class="service-card reveal">
          <div class="service-card__top">
            <span class="service-card__icon">${ICONS[srv.icon] || ICONS.leaf}</span>
            <span class="service-card__tag">${esc(srv.tag)}</span>
          </div>
          <h3 class="service-card__title">${esc(srv.title)}</h3>
          <p class="service-card__desc">${esc(srv.shortDesc)}</p>
          <div class="service-card__meta">
            <span>${esc(srv.format)} · ${esc(srv.duration)}</span>
            <button type="button" class="service-card__btn" data-service-id="${esc(srv.id)}">
              <span>Detalii</span>
              ${ICONS.arrowRight}
            </button>
          </div>
        </article>`
      )
      .join("");

    container.querySelectorAll("[data-service-id]").forEach((btn) => {
      btn.addEventListener("click", () => openServiceModal(btn.dataset.serviceId));
    });
  }

  function openServiceModal(id) {
    const srv = data.services.find((s) => s.id === id);
    const body = document.getElementById("service-modal-body");
    if (!srv || !body) return;

    body.innerHTML = `
      <span class="eyebrow">${esc(srv.tag)}</span>
      <h2 id="service-modal-title" class="modal-article__title">${esc(srv.title)}</h2>
      <div class="service-modal__meta">
        <span class="service-modal__pill">${esc(srv.format)}</span>
        <span class="service-modal__pill">Durată orientativă: ${esc(srv.duration)}</span>
      </div>
      <p style="color: var(--ink-secondary); margin-top: 0;">${esc(srv.shortDesc)}</p>
      <div class="takeaways-box">
        <h3 class="takeaways-box__title">Ce include consultația</h3>
        <ul>
          ${srv.details.map((d) => `<li>${esc(d)}</li>`).join("")}
        </ul>
      </div>
      <p style="font-size: 0.93rem; color: var(--ink-secondary);">
        <strong style="color: var(--ink-primary);">Recomandată în special pentru:</strong>
        ${esc(srv.idealFor)}
      </p>
      <div class="modal-foot-actions">
        <a href="tel:+40734410417" class="btn btn--secondary btn--sm">Sună: 0734 410 417</a>
        <button type="button" class="btn btn--primary btn--sm" data-book-service="${esc(srv.title)}">
          <span>Programează acest serviciu</span>
          ${ICONS.arrowRight}
        </button>
      </div>
    `;

    const bookBtn = body.querySelector("[data-book-service]");
    if (bookBtn) {
      bookBtn.addEventListener("click", () => {
        closeAllModals();
        const chip = document.querySelector(`[data-consult-type*="${srv.title.split(" ")[0]}"]`);
        if (chip) chip.click();
        document.getElementById("consultatii-online")?.scrollIntoView({ behavior: "smooth" });
      });
    }

    openModal("service-modal");
  }

  // Render Category Filter Pills
  function renderCategoryFilters() {
    const container = document.getElementById("category-filters");
    if (!container) return;

    container.innerHTML = data.categories
      .map(
        (cat) => `
        <button
          type="button"
          class="pill ${state.category === cat.id ? "is-active" : ""}"
          role="tab"
          aria-selected="${state.category === cat.id ? "true" : "false"}"
          data-category="${esc(cat.id)}"
        >
          ${esc(cat.label)}
        </button>`
      )
      .join("");

    container.querySelectorAll("[data-category]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.category = btn.dataset.category;
        state.page = 1;
        renderCategoryFilters();
        renderArticles();
      });
    });
  }

  // Merge live archive (all 282 posts from articles-index.js) as the single source of truth for Home
  function syncLiveArticlesAndCounts() {
    const allArchive = Array.isArray(window.ARCHIVE_POSTS) ? window.ARCHIVE_POSTS : [];
    if (allArchive.length > 0) {
      data.articles = allArchive.map((p, idx) => ({
        id: `arc-${idx}-${p.u}`,
        featured: idx === 0,
        directOpen: true,
        title: p.t,
        category: p.c || "sanatate-verde",
        categoryLabel: p.cl || "Sănătate verde",
        date: p.d || "",
        readTime: `${p.r || 1} min citire`,
        image: p.i || "assets/post-integrative.jpg",
        tags: p.g || [],
        excerpt: p.e || "",
        originalUrl: p.o || p.u,
        nativeUrl: p.u,
        paragraphs: p.e ? [p.e] : [],
        takeaways: [],
      }));
    }

    if (Array.isArray(window.ARCHIVE_YEARS) && window.ARCHIVE_YEARS.length > 0) {
      data.archiveStats = window.ARCHIVE_YEARS;
    }

    if (allArchive.length > 0) {
      const total = String(allArchive.length);
      document.querySelectorAll(".stat__value").forEach((el) => {
        if (/^\d{3}$/.test(el.textContent.trim())) el.textContent = total;
      });
      document.querySelectorAll(".sidebar-note strong, #articole .section-lead strong").forEach((el) => {
        el.textContent = el.textContent.replace(/\b\d{3}\b/, total);
      });
      document.querySelectorAll("a[href='articole.html'] span, .mobile-nav__link[href='articole.html']").forEach((el) => {
        el.textContent = el.textContent.replace(/\b\d{3}\b/, total);
      });
      const ctaSub = document.getElementById("archive-cta-sub");
      if (ctaSub) {
        ctaSub.textContent = `Toate cele ${total} de articole (2013–2026) — filtrate pe an, categorie și căutare rapidă.`;
      }
    }

    const epCount = Array.isArray(window.SITE_EPISODES) ? window.SITE_EPISODES.length : 0;
    const epBtn = document.querySelector("#all-episodes-btn span");
    if (epBtn && epCount > 0) {
      epBtn.textContent = `Vezi toate emisiunile (${epCount})`;
    }
  }

  // Render Featured & Paginated Grid Articles (8 per page on Home)
  function renderArticles() {
    const featuredSlot = document.getElementById("featured-article-slot");
    const grid = document.getElementById("articles-grid");
    const pagEl = document.getElementById("home-articles-pagination");
    if (!featuredSlot || !grid) return;

    const q = normalize(state.query.trim());
    const filtered = data.articles.filter((art) => {
      const catMatch = state.category === "toate" || art.category === state.category;
      if (!catMatch) return false;
      if (!q) return true;
      const haystack = normalize(
        [art.title, art.excerpt, art.categoryLabel, ...(art.tags || [])].join(" ")
      );
      return haystack.includes(q);
    });

    const showFeatured =
      state.category === "toate" && !q && state.page === 1 && filtered.length > 0;

    if (showFeatured) {
      const featured = filtered[0];
      featuredSlot.innerHTML = `
        <article class="featured-article" data-open-article="${esc(featured.id)}" tabindex="0" role="button" aria-label="Citește articolul recomandat: ${esc(featured.title)}">
          <div class="featured-article__media">
            <img src="${esc(featured.image)}" alt="${esc(featured.title)}" loading="lazy" onerror="this.onerror=null;this.src='assets/post-integrative.jpg';" />
          </div>
          <div class="featured-article__body">
            <div class="article-meta">
              <span class="cat-badge">Cel mai nou articol</span>
              <span>${esc(featured.date)}</span>
              <span>· ${esc(featured.readTime)}</span>
            </div>
            <h3 class="featured-article__title">${esc(featured.title)}</h3>
            <p class="featured-article__excerpt">${esc(featured.excerpt)}</p>
            <span class="link-arrow">
              <span>Citește articolul</span>
              ${ICONS.arrowRight}
            </span>
          </div>
        </article>`;
    } else {
      featuredSlot.innerHTML = "";
    }

    const pool = state.category === "toate" && !q ? filtered.slice(1) : filtered;
    const totalPages = Math.max(1, Math.ceil(pool.length / HOME_PER_PAGE));
    if (state.page > totalPages) state.page = totalPages;
    const start = (state.page - 1) * HOME_PER_PAGE;
    const list = pool.slice(start, start + HOME_PER_PAGE);

    if (filtered.length === 0) {
      if (pagEl) pagEl.innerHTML = "";
      if (state.category === "noutati" && !q) {
        grid.innerHTML = `
          <div class="empty-state">
            <p style="margin: 0 0 0.65rem; font-weight: 600;">Momentan nu sunt articole noi în categoria Noutăți.</p>
            <p style="margin: 0 0 1rem; font-size: 0.9rem; color: var(--ink-muted);">Articolele publicate de acum încolo vor apărea aici.</p>
            <button type="button" class="btn btn--secondary btn--sm" id="reset-filters-btn">Vezi toate articolele</button>
          </div>`;
      } else {
        grid.innerHTML = `
          <div class="empty-state">
            <p style="margin: 0 0 0.9rem; font-weight: 600;">Nu am găsit articole pentru căutarea selectată.</p>
            <button type="button" class="btn btn--secondary btn--sm" id="reset-filters-btn">Resetează filtrele</button>
          </div>`;
      }
      document.getElementById("reset-filters-btn")?.addEventListener("click", () => {
        state.category = "toate";
        state.query = "";
        state.page = 1;
        const searchInput = document.getElementById("article-search");
        if (searchInput) searchInput.value = "";
        renderCategoryFilters();
        renderArticles();
      });
      return;
    }

    grid.innerHTML = list
      .map(
        (art) => `
        <article class="article-card" data-open-article="${esc(art.id)}" tabindex="0" role="button" aria-label="Citește articolul: ${esc(art.title)}">
          <div class="article-card__media">
            <img src="${esc(art.image)}" alt="${esc(art.title)}" loading="lazy" onerror="this.onerror=null;this.src='assets/post-integrative.jpg';" />
          </div>
          <div class="article-card__body">
            <div class="article-meta">
              <span class="cat-badge">${esc(art.categoryLabel)}</span>
              <span>${esc(art.readTime)}</span>
            </div>
            <h3 class="article-card__title">${esc(art.title)}</h3>
            <p class="article-card__excerpt">${esc(art.excerpt)}</p>
            <div class="article-card__footer">
              <span>${esc(art.date)}</span>
              <span class="link-arrow">
                <span>Citește</span>
                ${ICONS.arrowRight}
              </span>
            </div>
          </div>
        </article>`
      )
      .join("");

    if (pagEl) {
      if (totalPages <= 1) {
        pagEl.innerHTML = "";
      } else {
        let html = `<button type="button" class="pag-btn" data-home-page="${state.page - 1}" ${state.page === 1 ? "disabled" : ""}>← Anterior</button>`;
        const from = Math.max(1, state.page - 2);
        const to = Math.min(totalPages, from + 4);
        for (let i = from; i <= to; i++) {
          html += `<button type="button" class="pag-btn ${i === state.page ? "is-active" : ""}" data-home-page="${i}">${i}</button>`;
        }
        html += `<button type="button" class="pag-btn" data-home-page="${state.page + 1}" ${state.page === totalPages ? "disabled" : ""}>Următor →</button>`;
        pagEl.innerHTML = html;
        pagEl.querySelectorAll("[data-home-page]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const p = parseInt(btn.dataset.homePage, 10);
            if (p >= 1 && p <= totalPages && p !== state.page) {
              state.page = p;
              renderArticles();
              document.getElementById("articole")?.scrollIntoView({ behavior: "smooth" });
            }
          });
        });
      }
    }

    document.querySelectorAll("[data-open-article]").forEach((el) => {
      const handler = () => {
        const id = el.dataset.openArticle;
        const found = data.articles.find((a) => a.id === id);
        if (found && found.directOpen && found.nativeUrl) {
          window.location.href = found.nativeUrl;
          return;
        }
        openArticleModal(id);
      };
      el.addEventListener("click", handler);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handler();
        }
      });
    });
  }

  function openArticleModal(id) {
    const art = data.articles.find((a) => a.id === id);
    const body = document.getElementById("article-modal-body");
    if (!art || !body) return;

    body.innerHTML = `
      <div class="modal-article__hero">
        <img src="${esc(art.image)}" alt="${esc(art.title)}" />
      </div>
      <div class="article-meta">
        <span class="cat-badge">${esc(art.categoryLabel)}</span>
        <span>${esc(art.date)}</span>
        <span>· ${esc(art.readTime)}</span>
        <span>· Dr. Ruxandra Constantina</span>
      </div>
      <h2 id="article-modal-title" class="modal-article__title">${esc(art.title)}</h2>
      <div class="modal-article__content">
        ${art.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}
      </div>
      ${
        art.takeaways?.length
          ? `<div class="takeaways-box">
               <h3 class="takeaways-box__title">Idei esențiale de reținut</h3>
               <ul>${art.takeaways.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
             </div>`
          : ""
      }
      ${
        art.tags?.length
          ? `<div class="tag-row">${art.tags.map((t) => `<span class="tag-chip">#${esc(t)}</span>`).join("")}</div>`
          : ""
      }
      <div class="modal-foot-actions">
        <button type="button" class="btn btn--secondary btn--sm" id="copy-article-link">
          ${ICONS.copy}
          <span>Copiază linkul articolului</span>
        </button>
        <a
          href="${esc(art.nativeUrl || art.originalUrl)}"
          ${art.nativeUrl ? "" : 'target="_blank" rel="noopener noreferrer"'}
          class="btn btn--primary btn--sm"
        >
          <span>${art.nativeUrl ? "Deschide pagina completă" : "Citește versiunea originală"}</span>
          ${art.nativeUrl ? ICONS.arrowRight : ICONS.external}
        </a>
      </div>
    `;

    body.querySelector("#copy-article-link")?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(art.originalUrl);
        showToast("Linkul articolului a fost copiat.");
      } catch {
        showToast("Link: " + art.originalUrl);
      }
    });

    openModal("article-modal");
  }

  // Render Sidebar Popular Topics & Archive
  function renderSidebar() {
    const popularEl = document.getElementById("popular-list");
    if (popularEl) {
      popularEl.innerHTML = data.popularTopics
        .map((item, idx) => {
          const num = String(idx + 1).padStart(2, "0");
          if (item.articleId) {
            return `
              <button type="button" class="popular-item" data-popular-article="${esc(item.articleId)}">
                <span class="popular-item__num">${num}</span>
                <span>
                  <span class="popular-item__title">${esc(item.title)}</span>
                  <span class="popular-item__desc" style="display:block;">${esc(item.desc)}</span>
                </span>
              </button>`;
          }
          return `
            <a class="popular-item" href="${esc(item.url)}" ${item.internal ? "" : 'target="_blank" rel="noopener noreferrer"'}>
              <span class="popular-item__num">${num}</span>
              <span>
                <span class="popular-item__title">${esc(item.title)}</span>
                <span class="popular-item__desc" style="display:block;">${esc(item.desc)}</span>
              </span>
            </a>`;
        })
        .join("");

      popularEl.querySelectorAll("[data-popular-article]").forEach((btn) => {
        btn.addEventListener("click", () => openArticleModal(btn.dataset.popularArticle));
      });
    }

    const archiveEl = document.getElementById("archive-grid");
    if (archiveEl) {
      archiveEl.innerHTML = data.archiveStats
        .map(
          (item) => `
          <a class="archive-chip" href="articole.html?an=${esc(item.year)}" title="Arhiva ${esc(item.year)} (${item.count} articole)">
            <strong>${esc(item.year)}</strong>
            <span>(${item.count})</span>
          </a>`
        )
        .join("");
    }
  }

  // Render Partners
  function renderPartners() {
    const el = document.getElementById("partners-list");
    if (!el) return;
    el.innerHTML = data.partners
      .map(
        (p) => `
        <a class="partner-chip" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">
          <span>${esc(p.name)}</span>
          ${ICONS.external}
        </a>`
      )
      .join("");
  }

  // Render TV Episodes from CMS (episodes-data.js) — real YouTube & Facebook Reel links!
  function openVideoModal(ep) {
    const titleEl = document.getElementById("video-modal-title");
    const bodyEl = document.getElementById("video-modal-body");
    if (!titleEl || !bodyEl || !ep.yt) return;
    titleEl.textContent = ep.t;
    bodyEl.innerHTML = `
      <div class="article-video-embed">
        <iframe src="https://www.youtube.com/embed/${esc(ep.yt)}?autoplay=1" title="${esc(ep.t)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>
      </div>
      <p style="color:var(--ink-secondary);margin:0.85rem 0 1.25rem;">${esc(ep.desc)}</p>
      <div class="modal-foot-actions">
        <span class="platform-badge platform-badge--youtube">YouTube · ${esc(ep.d)}</span>
        <a href="${esc(ep.u)}" target="_blank" rel="noopener noreferrer" class="btn btn--secondary btn--sm">Deschide pe YouTube ↗</a>
      </div>`;
    openModal("video-modal");
  }

  function renderEpisodes() {
    const el = document.getElementById("episodes-grid");
    if (!el) return;
    const source = Array.isArray(window.SITE_EPISODES) && window.SITE_EPISODES.length
      ? window.SITE_EPISODES
      : [];
    const featured = source.filter((ep) => ep.f).slice(0, 6);
    const list = featured.length ? featured : source.slice(0, 6);

    el.innerHTML = list
      .map((ep, idx) => {
        const isFb = ep.p && ep.p.startsWith("facebook");
        const badgeLabel = ep.p === "facebook-reel" ? "Facebook Reel" : isFb ? "Facebook Video" : "YouTube";
        const badgeCls = isFb ? "platform-badge--facebook" : "platform-badge--youtube";
        const thumbHtml = ep.thumb
          ? `<img src="${esc(ep.thumb)}" alt="${esc(ep.t)}" loading="lazy" />`
          : `<div class="episode-thumb__placeholder ${isFb ? "is-facebook" : ""}">
               <span>${isFb ? "Numai de bine" : "Emisiune TV"}</span>
             </div>`;
        const playBtn = ep.yt
          ? `<button type="button" class="episode-thumb__play" data-home-play="${idx}" aria-label="Redă ${esc(ep.t)}">${ICONS.play}</button>`
          : `<a href="${esc(ep.u)}" target="_blank" rel="noopener noreferrer" class="episode-thumb__play" aria-label="Deschide ${esc(ep.t)}">${ICONS.play}</a>`;
        const cta = ep.yt
          ? `<button type="button" class="link-arrow" data-home-play="${idx}" style="background:none;border:0;padding:0;"><span>Redă aici</span>${ICONS.arrowRight}</button>`
          : `<a href="${esc(ep.u)}" target="_blank" rel="noopener noreferrer" class="link-arrow"><span>${isFb ? "Deschide pe Facebook" : "Urmărește"}</span>${ICONS.arrowRight}</a>`;

        return `
          <article class="episode-card episode-card--media reveal">
            <div class="episode-card__thumb">
              ${thumbHtml}
              <span class="episode-thumb__badge"><span class="platform-badge ${badgeCls}">${badgeLabel}</span></span>
              ${playBtn}
            </div>
            <div class="episode-card__content">
              <div class="article-meta">
                <span class="cat-badge">${esc(ep.c)}</span>
                <span>${esc(ep.d)}</span>
              </div>
              <h3 class="episode-card__title">${esc(ep.t)}</h3>
              <p class="episode-card__desc">${esc(ep.desc)}</p>
              <div class="episode-card__actions">
                ${cta}
                <a href="${esc(ep.u)}" target="_blank" rel="noopener noreferrer" style="font-size:0.8rem;color:var(--ink-muted);">Link extern ↗</a>
              </div>
            </div>
          </article>`;
      })
      .join("");

    el.querySelectorAll("[data-home-play]").forEach((btn) => {
      btn.addEventListener("click", () => openVideoModal(list[Number(btn.dataset.homePlay)]));
    });
  }

  // Portrait graceful fallback (if offline or Blogger image blocked)
  function initPortraitFallback() {
    const img = document.getElementById("doctor-portrait-img");
    const wrapper = document.getElementById("doctor-avatar");
    if (!img || !wrapper) return;
    img.addEventListener("error", () => wrapper.classList.add("is-fallback"));
    if (img.complete && img.naturalWidth === 0) {
      wrapper.classList.add("is-fallback");
    }
  }

  // Modern Consultation Form: Netlify Forms (email notification) + WhatsApp direct option
  function initBookingForm() {
    const form = document.getElementById("booking-form");
    const feedback = document.getElementById("booking-feedback");
    const typeInput = document.getElementById("bf-type");
    const waBtn = document.getElementById("booking-whatsapp-btn");
    const submitBtn = document.getElementById("booking-submit-btn");
    if (!form || !feedback) return;

    // Interactive service chips
    form.querySelectorAll("[data-consult-type]").forEach((chip) => {
      chip.addEventListener("click", () => {
        form.querySelectorAll("[data-consult-type]").forEach((c) => c.classList.remove("is-active"));
        chip.classList.add("is-active");
        if (typeInput) typeInput.value = chip.dataset.consultType;
      });
    });

    function showErr(msg) {
      feedback.classList.add("is-visible");
      feedback.style.background = "#FDF1EC";
      feedback.style.borderColor = "#E8B9A6";
      feedback.style.color = "#7D2D16";
      feedback.textContent = msg;
    }

    function buildMessage() {
      const name = (form.nume?.value || "").trim();
      const phone = (form.telefon?.value || "").trim();
      const email = (form.email?.value || "").trim();
      const type = typeInput?.value || "Consultație online";
      const pref = form.interval?.value || "";
      const message = (form.mesaj?.value || "").trim();
      return [
        "Bună ziua! Doresc o programare:",
        `• Nume: ${name}`,
        `• Telefon: ${phone}`,
        email ? `• E-mail: ${email}` : "",
        `• Serviciu: ${type}`,
        pref ? `• Interval preferat: ${pref}` : "",
        message ? `• Detalii: ${message}` : "",
      ].filter(Boolean).join("\n");
    }

    function validate() {
      const name = (form.nume?.value || "").trim();
      const phone = (form.telefon?.value || "").trim();
      const message = (form.mesaj?.value || "").trim();
      const gdpr = form.gdpr?.checked;
      if (!name || !phone) {
        showErr("Te rugăm să completezi numele și numărul de telefon.");
        return false;
      }
      if (!message) {
        showErr("Te rugăm să descrii pe scurt motivul consultației.");
        return false;
      }
      if (!gdpr) {
        showErr("Te rugăm să bifezi acordul privind folosirea datelor pentru programare.");
        return false;
      }
      return true;
    }

    waBtn?.addEventListener("click", () => {
      if (!validate()) return;
      const phoneDigits = (window.SITE_SETTINGS?.cabinetPhone || data.brand.cabinetPhone || "0734410417").replace(/[^\d]/g, "");
      const roWa = phoneDigits.startsWith("0") ? "4" + phoneDigits : phoneDigits;
      const waUrl = `https://wa.me/${roWa}?text=${encodeURIComponent(buildMessage())}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");
      feedback.style.background = "";
      feedback.style.borderColor = "";
      feedback.style.color = "";
      feedback.classList.add("is-visible");
      feedback.innerHTML = `<strong>WhatsApp a fost deschis!</strong> Verifică mesajul precompletat și apasă <em>Trimite</em> în conversație.`;
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!validate()) return;

      const summary = buildMessage();
      const accessKey = (window.SITE_SETTINGS?.web3formsKey || "").trim();

      if (submitBtn) submitBtn.disabled = true;
      try {
        if (accessKey) {
          const payload = {
            access_key: accessKey,
            subject: `Cerere consultație — ${(form.nume?.value || "").trim()}`,
            from_name: "Site Dr. Ruxandra Constantina",
            nume: (form.nume?.value || "").trim(),
            telefon: (form.telefon?.value || "").trim(),
            email: (form.email?.value || "").trim(),
            serviciu: typeInput?.value || "Consultație online",
            interval: form.interval?.value || "",
            mesaj: (form.mesaj?.value || "").trim(),
          };
          const res = await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(payload),
          });
          const dataRes = await res.json().catch(() => ({}));
          if (!res.ok || !dataRes.success) throw new Error("send_failed");
          form.reset();
          form.querySelectorAll("[data-consult-type]").forEach((c, i) => c.classList.toggle("is-active", i === 0));
          feedback.style.background = "";
          feedback.style.borderColor = "";
          feedback.style.color = "";
          feedback.classList.add("is-visible");
          feedback.innerHTML = `<strong>Mulțumim! Cererea ta a fost trimisă.</strong> Vei fi contactat(ă) în cel mai scurt timp pentru confirmarea programării.`;
        } else {
          feedback.style.background = "";
          feedback.style.borderColor = "";
          feedback.style.color = "";
          feedback.classList.add("is-visible");
          feedback.innerHTML = `
            <strong>Cererea este pregătită!</strong> Apasă butonul de mai jos pentru a o trimite instant pe WhatsApp sau copiază mesajul:
            <div style="display:flex; flex-wrap:wrap; gap:0.6rem; margin-top:0.85rem;">
              <a href="https://wa.me/40734410417?text=${encodeURIComponent(summary)}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp btn--sm">Trimite pe WhatsApp</a>
              <button type="button" class="btn btn--secondary btn--sm" id="copy-booking-msg">Copiază mesajul</button>
            </div>`;
          feedback.querySelector("#copy-booking-msg")?.addEventListener("click", async () => {
            try {
              await navigator.clipboard.writeText(summary);
              showToast("Mesajul de programare a fost copiat.");
            } catch {
              showToast("Sună direct la 0734 410 417.");
            }
          });
        }
      } catch {
        feedback.classList.add("is-visible");
        feedback.style.background = "#FDF1EC";
        feedback.style.borderColor = "#E8B9A6";
        feedback.style.color = "#7D2D16";
        feedback.innerHTML = `
          <strong>Nu am putut trimite cererea momentan.</strong>
          O poți trimite instant pe WhatsApp sau ne poți suna la <strong>0734 410 417</strong>:
          <div style="display:flex; flex-wrap:wrap; gap:0.6rem; margin-top:0.75rem;">
            <a href="https://wa.me/40734410417?text=${encodeURIComponent(summary)}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp btn--sm">Trimite pe WhatsApp</a>
          </div>`;
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  // Mobile nav drawer
  function initMobileNav() {
    const toggle = document.getElementById("nav-toggle");
    const close = document.getElementById("mobile-nav-close");
    const drawer = document.getElementById("mobile-nav");
    if (!toggle || !drawer) return;

    const setOpen = (open) => {
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", open ? "false" : "true");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.classList.toggle("modal-open", open);
    };

    toggle.addEventListener("click", () => setOpen(true));
    close?.addEventListener("click", () => setOpen(false));
    drawer.addEventListener("click", (e) => {
      if (e.target === drawer) setOpen(false);
    });
    drawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => setOpen(false));
    });
  }

  // Scroll header polish, active link spy & back-to-top
  function initScrollEffects() {
    const header = document.getElementById("site-header");
    const backBtn = document.getElementById("back-to-top");
    const sections = Array.from(document.querySelectorAll("main section[id]"));
    const navLinks = Array.from(document.querySelectorAll(".nav .nav__link"));

    const onScroll = () => {
      const y = window.scrollY;
      header?.classList.toggle("is-scrolled", y > 18);
      backBtn?.classList.toggle("is-visible", y > 480);

      let activeId = sections[0]?.id || "acasa";
      for (const sec of sections) {
        if (y >= sec.offsetTop - 130) {
          activeId = sec.id;
        }
      }
      navLinks.forEach((link) => {
        const href = link.getAttribute("href");
        link.classList.toggle("is-active", href === `#${activeId}`);
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    backBtn?.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Reveal animations
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.04, rootMargin: "0px 0px -10px 0px" }
      );
      document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
      // Guarantee no section ever stays invisible after deep anchor jumps on mobile
      const revealPassed = () => {
        const bottom = window.innerHeight + 120;
        document.querySelectorAll(".reveal:not(.is-visible)").forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top < bottom) {
            el.classList.add("is-visible");
            io.unobserve(el);
          }
        });
      };
      window.addEventListener("hashchange", () => setTimeout(revealPassed, 150));
      window.addEventListener("scroll", revealPassed, { passive: true });
      setTimeout(revealPassed, 250);
    } else {
      document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
    }
  }

  // Modal global listeners
  function initModalListeners() {
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", closeAllModals);
    });
    document.querySelectorAll(".modal").forEach((modal) => {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeAllModals();
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAllModals();
        document.getElementById("mobile-nav")?.classList.remove("is-open");
        document.body.classList.remove("modal-open");
      }
    });

    // Lazy load Google Form iframe only when opened
    document.getElementById("open-gform-btn")?.addEventListener("click", () => {
      const iframe = document.getElementById("gform-iframe");
      if (iframe && !iframe.getAttribute("src")) {
        iframe.setAttribute("src", data.brand.googleFormEmbedUrl);
      }
      openModal("gform-modal");
    });
  }

  // Footer category jump links
  function initCategoryJumpLinks() {
    document.querySelectorAll("[data-jump-category]").forEach((link) => {
      link.addEventListener("click", () => {
        state.category = link.dataset.jumpCategory;
        state.query = "";
        state.page = 1;
        const searchInput = document.getElementById("article-search");
        if (searchInput) searchInput.value = "";
        renderCategoryFilters();
        renderArticles();
      });
    });
  }

  // Search input
  function initSearch() {
    const input = document.getElementById("article-search");
    if (!input) return;
    let timer = null;
    input.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        state.query = input.value;
        state.page = 1;
        renderArticles();
      }, 120);
    });
  }

  // Optional editable schedule, address, phones & email sync (from data.js + Decap CMS settings-override.js)
  function initContactConfig() {
    const overrides = window.SITE_SETTINGS || {};
    const emailEl = document.getElementById("email-info-text");
    const schedEl = document.getElementById("schedule-info-text");
    const email = (overrides.contactEmail || data.brand.contactEmail || "").trim();
    const clinicSched = (overrides.clinicSchedule || data.brand.clinicSchedule || "").trim();
    const cabinetSched = (overrides.cabinetSchedule || data.brand.cabinetSchedule || "").trim();
    const cabinetAddr = (overrides.cabinetAddress || data.brand.cabinetAddress || "").trim();
    const cabPhone = (overrides.cabinetPhone || "").trim();
    const cliPhone = (overrides.clinicPhone || "").trim();

    if (cabPhone && cabPhone !== data.brand.cabinetPhone) {
      const telHref = "tel:" + cabPhone.replace(/[^\d+]/g, "");
      document.querySelectorAll(`a[href="${data.brand.cabinetPhoneHref}"]`).forEach((a) => {
        a.href = telHref;
        a.innerHTML = a.innerHTML.replaceAll(data.brand.cabinetPhone, esc(cabPhone));
      });
    }

    if (cliPhone && cliPhone !== data.brand.clinicPhone) {
      const telHref = "tel:" + cliPhone.replace(/[^\d+]/g, "");
      document.querySelectorAll(`a[href="${data.brand.clinicPhoneHref}"]`).forEach((a) => {
        a.href = telHref;
        a.innerHTML = a.innerHTML.replaceAll(data.brand.clinicPhone, esc(cliPhone));
      });
    }

    if (cabinetAddr) {
      const row = document.getElementById("cabinet-address-row");
      const text = document.getElementById("cabinet-address-text");
      if (row && text) {
        text.innerHTML = `<strong>${esc(cabinetAddr)}</strong>`;
        row.style.display = "flex";
      }
    }

    if (emailEl && email) {
      emailEl.innerHTML = `Scrie direct la <a href="mailto:${esc(email)}"><strong>${esc(email)}</strong></a>.`;
    }
    if (schedEl && (clinicSched || cabinetSched)) {
      const parts = [];
      if (cabinetSched) parts.push(`<strong>Cabinet &amp; Online:</strong> ${esc(cabinetSched)}`);
      if (clinicSched) parts.push(`<strong>Clinică:</strong> ${esc(clinicSched)}`);
      schedEl.innerHTML = parts.join(" · ");
    }
  }

  // Boot
  const yearEl = document.getElementById("current-year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  syncLiveArticlesAndCounts();
  renderServices();
  renderCategoryFilters();
  renderArticles();
  renderSidebar();
  renderPartners();
  renderEpisodes();
  initPortraitFallback();
  initContactConfig();
  initBookingForm();
  initMobileNav();
  initModalListeners();
  initCategoryJumpLinks();
  initSearch();
  initScrollEffects();
})();
