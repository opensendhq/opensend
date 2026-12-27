import { LINK_PREFETCH_SCAN_DELAY_MS } from '#ui/constants/link-prefetch'
import { viewportPrefetchWanted, whenIdle } from '#ui/lib/link-prefetch'
import type { ChunkLoad } from '#ui/types/types/lib'
import { quietly } from '#ui/lib/lazy-chunk'

export const warmChunks = (loads: ChunkLoad[]): (() => void) => {
  let stop: (() => void) | null = null
  const timer = window.setTimeout(() => {
    stop = whenIdle(() => {
      if (viewportPrefetchWanted()) loads.forEach(quietly)
    })
  }, LINK_PREFETCH_SCAN_DELAY_MS)

  return () => {
    window.clearTimeout(timer)
    stop?.()
  }
}
