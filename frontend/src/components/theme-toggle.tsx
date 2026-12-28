export const initializeTheme = `
(() => {
  const root = document.documentElement;
  const preference = window.matchMedia("(prefers-color-scheme: dark)");
  const storageKey = "tracepoint-theme";
  const isDark = () => root.dataset.theme === "dark" || (!root.dataset.theme && preference.matches);
  const syncButton = () => {
    document.querySelector("[data-theme-toggle]")?.setAttribute("aria-pressed", String(isDark()));
  };

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === "dark" || saved === "light") root.dataset.theme = saved;
  } catch {}

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element) || !event.target.closest("[data-theme-toggle]")) return;
    const next = isDark() ? "light" : "dark";
    root.dataset.theme = next;
    syncButton();
    try {
      localStorage.setItem(storageKey, next);
    } catch {}
  });
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", syncButton, { once: true });
  } else {
    syncButton();
  }
  if (preference.addEventListener) preference.addEventListener("change", syncButton);
  else preference.addListener(syncButton);
})();
`;

export function ThemeToggle() {
  return (
    <button type="button" className="theme-toggle" data-theme-toggle aria-label="Dark mode" aria-pressed="false" title="Toggle dark mode" suppressHydrationWarning>
      <svg className="theme-icon-light" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19m0-14-1.4 1.4M6.4 17.6 5 19" />
      </svg>
      <svg className="theme-icon-dark" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <path d="M20.5 15.2A8.5 8.5 0 0 1 8.8 3.5a8.5 8.5 0 1 0 11.7 11.7Z" />
      </svg>
    </button>
  );
}
