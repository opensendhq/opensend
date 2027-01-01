import {
  SITE_TOOL_DMARC_DAY_FORMAT,
  SITE_TOOL_DMARC_LEAST_SHARE,
  SITE_TOOL_DMARC_LIST_MOST,
  SITE_TOOL_DMARC_POLICY_LABELS,
  SITE_TOOL_DMARC_REASONS,
  SITE_TOOL_DMARC_RESULTS,
  SITE_TOOL_DMARC_SHARE_STEPS,
} from '@/constants/site-tool-dmarc-report-viewer'
import type { DmarcReason } from '@/types/interfaces/dmarc-report'
import { m } from '@repo/messages/paraglide/messages'
import { getLocale } from '@repo/messages/paraglide/runtime'

export const dmarcNumber = (count: number): string => count.toLocaleString(getLocale())

export const dmarcMessages = (count: number): string =>
  count === 1
    ? m['site.tools.dmarcReportViewer.messagesOne']()
    : m['site.tools.dmarcReportViewer.messagesMany']({ count: dmarcNumber(count) })

export const dmarcDays = (count: number): string =>
  count === 1
    ? m['site.tools.dmarcReportViewer.daysOne']()
    : m['site.tools.dmarcReportViewer.daysMany']({ count: dmarcNumber(count) })

export const dmarcShare = (part: number, whole: number): string => {
  if (whole === 0 || part === 0) return '0%'
  const steps = Math.floor((part * SITE_TOOL_DMARC_SHARE_STEPS) / whole)
  if (steps === 0) {
    return m['site.tools.dmarcReportViewer.values.under']({ share: SITE_TOOL_DMARC_LEAST_SHARE })
  }
  return `${(steps * 100) / SITE_TOOL_DMARC_SHARE_STEPS}%`
}

export const dmarcList = (items: string[]): string => {
  const named = [...new Set(items)].filter(Boolean)
  const shown = named.slice(0, SITE_TOOL_DMARC_LIST_MOST)
  if (named.length > shown.length) {
    return m['site.tools.dmarcReportViewer.listMore']({
      list: shown.join(', '),
      count: dmarcNumber(named.length - shown.length),
    })
  }
  const last = shown.pop() ?? ''
  return shown.length > 0
    ? m['site.tools.dmarcReportViewer.listAnd']({ list: shown.join(', '), last })
    : last
}

const dayText = (seconds: number): string =>
  new Date(seconds * 1000).toLocaleDateString(getLocale(), SITE_TOOL_DMARC_DAY_FORMAT)

export const dmarcDayRange = (begin: number | null, end: number | null): string => {
  if (begin === null) return m['site.tools.dmarcReportViewer.values.unknown']()
  const from = dayText(begin)
  const to = dayText(Math.max(begin, (end ?? begin) - 1))
  return from === to ? from : m['site.tools.dmarcReportViewer.values.range']({ from, to })
}

export const dmarcPolicyText = (policy: string): string =>
  SITE_TOOL_DMARC_POLICY_LABELS.get(policy)?.() ||
  policy ||
  m['site.tools.dmarcReportViewer.values.unknown']()

export const dmarcReasonText = ({ type }: DmarcReason): string =>
  SITE_TOOL_DMARC_REASONS.get(type)?.() ?? type

export const dmarcResultText = (result: string): string =>
  SITE_TOOL_DMARC_RESULTS.get(result)?.() ?? result
