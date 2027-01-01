import type { EmlViewerRouteProps } from '@/types/interfaces/site-tool-eml-viewer'
import { EML_VIEWER_ROUTE_WIDTH } from '@/constants/site-tool-eml-viewer'
import { emlHopColumns } from '@/constants/site-tool-eml-viewer-columns'
import { useSiteToolPages } from '@/hooks/use-site-tool-pages'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { DataTable } from '@repo/ui/components/data-table'
import { m } from '@repo/messages/paraglide/messages'
import { emlRouteLine } from '@/lib/eml-viewer'
import { Path } from '@phosphor-icons/react'
import { useMemo } from 'react'

export function EmlViewerRoute({ hops }: EmlViewerRouteProps) {
  const columns = useMemo(() => emlHopColumns(), [])
  const { shown, pagination } = useSiteToolPages(hops)

  if (hops.length === 0) {
    return (
      <EmptySlot
        icon={Path}
        title={m['site.tools.emlViewer.route.emptyTitle']()}
        description={m['site.tools.emlViewer.route.emptyLine']()}
      />
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      <p className="text-foreground text-sm leading-6">{emlRouteLine(hops)}</p>
      <DataTable
        items={shown}
        columns={columns}
        itemKey={({ id }) => id}
        minWidth={EML_VIEWER_ROUTE_WIDTH}
        pagination={pagination}
        empty={{ icon: Path, title: m['site.tools.emlViewer.route.emptyTitle']() }}
      />
      <p className="text-muted-foreground text-[13px] leading-5">
        {m['site.tools.emlViewer.route.note']()}
      </p>
    </div>
  )
}
