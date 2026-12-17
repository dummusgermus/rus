/** Register asset cache SW in production (GitHub Pages has short HTTP cache TTLs). */
export function registerServiceWorker() {
  if (import.meta.env.DEV) return
  if (!('serviceWorker' in navigator)) return

  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js').catch(() => {
      // Private browsing / blocked SW — app still works without cache.
    })
  })
}
