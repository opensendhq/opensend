import { DOCS_PAGE_LOADERS } from '@/constants/docs-page-loaders'
import type { DocsPage } from '@/types/interfaces/docs'
import { keptPromise } from '@repo/ui/lib/kept-promise'
import { unlessReloading } from '@repo/ui/lib/lazy-chunk'

const loading = new Map<string, Promise<DocsPage>>()

export const docsPageLoads = (slug: string | undefined): slug is string =>
  slug !== undefined && Object.hasOwn(DOCS_PAGE_LOADERS, slug)

export const docsPageLoading = (slug: string): Promise<DocsPage> =>
  keptPromise(
    loading,
    slug,
    unlessReloading(DOCS_PAGE_LOADERS[slug] ?? (() => Promise.reject(new Error(slug)))),
  )
