import { LINK_PREFETCH_HOVER_MS } from '#ui/constants/link-prefetch'
import { useLatestCallback } from '#ui/hooks/use-latest-callback'
import { watchLinkIntent } from '#ui/lib/link-prefetch'
import { useEffect } from 'react'

export function useLinkIntent(
  onIntent: (page: string) => void,
  dwell: number = LINK_PREFETCH_HOVER_MS,
): void {
  const latest = useLatestCallback(onIntent)

  useEffect(() => watchLinkIntent(latest, dwell), [latest, dwell])
}
