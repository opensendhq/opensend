import {
  CLOUDFLARE_EMAIL_AUTHORITY,
  CLOUDFLARE_EMAIL_INBOUND_ID_PREFIX,
  CLOUDFLARE_EMAIL_LOG_SCOPE,
  CLOUDFLARE_EMAIL_MAIL_DATE,
} from '#api/constants/cloudflare-email'
import {
  CLOUDFLARE_RELAY_DIGEST_HEADER,
  CLOUDFLARE_RELAY_FACTS_HEADER,
} from '#api/constants/cloudflare-relay'
import {
  DASHBOARD_MAIL_ID_FIELD,
  DASHBOARD_MAIL_RESULTS_HEADER,
} from '#api/constants/dashboard-mail-results'
import { DASHBOARD_PLATFORM_EVENTS } from '#api/constants/dashboard-platform'
import { DASHBOARD_PLATFORM_OUTCOMES } from '#api/constants/dashboard-sets'
import { cloudflarePlaceOf } from '#api/lib/dashboard/cloudflare-email-place'
import { cloudflareRelayBody, cloudflareRelaySigned } from '#api/lib/dashboard/cloudflare-email-relayed'
import { cloudflareRelayFacts } from '#api/lib/dashboard/cloudflare-email-shapes'
import { dashboardHostOf } from '#api/lib/dashboard/host'
import { mailVerdictsIn } from '#api/lib/dashboard/mail-results'
import {
  mailFieldsOf,
  mailHasOneAuthor,
  mailHomeOf,
  mailRoutedOf,
} from '#api/lib/dashboard/mail-routed'
import { platformEventHandled } from '#api/lib/dashboard/platform-events'
import { createLog } from '#api/lib/log'
import type {
  CloudflareRelayDelivery,
  CloudflareRelayFacts,
} from '#api/types/interfaces/cloudflare-email'
import type { DashboardMailRead } from '#api/types/interfaces/dashboard-host'
import type { DashboardPlatformRoutedData } from '#api/types/interfaces/dashboard-platform'
import type { CloudflareRelayReceiver } from '#api/types/types/cloudflare-email'
import type { DashboardPlatformOutcome } from '#api/types/types/dashboard-sets'
import type { WebhookPayload } from '@repo/sdk'

const log = createLog(CLOUDFLARE_EMAIL_LOG_SCOPE)

const factsOf = ({ headers }: CloudflareRelayDelivery): CloudflareRelayFacts | null => {
  try {
    const told = decodeURIComponent(headers.get(CLOUDFLARE_RELAY_FACTS_HEADER) ?? '')
    const read = cloudflareRelayFacts.safeParse(JSON.parse(told))
    return read.success ? read.data : null
  } catch {
    return null
  }
}

const markOf = (
  to: string,
  { from, subject, text, html, files }: DashboardMailRead,
  first: Map<string, string>,
  digest: string,
): string => {
  const id = first.get(DASHBOARD_MAIL_ID_FIELD) ?? ''
  const date = first.get(CLOUDFLARE_EMAIL_MAIL_DATE) ?? ''
  if (!id && !date) return JSON.stringify([to, digest])
  const carried = files.map(({ filename, contentType, content }) => [
    filename,
    contentType,
    content.byteLength,
  ])
  return JSON.stringify([to, id, date, from[0]?.email ?? '', subject, text, html, carried])
}

export const receiveCloudflareMail: CloudflareRelayReceiver = async (delivery, deps) => {
  const { cloudflare, store, ports } = deps
  const { IGNORED, TOO_LARGE, UNAVAILABLE, UNVERIFIED } = DASHBOARD_PLATFORM_OUTCOMES
  if (!cloudflare || !(await cloudflareRelaySigned(cloudflare, delivery))) {
    return { outcome: UNVERIFIED, again: [] }
  }
  const facts = factsOf(delivery)
  const to = facts?.to.trim().toLowerCase() ?? ''
  const home = to
    ? await mailHomeOf(store, to, (domainId) => cloudflarePlaceOf(domainId) !== null)
    : null
  if (!facts || !home) return { outcome: IGNORED, again: [] }
  const { readsMail } = dashboardHostOf(store)
  if (!readsMail) return { outcome: UNAVAILABLE, again: [] }
  const { workspaceId } = home
  const outcome = await cloudflare.mailTurn(async (): Promise<DashboardPlatformOutcome> => {
    const { bytes, refused } = await cloudflareRelayBody(delivery)
    if (!bytes) return refused
    const mail = await readsMail(bytes)
    if (!mail) {
      log.warn('cloudflare_email_unreadable', { workspaceId, bytes: bytes.byteLength })
      return TOO_LARGE
    }
    const first = mailFieldsOf(mail.fields)
    const digest = delivery.headers.get(CLOUDFLARE_RELAY_DIGEST_HEADER) ?? ''
    const id = await cloudflare.tools.hash(markOf(to, mail, first, digest))
    const payload: WebhookPayload<DashboardPlatformRoutedData> = {
      id: `${CLOUDFLARE_EMAIL_INBOUND_ID_PREFIX}${id}`,
      type: DASHBOARD_PLATFORM_EVENTS.EMAIL_ROUTED,
      createdAt: new Date(ports.now()).toISOString(),
      data: {
        ...mailRoutedOf(mail, first, {
          from: facts.from,
          to,
          size: bytes.byteLength,
          spam: false,
          verdicts: mailHasOneAuthor(mail)
            ? mailVerdictsIn(
                first.get(DASHBOARD_MAIL_RESULTS_HEADER) ?? '',
                CLOUDFLARE_EMAIL_AUTHORITY,
              )
            : null,
        }),
        routedMessageId: id,
      },
    }
    return platformEventHandled(workspaceId, payload, { store, ports, platform: null })
  })
  return { outcome: outcome ?? UNAVAILABLE, again: [] }
}
