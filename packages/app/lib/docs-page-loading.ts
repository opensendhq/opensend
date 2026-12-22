import { DOCS_PAGE_LOADERS } from '@/constants/docs-page-loaders'
import type { DocsPage } from '@/types/interfaces/docs'

const loading = new Map<string, Promise<DocsPage>>()

export const docsPageLoads = (slug: string | undefined): slug is string =>
  slug !== undefined && Object.hasOwn(DOCS_PAGE_LOADERS, slug)

export const docsPageLoading = (slug: string): Promise<DocsPage> => {
  const known = loading.get(slug)
  if (known) return known
  const load = DOCS_PAGE_LOADERS[slug]
  const page = load ? load() : Promise.reject(new Error(slug))
  loading.set(slug, page)
  page.catch(() => loading.delete(slug))
  return page
}
