const MAX_WAIT_MS = 400

export function preloadImage(src: string | null | undefined) {
  if (!src) return Promise.resolve()
  return new Promise<void>((resolve) => {
    const image = new Image()
    const done = () => resolve()
    image.onload = done
    image.onerror = done
    window.setTimeout(done, MAX_WAIT_MS)
    image.src = src
  })
}
