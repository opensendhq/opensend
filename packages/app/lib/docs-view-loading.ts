import { DOCS_BLOCK_KINDS } from '@/constants/docs'
import { DOCS_LIGHT_VIEWS, DOCS_VIEW_TABLE_FILE } from '@/constants/docs-views'
import type { DocsPage } from '@/types/interfaces/docs'
import type { DocsViewTableFile } from '@/types/types/docs'
import { keptPromise } from '@repo/ui/lib/kept-promise'
import { unlessReloading } from '@repo/ui/lib/lazy-chunk'

const loading = new Map<string, Promise<DocsViewTableFile>>()

export const docsViewTableLoading = (): Promise<DocsViewTableFile> =>
  keptPromise(
    loading,
    DOCS_VIEW_TABLE_FILE,
    unlessReloading(() => import('@/components/docs/docs-view-table')),
  )

export const docsPageHasTable = (page: DocsPage): boolean =>
  page.sections.some((section) =>
    section.blocks.some(
      (block) => block.kind === DOCS_BLOCK_KINDS.VIEW && !DOCS_LIGHT_VIEWS.includes(block.view),
    ),
  )
