import { DmarcReportViewerCheck } from '@/components/site/tools/dmarc-report-viewer-check'
import { DmarcReportViewerTreatment } from '@/components/site/tools/dmarc-report-viewer-treatment'
import {
  SITE_TOOL_DMARC_ADDRESS_CLASS,
  SITE_TOOL_DMARC_FORM_NAMES,
  SITE_TOOL_DMARC_FROM_CLASS,
} from '@/constants/site-tool-dmarc-report-viewer'
import { dmarcReportMessages, dmarcReportPassing } from '@/lib/dmarc-rows'
import { dmarcDayRange, dmarcPolicyText, dmarcShare } from '@/lib/dmarc-text'
import type { DmarcReport, DmarcRow } from '@/types/interfaces/dmarc-report'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { CopyButton } from '@repo/ui/components/copy-button'
import { DATA_CELL_KINDS } from '@repo/ui/constants/ui'
import type { DataColumn } from '@repo/ui/types/types/ui'

export const siteToolDmarcSourceColumns = (): DataColumn<DmarcRow>[] => [
  {
    id: 'address',
    header: m['site.tools.dmarcReportViewer.sources.address'](),
    width: 'w-[176px]',
    cell: ({ address }) => (
      <div className="flex items-center gap-1">
        <span className={SITE_TOOL_DMARC_ADDRESS_CLASS}>{address}</span>
        {address ? <CopyButton value={address} /> : null}
      </div>
    ),
  },
  {
    id: 'messages',
    header: m['site.tools.dmarcReportViewer.sources.messages'](),
    kind: DATA_CELL_KINDS.NUMBER,
    width: 'w-[92px]',
    cell: ({ count }) => count,
  },
  {
    id: 'dmarc',
    header: m['site.tools.dmarcReportViewer.sources.dmarc'](),
    kind: DATA_CELL_KINDS.BADGE,
    width: 'w-[84px]',
    cell: ({ passes }) => (
      <Badge variant={passes ? 'success' : 'danger'}>
        {passes
          ? m['site.tools.dmarcReportViewer.results.pass']()
          : m['site.tools.dmarcReportViewer.results.fail']()}
      </Badge>
    ),
  },
  {
    id: 'action',
    header: m['site.tools.dmarcReportViewer.sources.action'](),
    width: 'w-[170px]',
    cell: (row) => <DmarcReportViewerTreatment row={row} />,
  },
  {
    id: 'dkim',
    header: m['site.tools.dmarcReportViewer.sources.dkim'](),
    width: 'w-[230px]',
    cell: ({ dkim }) => <DmarcReportViewerCheck check={dkim} signature />,
  },
  {
    id: 'spf',
    header: m['site.tools.dmarcReportViewer.sources.spf'](),
    width: 'w-[220px]',
    cell: ({ spf }) => <DmarcReportViewerCheck check={spf} signature={false} />,
  },
  {
    id: 'from',
    header: m['site.tools.dmarcReportViewer.sources.from'](),
    width: 'w-[144px]',
    cell: ({ from }) => <span className={SITE_TOOL_DMARC_FROM_CLASS}>{from}</span>,
  },
]

export const siteToolDmarcReportColumns = (): DataColumn<DmarcReport>[] => [
  {
    id: 'reporter',
    header: m['site.tools.dmarcReportViewer.table.reporter'](),
    cell: ({ reporter }) => (
      <span title={reporter} className="text-foreground">
        {reporter || m['site.tools.dmarcReportViewer.values.unknown']()}
      </span>
    ),
  },
  {
    id: 'domain',
    header: m['site.tools.dmarcReportViewer.table.domain'](),
    cell: ({ policy }) => <span title={policy.domain}>{policy.domain}</span>,
  },
  {
    id: 'days',
    header: m['site.tools.dmarcReportViewer.table.days'](),
    cell: ({ begin, end }) => dmarcDayRange(begin, end),
  },
  {
    id: 'messages',
    header: m['site.tools.dmarcReportViewer.table.messages'](),
    kind: DATA_CELL_KINDS.NUMBER,
    width: 'w-[104px]',
    cell: dmarcReportMessages,
  },
  {
    id: 'passed',
    header: m['site.tools.dmarcReportViewer.table.passed'](),
    kind: DATA_CELL_KINDS.NUMBER,
    width: 'w-[104px]',
    cell: (report) => dmarcShare(dmarcReportPassing(report), dmarcReportMessages(report)),
  },
  {
    id: 'policy',
    header: m['site.tools.dmarcReportViewer.table.policy'](),
    cell: ({ policy }) => dmarcPolicyText(policy.policy),
  },
  {
    id: 'form',
    header: m['site.tools.dmarcReportViewer.table.form'](),
    width: 'w-[110px]',
    cell: ({ form }) => SITE_TOOL_DMARC_FORM_NAMES[form](),
  },
]
