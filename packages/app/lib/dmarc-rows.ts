import { DMARC_CHECK_STATES } from '@/constants/dmarc-report'
import {
  SITE_TOOL_DMARC_ADDRESS,
  SITE_TOOL_DMARC_CSV_COLUMNS,
  SITE_TOOL_DMARC_ERROR_LINES,
  SITE_TOOL_DMARC_FILTERS,
  SITE_TOOL_DMARC_GREETING,
} from '@/constants/site-tool-dmarc-report-viewer'
import { dmarcMessages, dmarcNumber, dmarcReasonText, dmarcResultText } from '@/lib/dmarc-text'
import type { DmarcCheck, DmarcReport, DmarcRow } from '@/types/interfaces/dmarc-report'
import type { SiteToolDmarcFile } from '@/types/interfaces/site-tool-dmarc-report-viewer'
import type { SiteToolDmarcFilter } from '@/types/types/site-tool-dmarc-report-viewer'
import { m } from '@repo/messages/paraglide/messages'

export const dmarcReportMessages = ({ records }: DmarcReport): number =>
  records.reduce((sum, { count }) => sum + count, 0)

export const dmarcReportPassing = ({ records }: DmarcReport): number =>
  records.reduce(
    (sum, { count, dkimAligned, spfAligned }) => sum + (dkimAligned || spfAligned ? count : 0),
    0,
  )

const searchedText = (row: DmarcRow): string =>
  [
    row.address,
    row.from,
    row.record.envelopeFrom,
    row.record.envelopeTo,
    ...row.record.signatures.map(({ domain }) => domain),
    ...row.record.senders.map(({ domain }) => domain),
    ...row.reporters,
  ]
    .join(' ')
    .toLowerCase()

export const dmarcRowsShown = (
  rows: DmarcRow[],
  query: string,
  filter: SiteToolDmarcFilter,
): DmarcRow[] => {
  const wanted = query.trim().toLowerCase()
  return rows.filter(
    (row) =>
      (filter === SITE_TOOL_DMARC_FILTERS.ALL ||
        row.passes === (filter === SITE_TOOL_DMARC_FILTERS.PASSING)) &&
      (!wanted || searchedText(row).includes(wanted)),
  )
}

export const dmarcReasonsText = ({ record }: DmarcRow): string =>
  record.reasons
    .map((reason) =>
      reason.comment ? `${dmarcReasonText(reason)}: ${reason.comment}` : dmarcReasonText(reason),
    )
    .join(', ')

export const dmarcCheckLabel = (check: DmarcCheck, signature: boolean): string => {
  if (check.state === DMARC_CHECK_STATES.ALIGNED) return dmarcResultText('pass')
  if (check.state === DMARC_CHECK_STATES.OTHER_DOMAIN) {
    return m['site.tools.dmarcReportViewer.results.notAligned']()
  }
  if (check.state === DMARC_CHECK_STATES.FAILED) return dmarcResultText(check.result)
  return signature
    ? m['site.tools.dmarcReportViewer.results.notSigned']()
    : m['site.tools.dmarcReportViewer.results.none']()
}

export const dmarcCheckDetail = (check: DmarcCheck, signature: boolean): string => {
  const { domain, detail } = check
  if (!domain) return ''
  if (signature) {
    return detail
      ? m['site.tools.dmarcReportViewer.sources.selector']({ domain, selector: detail })
      : domain
  }
  return detail === SITE_TOOL_DMARC_GREETING
    ? m['site.tools.dmarcReportViewer.sources.helo']({ domain })
    : domain
}

export const dmarcCsvRows = (rows: DmarcRow[]): Record<string, unknown>[] =>
  rows.map(({ record, ...row }) => ({
    [SITE_TOOL_DMARC_CSV_COLUMNS.ADDRESS]: row.address,
    [SITE_TOOL_DMARC_CSV_COLUMNS.MESSAGES]: row.count,
    [SITE_TOOL_DMARC_CSV_COLUMNS.FROM]: row.from,
    [SITE_TOOL_DMARC_CSV_COLUMNS.DMARC]: row.passes ? 'pass' : 'fail',
    [SITE_TOOL_DMARC_CSV_COLUMNS.DISPOSITION]: row.disposition,
    [SITE_TOOL_DMARC_CSV_COLUMNS.DKIM_ALIGNED]: record.dkimAligned ? 'pass' : 'fail',
    [SITE_TOOL_DMARC_CSV_COLUMNS.DKIM]: record.signatures.map(({ domain, selector, result }) =>
      [domain, selector, result].filter(Boolean).join(' '),
    ),
    [SITE_TOOL_DMARC_CSV_COLUMNS.SPF_ALIGNED]: record.spfAligned ? 'pass' : 'fail',
    [SITE_TOOL_DMARC_CSV_COLUMNS.SPF]: record.senders.map(({ domain, scope, result }) =>
      [domain, scope, result].filter(Boolean).join(' '),
    ),
    [SITE_TOOL_DMARC_CSV_COLUMNS.ENVELOPE_FROM]: record.envelopeFrom,
    [SITE_TOOL_DMARC_CSV_COLUMNS.ENVELOPE_TO]: record.envelopeTo,
    [SITE_TOOL_DMARC_CSV_COLUMNS.REASONS]: record.reasons.map(({ type, comment }) =>
      comment ? `${type}: ${comment}` : type,
    ),
    [SITE_TOOL_DMARC_CSV_COLUMNS.REPORTERS]: row.reporters,
  }))

export const dmarcLookupAddress = (rows: DmarcRow[]): string | null => {
  const named = rows.filter(({ address }) => SITE_TOOL_DMARC_ADDRESS.test(address))
  return (named.find(({ passes }) => !passes) ?? named[0])?.address ?? null
}

export const dmarcFileLine = ({ reports, error, line }: SiteToolDmarcFile): string => {
  const problem = error ? SITE_TOOL_DMARC_ERROR_LINES[error](line ?? 1) : ''
  if (reports.length === 0) return problem
  const messages = dmarcMessages(
    reports.reduce((sum, report) => sum + dmarcReportMessages(report), 0),
  )
  const read =
    reports.length === 1
      ? m['site.tools.dmarcReportViewer.fileOne']({ messages })
      : m['site.tools.dmarcReportViewer.fileMany']({
          count: dmarcNumber(reports.length),
          messages,
        })
  return problem
    ? m['site.tools.dmarcReportViewer.filePartly']({ read, error: problem })
    : read
}
