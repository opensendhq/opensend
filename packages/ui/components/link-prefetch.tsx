import { LINK_PREFETCH_KEEP } from '#ui/constants/link-prefetch'
import { useLatestCallback } from '#ui/hooks/use-latest-callback'
import { useLinkIntent } from '#ui/hooks/use-link-intent'
import { watchNavLinks } from '#ui/lib/link-prefetch'
import type { LinkPrefetchProps } from '#ui/types/interfaces/link-prefetch'
import { useEffect, useState } from 'react'
import { PrefetchPageLinks, useLocation } from 'react-router'

export function LinkPrefetch({ onPage }: LinkPrefetchProps) {
  const { pathname } = useLocation()
  const [pages, setPages] = useState<string[]>([])

  const add = useLatestCallback((page: string) => {
    onPage?.(page)
    setPages((shown) =>
      shown.includes(page) ? shown : [...shown, page].slice(-LINK_PREFETCH_KEEP),
    )
  })

  useLinkIntent(add)

  useEffect(() => watchNavLinks(add), [pathname, add])

  return pages.map((page) => <PrefetchPageLinks key={page} page={page} />)
}
