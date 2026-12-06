// The theme script, inlined in <head> by BaseLayout before the stylesheet so the page never flashes
// the wrong theme. It follows the system preference until the toggle stores a choice. Its SHA-256 hash
// is listed in the CSP in public/_headers: run `npm run check:headers` after changing it.
// @ts-check
(() => {
  const root = document.documentElement;
  const media = matchMedia("(prefers-color-scheme: dark)");
  const colors = { light: "#f5f5f5", dark: "#0b0c0f" };

  /** @returns {"light" | "dark" | null} */
  const stored = () => {
    try {
      const value = localStorage.getItem("theme");

      return value === "light" || value === "dark" ? value : null;
    } catch {
      return null;
    }
  };

  /**
   * @param {"light" | "dark"} theme
   * @param {boolean} chosen whether the theme was chosen with the toggle (not the system's)
   */
  const apply = (theme, chosen) => {
    root.dataset.theme = theme;

    if (chosen) {
      for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
        meta.setAttribute("content", colors[theme]);
      }
    }

    for (const button of document.querySelectorAll("[data-theme-toggle]")) {
      button.setAttribute("aria-pressed", String(theme === "dark"));
    }
  };

  const initial = stored();
  apply(initial ?? (media.matches ? "dark" : "light"), initial !== null);

  media.addEventListener("change", (event) => {
    if (stored() === null) {
      apply(event.matches ? "dark" : "light", false);
    }
  });

  document.addEventListener("DOMContentLoaded", () => {
    apply(root.dataset.theme === "dark" ? "dark" : "light", stored() !== null);
  });

  document.addEventListener("click", (event) => {
    const target = event.target;

    if (!(target instanceof Element) || !target.closest("[data-theme-toggle]")) {
      return;
    }

    const next = root.dataset.theme === "dark" ? "light" : "dark";

    try {
      localStorage.setItem("theme", next);
    } catch {
      // Storage is unavailable (private mode): the choice lasts until the page is left.
    }

    apply(next, true);
  });
})();
