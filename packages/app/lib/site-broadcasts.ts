import { docsMethodNamed } from '@/constants/docs-examples'
import {
  SITE_BROADCASTS_FALLBACKS,
  SITE_BROADCASTS_REPORT_METHOD,
} from '@/constants/site-broadcasts'
import { messageFilled, messageVariables } from '@/lib/dashboard-studio'
import type { SiteBroadcastsReaderEntry } from '@/types/interfaces/site-broadcasts'
import type { DashboardApiBroadcast } from '@/types/types/dashboard-api'
import {
  DASHBOARD_BODY_END,
  DASHBOARD_UNSUBSCRIBE_KEY,
  dashboardUnsubscribeFooterHtml,
} from '@repo/api/constants/dashboard-broadcasts'

const valuesOf = (reader: SiteBroadcastsReaderEntry): Record<string, string> => ({
  ...SITE_BROADCASTS_FALLBACKS,
  ...reader.values,
})

export const siteBroadcastsSubject = (subject: string, reader: SiteBroadcastsReaderEntry): string =>
  messageFilled(subject, valuesOf(reader), false)

export const siteBroadcastsCopy = (html: string, reader: SiteBroadcastsReaderEntry): string => {
  if (!html.trim()) return ''
  const link = reader.values[DASHBOARD_UNSUBSCRIBE_KEY] ?? ''
  const footer = messageVariables(html).includes(DASHBOARD_UNSUBSCRIBE_KEY)
    ? ''
    : dashboardUnsubscribeFooterHtml(link)
  const end = html.toLowerCase().lastIndexOf(DASHBOARD_BODY_END)
  const whole = end < 0 ? `${html}${footer}` : `${html.slice(0, end)}${footer}${html.slice(end)}`
  return messageFilled(whole, valuesOf(reader), true)
}

export const siteBroadcastsSent = (): DashboardApiBroadcast | null => {
  const answer = docsMethodNamed(SITE_BROADCASTS_REPORT_METHOD)?.example.response
  if (!answer) return null
  try {
    return JSON.parse(answer) as DashboardApiBroadcast
  } catch {
    return null
  }
}
