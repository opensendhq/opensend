import { DOCS_PAGE_LOADERS } from '@/constants/docs-page-loaders'
import { docsPageHasTable, docsViewTableLoading } from '@/lib/docs-view-loading'
import type { DocsPage } from '@/types/interfaces/docs'
import { keptPromise } from '@repo/ui/lib/kept-promise'
import { unlessReloading } from '@repo/ui/lib/lazy-chunk'

const loading = new Map<string, Promise<DocsPage>>()

const loadPage = async (slug: string): Promise<DocsPage> => {
  const load = DOCS_PAGE_LOADERS[slug]
  if (!load) throw new Error(slug)
  const page = await load()
  if (docsPageHasTable(page)) await docsViewTableLoading()
  return page
}

export const docsPageLoads = (slug: string | undefined): slug is string =>
  slug !== undefined && Object.hasOwn(DOCS_PAGE_LOADERS, slug)

export const docsPageLoading = (slug: string): Promise<DocsPage> =>
  keptPromise(
    loading,
    slug,
    unlessReloading(() => loadPage(slug)),
  )
