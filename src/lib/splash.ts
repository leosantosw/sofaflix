const MIN_VISIBLE_MS = 900
const FADE_MS = 450

export function hideSplash() {
  const splash = document.getElementById('splash')
  if (!splash || splash.dataset.leaving) return
  splash.dataset.leaving = 'true'
  window.setTimeout(
    () => {
      splash.classList.add('leaving')
      window.setTimeout(() => splash.remove(), FADE_MS)
    },
    Math.max(0, MIN_VISIBLE_MS - performance.now()),
  )
}
