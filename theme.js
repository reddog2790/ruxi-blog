/* ==========================================================================
   Theme Switcher — Light / Dark / High Contrast
   Persisted in localStorage, shared across index.html, articole.html & all 281 articles
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "rc-site-theme";
  const THEMES = [
    { id: "light", label: "Luminos", short: "Luminos" },
    { id: "dark", label: "Întunecat", short: "Întunecat" },
    { id: "contrast", label: "Contrast ridicat", short: "Contrast" },
  ];

  const ICONS = {
    light: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
    dark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
    contrast: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" stroke="none"/></svg>`,
  };

  function getStoredTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && THEMES.some((t) => t.id === saved)) return saved;
    } catch {
      /* ignore storage restrictions */
    }
    return "light";
  }

  function applyTheme(themeId) {
    const valid = THEMES.some((t) => t.id === themeId) ? themeId : "light";
    if (valid === "light") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", valid);
    }
    try {
      localStorage.setItem(STORAGE_KEY, valid);
    } catch {
      /* ignore */
    }
    updateControls(valid);
  }

  function updateControls(activeId) {
    const info = THEMES.find((t) => t.id === activeId) || THEMES[0];
    document.querySelectorAll("[data-theme-cycle]").forEach((btn) => {
      const nextIdx = (THEMES.findIndex((t) => t.id === activeId) + 1) % THEMES.length;
      const next = THEMES[nextIdx];
      btn.setAttribute("aria-label", `Temă curentă: ${info.label}. Schimbă la ${next.label}`);
      btn.setAttribute("title", `Temă: ${info.label} (apasă pentru ${next.label})`);
      btn.innerHTML = `${ICONS[activeId]}<span class="theme-btn__label">${info.short}</span>`;
    });

    document.querySelectorAll("[data-set-theme]").forEach((btn) => {
      const isMatch = btn.dataset.setTheme === activeId;
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
    });
  }

  function cycleTheme() {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    const idx = THEMES.findIndex((t) => t.id === current);
    const next = THEMES[(idx + 1) % THEMES.length];
    applyTheme(next.id);
  }

  // Apply immediately
  const initial = getStoredTheme();
  if (initial !== "light") {
    document.documentElement.setAttribute("data-theme", initial);
  }

  document.addEventListener("DOMContentLoaded", () => {
    updateControls(getStoredTheme());
    document.querySelectorAll("[data-theme-cycle]").forEach((btn) => {
      btn.addEventListener("click", cycleTheme);
    });
    document.querySelectorAll("[data-set-theme]").forEach((btn) => {
      btn.addEventListener("click", () => applyTheme(btn.dataset.setTheme));
    });
  });

  window.RC_THEME = { apply: applyTheme, cycle: cycleTheme, current: getStoredTheme };
})();
