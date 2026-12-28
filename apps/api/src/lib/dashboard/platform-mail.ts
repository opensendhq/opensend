import { DASHBOARD_AUTH_ON, DASHBOARD_DOMAIN_NAME_FIELD } from '#api/constants/dashboard'
import { DASHBOARD_PLATFORM_STREAM } from '#api/constants/dashboard-platform'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_DOMAIN_STATUSES,
} from '#api/constants/dashboard-sets'
import { platformRefusal } from '#api/lib/dashboard/platform'
import { senderDomainName } from '#api/lib/dashboard/sender'
import type {
  DashboardEnv,
  DashboardStore,
  DashboardSystemMail,
  DashboardTransportResult,
} from '#api/types/interfaces/dashboard'
import type { DashboardPlatform } from '#api/types/interfaces/dashboard-platform'
import type { EmailSend } from '@repo/sdk'

const senderKeyOf = async (
  platform: DashboardPlatform,
  env: DashboardEnv,
  store: DashboardStore | undefined,
): Promise<string | undefined> => {
  if (!store || env.SELF_HOSTED !== DASHBOARD_AUTH_ON) return undefined
  const name = senderDomainName(env.MAIL_FROM ?? '')
  if (!name) return undefined
  const held = await store.findMany(
    DASHBOARD_COLLECTIONS.DOMAINS,
    DASHBOARD_DOMAIN_NAME_FIELD,
    name,
  )
  const verified = held.find((domain) => domain.status === DASHBOARD_DOMAIN_STATUSES.VERIFIED)
  return verified ? platform.keyFor(verified.workspaceId) : undefined
}

const replyToOf = (mail: DashboardSystemMail, env: DashboardEnv): Pick<EmailSend, 'replyTo'> => {
  const address = mail.replyTo ?? env.SUPPORT_EMAIL?.trim()
  return address ? { replyTo: address } : {}
}

export const platformMail =
  (platform: DashboardPlatform, env: DashboardEnv, store?: DashboardStore) =>
  async (mail: DashboardSystemMail): Promise<DashboardTransportResult> => {
    const api = await platform.client()
    try {
      const apiKey = await senderKeyOf(platform, env, store)
      const sent = await api.emails.send(
        {
          from: env.MAIL_FROM ?? '',
          to: mail.to,
          ...replyToOf(mail, env),
          subject: mail.subject,
          text: mail.text,
          ...(mail.html ? { html: mail.html } : {}),
          ...(mail.tags ? { tags: mail.tags } : {}),
          ...(mail.tracking ? { tracking: mail.tracking } : {}),
          stream: DASHBOARD_PLATFORM_STREAM,
        },
        apiKey ? { apiKey } : {},
      )
      return { accepted: true, detail: '', providerId: sent.id }
    } catch (error) {
      return platformRefusal(error)
    }
  }
