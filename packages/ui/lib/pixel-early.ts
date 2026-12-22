import { PIXEL_EARLY_ATTRIBUTE, PIXEL_EARLY_SELECTOR } from '#ui/constants/pixel'
import { prefersStillMotion } from '#ui/lib/motion-preference'
import { createPixelField } from '#ui/lib/pixel-field'
import type { PixelEarlyOptions, PixelSurface } from '#ui/types/interfaces/pixel'

const begin = (canvas: PixelSurface): void => {
  if (canvas.pixelEarly) return
  const options: PixelEarlyOptions = JSON.parse(canvas.getAttribute(PIXEL_EARLY_ATTRIBUTE) ?? '')
  const still = prefersStillMotion()
  const field = createPixelField(canvas, { ...options, staged: !still })
  if (!field) return

  let stop: (() => void) | null = null
  const watcher = new IntersectionObserver((entries) => {
    const seen = !still && Boolean(entries[entries.length - 1]?.isIntersecting)
    if (seen) stop ??= field.play()
    else {
      stop?.()
      stop = null
    }
  })
  watcher.observe(canvas)
  canvas.pixelEarly = { field, release: () => watcher.disconnect() }
}

export const beginPixels = (): void => {
  document.querySelectorAll<PixelSurface>(PIXEL_EARLY_SELECTOR).forEach(begin)
}
