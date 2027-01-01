import type { EmlViewerHeadersProps } from '@/types/interfaces/site-tool-eml-viewer'
import { EmlViewerResults } from '@/components/site/tools/eml-viewer-results'
import { emlHeaderColumns } from '@/constants/site-tool-eml-viewer-columns'
import { SearchField } from '@repo/ui/components/search-field'
import { useSiteToolPages } from '@/hooks/use-site-tool-pages'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { DataTable } from '@repo/ui/components/data-table'
import { m } from '@repo/messages/paraglide/messages'
import { emlHeaderRows } from '@/lib/eml-viewer'
import { Tag } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'

export function EmlViewerHeaders({ headers, checks }: EmlViewerHeadersProps) {
  const [query, setQuery] = useState('')
  const columns = useMemo(() => emlHeaderColumns(), [])
  const rows = useMemo(() => emlHeaderRows(headers, query), [headers, query])
  const { shown, pagination, restart } = useSiteToolPages(rows)

  return (
    <div className="grid grid-cols-1 gap-8">
      <EmlViewerResults checks={checks} />
      <div className="grid grid-cols-1 gap-4">
        <h3 className="text-foreground text-sm leading-5 font-medium">
          {m['site.tools.emlViewer.headers.title']()}
        </h3>
        <div className="flex flex-wrap items-center gap-2">
          <SearchField
            value={query}
            shortcut={false}
            onChange={(next) => {
              setQuery(next)
              restart()
            }}
            placeholder={m['site.tools.emlViewer.headers.search']()}
            aria-label={m['site.tools.emlViewer.headers.search']()}
            className={SEARCH_TOOLBAR_CLASS}
          />
        </div>
        <DataTable
          items={shown}
          columns={columns}
          itemKey={({ id }) => id}
          pagination={pagination}
          empty={{
            icon: Tag,
            title: m['site.tools.emlViewer.headers.emptyTitle'](),
            description: m['site.tools.emlViewer.headers.emptyLine'](),
          }}
        />
      </div>
    </div>
  )
}
