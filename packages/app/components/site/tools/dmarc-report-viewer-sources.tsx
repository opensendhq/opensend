import { SiteToolWide } from '@/components/site/site-tool-wide'
import { DmarcReportViewerLookup } from '@/components/site/tools/dmarc-report-viewer-lookup'
import { siteToolDmarcSourceColumns } from '@/constants/site-tool-dmarc-report-columns'
import {
  SITE_TOOL_DMARC_CSV_COLUMNS,
  SITE_TOOL_DMARC_CSV_NAME,
  SITE_TOOL_DMARC_FILTERS,
  SITE_TOOL_DMARC_TABLE_WIDTH,
  siteToolDmarcFilterItems,
} from '@/constants/site-tool-dmarc-report-viewer'
import { useSiteToolPages } from '@/hooks/use-site-tool-pages'
import { dmarcCsvRows, dmarcLookupAddress, dmarcRowsShown } from '@/lib/dmarc-rows'
import type { SiteToolDmarcSourcesProps } from '@/types/interfaces/site-tool-dmarc-report-viewer'
import type { SiteToolDmarcFilter } from '@/types/types/site-tool-dmarc-report-viewer'
import { DownloadSimple, FileMagnifyingGlass } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { DataTable } from '@repo/ui/components/data-table'
import { FilterSelect } from '@repo/ui/components/filter-select'
import { SearchField } from '@repo/ui/components/search-field'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { saveCsv } from '@repo/ui/lib/csv'
import { useMemo, useState } from 'react'

export function DmarcReportViewerSources({ rows }: SiteToolDmarcSourcesProps) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<SiteToolDmarcFilter>(SITE_TOOL_DMARC_FILTERS.ALL)
  const columns = useMemo(() => siteToolDmarcSourceColumns(), [])
  const wanted = useMemo(() => dmarcRowsShown(rows, query, filter), [rows, query, filter])
  const { shown, pagination, restart } = useSiteToolPages(wanted)
  const address = useMemo(() => dmarcLookupAddress(rows), [rows])

  return (
    <SiteToolWide title={m['site.tools.dmarcReportViewer.sources.title']()}>
      <div className="flex flex-wrap items-center gap-2">
        <SearchField
          value={query}
          shortcut={false}
          onChange={(next) => {
            setQuery(next)
            restart()
          }}
          placeholder={m['site.tools.dmarcReportViewer.sources.search']()}
          aria-label={m['site.tools.dmarcReportViewer.sources.search']()}
          className={SEARCH_TOOLBAR_CLASS}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={wanted.length === 0}
          onClick={() =>
            saveCsv(
              SITE_TOOL_DMARC_CSV_NAME,
              Object.values(SITE_TOOL_DMARC_CSV_COLUMNS),
              dmarcCsvRows(wanted),
            )
          }
        >
          <DownloadSimple className="size-4" />
          {m['site.tools.dmarcReportViewer.sources.csv']()}
        </Button>
        <FilterSelect
          items={siteToolDmarcFilterItems()}
          value={filter}
          defaultValue={SITE_TOOL_DMARC_FILTERS.ALL}
          onValueChange={(next) => {
            setFilter(next)
            restart()
          }}
          heading={m['site.tools.dmarcReportViewer.sources.filter']()}
          aria-label={m['site.tools.dmarcReportViewer.sources.filter']()}
        />
      </div>
      <DataTable
        items={shown}
        columns={columns}
        itemKey={(row) => row.id}
        minWidth={SITE_TOOL_DMARC_TABLE_WIDTH}
        pagination={pagination}
        paginationNoun={m['site.tools.dmarcReportViewer.sources.noun']()}
        empty={{
          icon: FileMagnifyingGlass,
          title:
            rows.length > 0
              ? m['site.tools.dmarcReportViewer.sources.emptyTitle']()
              : m['site.tools.dmarcReportViewer.sources.noneTitle'](),
          description:
            rows.length > 0
              ? m['site.tools.dmarcReportViewer.sources.emptyLine']()
              : m['site.tools.dmarcReportViewer.sources.noneLine'](),
        }}
      />
      {address ? <DmarcReportViewerLookup address={address} /> : null}
    </SiteToolWide>
  )
}
