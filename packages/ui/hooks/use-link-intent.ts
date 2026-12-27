import { prefetchablePage, watchLinkIntent } from '#ui/lib/link-prefetch'
import { LINK_PREFETCH_HOVER_MS } from '#ui/constants/link-prefetch'
import { useLatestCallback } from '#ui/hooks/use-latest-callback'
import { useEffect } from 'react'

export function useLinkIntent(
  onIntent: (page: string) => void,
  pageOf: (target: EventTarget | null) => string | null = prefetchablePage,
): void {
  const latest = useLatestCallback(onIntent)

  useEffect(() => watchLinkIntent(latest, LINK_PREFETCH_HOVER_MS, pageOf), [latest, pageOf])
}
