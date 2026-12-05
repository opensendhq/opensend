import type { OpenLayer } from '#ui/types/interfaces/ui'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'

const openLayers = new Map<string, OpenLayer>()

export const keepKeysInLayer = (event: ReactKeyboardEvent<HTMLElement>): void => {
  if (event.key !== 'Escape') event.stopPropagation()
}

export const enterLayer = (
  id: string,
  chain: readonly string[],
  close: (() => void) | null,
): (() => void) => {
  for (const [otherId, other] of openLayers) {
    if (otherId !== id && !chain.includes(otherId)) other.close()
  }
  if (close) openLayers.set(id, { close })
  return () => {
    openLayers.delete(id)
  }
}
