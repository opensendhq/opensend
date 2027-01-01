import {
  EML_VIEWER_FIRST_STEP,
  EML_VIEWER_MONO_CLASS,
  EML_VIEWER_NAME_ABOVE_CLASS,
  EML_VIEWER_NAME_CLASS,
  EML_VIEWER_REST_CELL,
  EML_VIEWER_REST_WIDTH,
  EML_VIEWER_SERVER_WIDTH,
  EML_VIEWER_TOP_CELL,
} from '@/constants/site-tool-eml-viewer'
import type { EmlViewerHeaderRow } from '@/types/interfaces/site-tool-eml-viewer'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import { CopyButton } from '@repo/ui/components/copy-button'
import type { DataColumn } from '@repo/ui/types/types/ui'
import { m } from '@repo/messages/paraglide/messages'
import type { EmlHop } from '@/types/interfaces/eml'
import { emlTime, emlTook } from '@/lib/eml-viewer'
import { Badge } from '@repo/ui/components/badge'
import { cn } from '@repo/ui/lib/utils'

export const emlHeaderColumns = (): DataColumn<EmlViewerHeaderRow>[] => [
  {
    id: 'name',
    header: m['site.tools.emlViewer.headers.name'](),
    hideBelow: DATA_HIDE_BELOWS.XL,
    className: EML_VIEWER_TOP_CELL,
    cell: ({ name }) => <p className={cn(EML_VIEWER_MONO_CLASS, EML_VIEWER_NAME_CLASS)}>{name}</p>,
  },
  {
    id: 'value',
    header: m['site.tools.emlViewer.headers.value'](),
    width: EML_VIEWER_REST_WIDTH,
    className: EML_VIEWER_REST_CELL,
    cell: ({ name, value, plain }) => (
      <div className="flex min-w-0 items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className={EML_VIEWER_NAME_ABOVE_CLASS}>{name}</p>
          <p className={EML_VIEWER_MONO_CLASS}>{value}</p>
          {plain ? (
            <p className="text-muted-foreground mt-1 whitespace-normal text-[13px] leading-5 [overflow-wrap:anywhere]">
              {m['site.tools.emlViewer.headers.plain']({ text: plain })}
            </p>
          ) : null}
        </div>
        <CopyButton value={value} />
      </div>
    ),
  },
]

export const emlHopColumns = (): DataColumn<EmlHop>[] => [
  {
    id: 'step',
    header: m['site.tools.emlViewer.route.step'](),
    width: 'w-[56px]',
    className: 'align-top',
    cell: ({ id }) => id,
  },
  {
    id: 'from',
    header: m['site.tools.emlViewer.route.from'](),
    width: EML_VIEWER_SERVER_WIDTH,
    className: EML_VIEWER_REST_CELL,
    cell: ({ from, ip }) => (
      <div className="min-w-0">
        <p className={EML_VIEWER_MONO_CLASS}>{from || m['site.tools.emlViewer.route.unnamed']()}</p>
        {ip && ip !== from ? (
          <p className="text-muted-foreground whitespace-normal font-mono text-xs leading-5 [overflow-wrap:anywhere]">
            {ip}
          </p>
        ) : null}
      </div>
    ),
  },
  {
    id: 'by',
    header: m['site.tools.emlViewer.route.by'](),
    width: EML_VIEWER_SERVER_WIDTH,
    className: EML_VIEWER_REST_CELL,
    cell: ({ by }) => (
      <span className={EML_VIEWER_MONO_CLASS}>
        {by || m['site.tools.emlViewer.route.unnamed']()}
      </span>
    ),
  },
  {
    id: 'sealed',
    header: m['site.tools.emlViewer.route.sealed'](),
    kind: DATA_CELL_KINDS.BADGE,
    width: 'w-[132px]',
    className: 'align-top',
    cell: ({ isSealed, protocol }) => (
      <div className="grid justify-items-start gap-1">
        <Badge variant={isSealed ? 'success' : 'neutral'}>
          {isSealed
            ? m['site.tools.emlViewer.route.sealedYes']()
            : m['site.tools.emlViewer.route.sealedNo']()}
        </Badge>
        {protocol ? <span className="text-muted-foreground text-xs">{protocol}</span> : null}
      </div>
    ),
  },
  {
    id: 'time',
    header: m['site.tools.emlViewer.route.time'](),
    width: 'w-[190px]',
    className: 'align-top',
    cell: ({ moment }) => (moment ? emlTime(moment.at) : m['site.tools.emlViewer.route.noTime']()),
  },
  {
    id: 'took',
    header: m['site.tools.emlViewer.route.took'](),
    width: 'w-[130px]',
    className: 'align-top whitespace-normal',
    cell: ({ id, took }) => {
      if (took !== null) return emlTook(took)
      return id === EML_VIEWER_FIRST_STEP
        ? m['site.tools.emlViewer.route.first']()
        : m['site.tools.emlViewer.route.noTime']()
    },
  },
]
