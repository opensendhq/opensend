import { docsPageResults, docsSearchStarters } from '@/lib/docs-search-pages'
import type { DocsSearchSection } from '@/types/interfaces/docs'
import type { DocsSearchResults } from '@/types/types/docs'
import { isSearching } from '@repo/ui/lib/search-list'
import { useEffect, useState } from 'react'

export function useDocsSearch(query: string, open: boolean): DocsSearchSection[] {
  const [results, setResults] = useState<DocsSearchResults | null>(null)

  useEffect(() => {
    if (!open || results) return
    let wanted = true
    import('@/lib/docs-search')
      .then(({ docsSearchResults }) => {
        if (wanted) setResults(() => docsSearchResults)
      })
      .catch(() => undefined)
    return () => {
      wanted = false
    }
  }, [open, results])

  if (!isSearching(query)) return docsSearchStarters()
  return (results ?? docsPageResults)(query)
}
