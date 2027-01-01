import { DASHBOARD_DOMAIN_NAME_FIELD } from '#api/constants/dashboard'
import {
  DASHBOARD_MAIL_AUTHOR_FIELD,
  DASHBOARD_MAIL_ID_FIELD,
} from '#api/constants/dashboard-mail-results'
import { DASHBOARD_ADDRESS_AT } from '#api/constants/dashboard-platform'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { headersFrom } from '#api/lib/dashboard/mail-headers'
import type { DashboardDomainRow, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardMailField, DashboardMailRead } from '#api/types/interfaces/dashboard-host'
import type { DashboardMailArrival } from '#api/types/interfaces/dashboard-mail-results'
import type { DashboardPlatformRoutedData } from '#api/types/interfaces/dashboard-platform'

export const mailHomeOf = async (
  store: DashboardStore,
  to: string,
  isOurs: (platformDomainId: string | null) => boolean,
): Promise<DashboardDomainRow | null> => {
  const domains = await store.findMany(
    DASHBOARD_COLLECTIONS.DOMAINS,
    DASHBOARD_DOMAIN_NAME_FIELD,
    to.slice(to.lastIndexOf(DASHBOARD_ADDRESS_AT) + 1),
  )
  return domains.find(({ platformDomainId }) => isOurs(platformDomainId)) ?? null
}

export const mailFieldsOf = (fields: readonly DashboardMailField[]): Map<string, string> => {
  const first = new Map<string, string>()
  for (const { name, value } of fields) if (!first.has(name)) first.set(name, value)
  return first
}

export const mailHasOneAuthor = ({ fields, from }: DashboardMailRead): boolean =>
  from.length === 1 &&
  fields.filter(({ name }) => name === DASHBOARD_MAIL_AUTHOR_FIELD).length === 1

export const mailRoutedOf = (
  mail: DashboardMailRead,
  first: Map<string, string>,
  { from, to, size, spam, verdicts }: DashboardMailArrival,
): DashboardPlatformRoutedData => ({
  messageId: first.get(DASHBOARD_MAIL_ID_FIELD) ?? '',
  from: mail.from[0]?.email || from,
  fromName: mail.from[0]?.name ?? null,
  envelopeFrom: from || null,
  subject: mail.subject,
  to,
  recipient: to,
  size,
  spam,
  verdicts,
  headers: headersFrom((name) => first.get(name)),
  content: {
    text: mail.text,
    html: mail.html,
    truncated: false,
    attachments: mail.files.map(({ filename, contentType, contentId, inline, content }) => ({
      filename,
      mimeType: contentType,
      size: content.byteLength,
      contentId,
      inline,
      content,
    })),
  },
})
