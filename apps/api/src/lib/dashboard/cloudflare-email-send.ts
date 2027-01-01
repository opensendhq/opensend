import {
  CLOUDFLARE_EMAIL_ATTACHMENT,
  CLOUDFLARE_EMAIL_AUTO_HEADERS,
  CLOUDFLARE_EMAIL_BUSY_STATUS,
  CLOUDFLARE_EMAIL_CODE_JOIN,
  CLOUDFLARE_EMAIL_CODES,
  CLOUDFLARE_EMAIL_FILE_CODES,
  CLOUDFLARE_EMAIL_FILE_TYPE,
  CLOUDFLARE_EMAIL_FILES_MAX_BYTES,
  CLOUDFLARE_EMAIL_INLINE,
  CLOUDFLARE_EMAIL_LANES,
  CLOUDFLARE_EMAIL_LIST_JOIN,
  CLOUDFLARE_EMAIL_LISTED_CODE,
  CLOUDFLARE_EMAIL_LISTED_REASON,
  CLOUDFLARE_EMAIL_LOG_SCOPE,
  CLOUDFLARE_EMAIL_METHODS,
  CLOUDFLARE_EMAIL_NOT_READY_CODE,
  CLOUDFLARE_EMAIL_RETRY_DEFAULT_SECONDS,
  CLOUDFLARE_EMAIL_SEND_CHARS_PER_MS,
  CLOUDFLARE_EMAIL_SEND_REASONS,
  CLOUDFLARE_EMAIL_SEND_TIMEOUT_MS,
  CLOUDFLARE_EMAIL_STANDING_CODES,
  CLOUDFLARE_EMAIL_THROTTLED_CODE,
  cloudflareEmailHeaderRefused,
  cloudflareEmailLeftOut,
} from '#api/constants/cloudflare-email'
import { CLOUDFLARE_EMAIL_PERMISSIONS } from '#api/constants/cloudflare-names'
import { DASHBOARD_DOMAIN_NAME_FIELD } from '#api/constants/dashboard'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_DOMAIN_STATUSES,
  DASHBOARD_EMAIL_STATUSES,
} from '#api/constants/dashboard-sets'
import { SECOND_MS } from '#api/constants/generals'
import { fillPath } from '#api/constants/paths'
import { CLOUDFLARE_API_PATHS } from '#api/constants/vendor-paths'
import {
  cloudflareEmailFailureOf,
  cloudflareEmailReasonOf,
} from '#api/lib/dashboard/cloudflare-email-client'
import { cloudflareEmailHeadersOf } from '#api/lib/dashboard/cloudflare-email-headers'
import {
  cloudflareLocalPartOf,
  cloudflareMessageIdOf,
} from '#api/lib/dashboard/cloudflare-email-ids'
import {
  cloudflareLetterLeft,
  cloudflareLettersLeft,
  cloudflareLetterStayed,
} from '#api/lib/dashboard/cloudflare-email-notes'
import { cloudflarePlaceOf } from '#api/lib/dashboard/cloudflare-email-place'
import { cloudflareRelayFresh } from '#api/lib/dashboard/cloudflare-email-relay'
import { cloudflareSent } from '#api/lib/dashboard/cloudflare-email-shapes'
import { inLanes } from '#api/lib/dashboard/lanes'
import { letterAddressOf, letterFilesRead } from '#api/lib/dashboard/letter-files'
import { senderDomainName } from '#api/lib/dashboard/sender'
import { serviceObject } from '#api/lib/dashboard/service-address'
import { sendTraceOf } from '#api/lib/dashboard/service-sends'
import {
  doubtfulWith,
  letterCanWait,
  listedWith,
  refusedWith,
  takenUnsure,
  unreachedWith,
  waitingWith,
} from '#api/lib/dashboard/transport-result'
import { createLog } from '#api/lib/log'
import type {
  CloudflareEmailHanding,
  CloudflareEmailLeft,
  CloudflareEmailLetter,
  CloudflareEmailMailSender,
  CloudflareEmailSender,
  CloudflareEmailWireAddress,
  CloudflareEmailWireFile,
  DashboardCloudflareEmail,
} from '#api/types/interfaces/cloudflare-email'
import type {
  DashboardEnv,
  DashboardOutgoing,
  DashboardPorts,
  DashboardStore,
  DashboardSystemMail,
  DashboardTransportResult,
} from '#api/types/interfaces/dashboard'
import type { DashboardLetterFile } from '#api/types/interfaces/dashboard-letters'
import type { DashboardFileFetch } from '#api/types/types/dashboard-inbound'
import type { DashboardEmailStatus } from '#api/types/types/dashboard-sets'
import type { z } from 'zod'

const log = createLog(CLOUDFLARE_EMAIL_LOG_SCOPE)

const { SENDING } = CLOUDFLARE_EMAIL_PERMISSIONS

const addressOf = (given: string): CloudflareEmailWireAddress => {
  const { email, name } = letterAddressOf(given)
  return { address: email, ...(name ? { name } : {}) }
}

const fileOf = ({
  filename,
  contentType,
  contentId,
  content,
}: DashboardLetterFile): CloudflareEmailWireFile => ({
  filename,
  type: contentType ?? CLOUDFLARE_EMAIL_FILE_TYPE,
  content,
  disposition: contentId ? CLOUDFLARE_EMAIL_INLINE : CLOUDFLARE_EMAIL_ATTACHMENT,
  ...(contentId ? { content_id: contentId } : {}),
})

const wireOf = (
  { email }: DashboardOutgoing,
  headers: Record<string, string>,
  files: DashboardLetterFile[],
): CloudflareEmailLetter => ({
  from: addressOf(email.from),
  to: email.to.map(addressOf),
  ...(email.cc.length > 0 ? { cc: email.cc.map(addressOf) } : {}),
  ...(email.bcc.length > 0 ? { bcc: email.bcc.map(addressOf) } : {}),
  ...(email.replyTo ? { reply_to: addressOf(email.replyTo) } : {}),
  subject: email.subject,
  ...(email.text ? { text: email.text } : {}),
  ...(email.html ? { html: email.html } : {}),
  ...(Object.keys(headers).length > 0 ? { headers } : {}),
  ...(files.length > 0 ? { attachments: files.map(fileOf) } : {}),
})

const statusOf = (
  sent: z.output<typeof cloudflareSent>,
  { marks }: CloudflareEmailSender,
): DashboardEmailStatus => {
  const { BOUNCED, DELIVERED, QUEUED, SENT } = DASHBOARD_EMAIL_STATUSES
  if (marks.heard) return QUEUED
  if (sent.queued.length > 0) return SENT
  if (sent.delivered.length > 0) return sent.permanent_bounces.length > 0 ? SENT : DELIVERED
  return sent.permanent_bounces.length > 0 ? BOUNCED : SENT
}

const isAllDropped = ({
  delivered,
  queued,
  permanent_bounces,
  suppressed_recipients,
}: z.output<typeof cloudflareSent>): boolean =>
  suppressed_recipients.length > 0 &&
  delivered.length + queued.length + permanent_bounces.length === 0

const leftOutOf = (
  { suppressed_recipients: listed }: z.output<typeof cloudflareSent>,
  { marks }: CloudflareEmailSender,
): string =>
  marks.heard || listed.length === 0
    ? ''
    : cloudflareEmailLeftOut(listed.join(CLOUDFLARE_EMAIL_LIST_JOIN))

const patienceFor = ({ html, text, attachments = [] }: CloudflareEmailLetter): number => {
  const written = (html?.length ?? 0) + (text?.length ?? 0)
  const size = attachments.reduce((sum, file) => sum + file.content.length, written)
  return CLOUDFLARE_EMAIL_SEND_TIMEOUT_MS + Math.ceil(size / CLOUDFLARE_EMAIL_SEND_CHARS_PER_MS)
}

const isStanding = (code: string): boolean => {
  const [kind = ''] = code.split(CLOUDFLARE_EMAIL_CODE_JOIN)
  return CLOUDFLARE_EMAIL_STANDING_CODES.includes(kind)
}

const answerFor = async (
  link: DashboardCloudflareEmail,
  sender: CloudflareEmailSender,
  { workspaceId, letterId, trace, domain, waits }: CloudflareEmailHanding,
  body: CloudflareEmailLetter,
  now: number,
): Promise<DashboardTransportResult> => {
  const { accountId } = sender.place
  try {
    const { result } = await link.ask({
      method: CLOUDFLARE_EMAIL_METHODS.POST,
      path: fillPath(CLOUDFLARE_API_PATHS.EMAIL_SEND, { accountId }),
      body,
      alone: true,
      mail: true,
      needs: SENDING,
      reasons: CLOUDFLARE_EMAIL_SEND_REASONS,
      timeoutMs: patienceFor(body),
    })
    const sent = cloudflareSent.parse(serviceObject(result))
    if (isAllDropped(sent)) return listedWith(CLOUDFLARE_EMAIL_LISTED_REASON)
    const messageId = cloudflareMessageIdOf(sent.message_id)
    if (messageId) {
      const answered = { workspaceId, letterId, trace, at: now, told: null }
      link.answers.set(cloudflareLocalPartOf(messageId), answered)
    }
    return {
      accepted: true,
      detail: leftOutOf(sent, sender),
      providerId: messageId,
      status: statusOf(sent, sender),
    }
  } catch (error) {
    const failure = cloudflareEmailFailureOf(error)
    const { code, status, message, retryAfter, unreachable, unknown } = failure
    if (isStanding(code)) link.looks.doubted.add(domain)
    if (code === CLOUDFLARE_EMAIL_LISTED_CODE) return listedWith(message)
    if (unknown) {
      log.warn('cloudflare_email_send_unanswered', { letterId, refusal: code })
      return doubtfulWith(message)
    }
    if (code === CLOUDFLARE_EMAIL_THROTTLED_CODE || status === CLOUDFLARE_EMAIL_BUSY_STATUS) {
      const seconds = retryAfter ?? CLOUDFLARE_EMAIL_RETRY_DEFAULT_SECONDS
      const { THROTTLED, REQUESTS } = CLOUDFLARE_EMAIL_CODES
      const reason = cloudflareEmailReasonOf(
        code === CLOUDFLARE_EMAIL_THROTTLED_CODE ? THROTTLED : REQUESTS,
      )
      link.pause(accountId, { until: now + seconds * SECOND_MS, reason })
      return waitingWith(reason)
    }
    if (code === CLOUDFLARE_EMAIL_NOT_READY_CODE || (waits && isStanding(code))) {
      return waitingWith(message)
    }
    return unreachable ? unreachedWith(message) : refusedWith(message)
  }
}

const leavingOf = (
  { marks: { heard } }: CloudflareEmailSender,
  { workspaceId, letterId, waits }: CloudflareEmailHanding,
): CloudflareEmailLeft | null =>
  heard && waits && letterId !== null ? { workspaceId, letterId } : null

const handed = async (
  link: DashboardCloudflareEmail,
  sender: CloudflareEmailSender,
  handing: CloudflareEmailHanding,
  body: CloudflareEmailLetter,
): Promise<DashboardTransportResult> => {
  const paused = link.pausedFor(sender.place.accountId, handing)
  if (paused) return waitingWith(paused)
  const now = link.tools.now()
  const leaving = leavingOf(sender, handing)
  const isFirst = leaving !== null && (await cloudflareLetterLeft(link.store, leaving, now))
  const result = await answerFor(link, sender, handing, body, now)
  const stays = isFirst && !result.accepted && !result.doubtful
  if (leaving && stays) await cloudflareLetterStayed(link.store, leaving)
  return result
}

const doubtResumed = async (
  link: DashboardCloudflareEmail,
  sender: CloudflareEmailSender,
  handing: CloudflareEmailHanding,
): Promise<void> => {
  const leaving = leavingOf(sender, handing)
  if (!leaving || link.sends.holds(leaving.letterId)) return
  const { workspaceId, letterId } = leaving
  const left = await cloudflareLettersLeft(link.store, workspaceId, [letterId])
  const leftAt = left.get(letterId)
  if (leftAt !== undefined) link.sends.resumed(letterId, leftAt, handing.trace)
}

const relayChecked = async (
  link: DashboardCloudflareEmail,
  { place: { accountId }, marks }: CloudflareEmailSender,
): Promise<void> => {
  if (!marks.heard && !marks.receiving) return
  if (!link.relayDue(accountId)) return
  await cloudflareRelayFresh(link, accountId).catch((error: unknown) => {
    log.warn('cloudflare_email_relay_stale', { refusal: cloudflareEmailFailureOf(error).code })
  })
}

const sentOne = async (
  link: DashboardCloudflareEmail,
  download: DashboardFileFetch,
  letter: DashboardOutgoing,
): Promise<DashboardTransportResult> => {
  const { email, bulk } = letter
  const refusal = (code: string): DashboardTransportResult =>
    refusedWith(cloudflareEmailReasonOf(code))
  if (email.scheduledAt !== null) return refusal(CLOUDFLARE_EMAIL_CODES.NOT_HELD)
  const known = link.sends.of(email.id)
  if (known) return known
  if (bulk || email.broadcastId) return refusal(CLOUDFLARE_EMAIL_CODES.NOT_BULK)
  const { headers, refused } = cloudflareEmailHeadersOf(letter)
  if (refused) return refusedWith(cloudflareEmailHeaderRefused(refused))
  const sender = await link.senderOf(email.workspaceId, email.domain)
  if (!sender) return refusal(CLOUDFLARE_EMAIL_CODES.NO_SENDER)
  const waits = letterCanWait(letter)
  const trace = sendTraceOf(email)
  const handing = {
    workspaceId: email.workspaceId,
    letterId: email.id,
    trace,
    domain: email.domain,
    waits,
    asked: !waits,
  }
  const {
    place: { accountId: place },
    marks: { heard },
  } = sender
  await doubtResumed(link, sender, handing)
  const result = await link.sends.once(
    { id: email.id, place, asked: !waits, heard, trace },
    async () => {
      const { files, problem } = await letterFilesRead(
        letter.files,
        download,
        CLOUDFLARE_EMAIL_FILES_MAX_BYTES,
      )
      return problem
        ? refusal(CLOUDFLARE_EMAIL_FILE_CODES[problem])
        : handed(link, sender, handing, wireOf(letter, headers, files))
    },
  )
  if (result.accepted) await relayChecked(link, sender)
  return result
}

export const cloudflareEmailDeliver =
  (
    link: DashboardCloudflareEmail,
    download: DashboardFileFetch,
  ): NonNullable<DashboardPorts['deliver']> =>
  async (letter) => {
    await link.ready(letter.email.workspaceId)
    return sentOne(link, download, letter)
  }

export const cloudflareEmailDeliverMany =
  (
    link: DashboardCloudflareEmail,
    download: DashboardFileFetch,
  ): NonNullable<DashboardPorts['deliverMany']> =>
  async (batch) => {
    const [first] = batch
    if (!first) return []
    await link.ready(first.email.workspaceId)
    return inLanes(batch, CLOUDFLARE_EMAIL_LANES, (letter) => sentOne(link, download, letter))
  }

const senderOfMail = async (
  link: DashboardCloudflareEmail,
  env: DashboardEnv,
  store: DashboardStore,
): Promise<CloudflareEmailMailSender | null> => {
  const name = senderDomainName(env.MAIL_FROM ?? '')
  if (!name) return null
  const held = await store.findMany(DASHBOARD_COLLECTIONS.DOMAINS, DASHBOARD_DOMAIN_NAME_FIELD, name)
  for (const domain of held) {
    const place = cloudflarePlaceOf(domain.platformDomainId)
    if (place && domain.status === DASHBOARD_DOMAIN_STATUSES.VERIFIED) {
      return { workspaceId: domain.workspaceId, sender: { place, marks: link.marksOf(domain) } }
    }
  }
  return null
}

const mailUnsure = async (
  link: DashboardCloudflareEmail,
  { place: { accountId }, marks: { heard } }: CloudflareEmailSender,
  detail: string,
): Promise<DashboardTransportResult> => {
  if (!(await link.sends.reaches(accountId, link.tools.now()))) return unreachedWith(detail)
  return heard
    ? {
        accepted: true,
        detail: '',
        providerId: null,
        status: DASHBOARD_EMAIL_STATUSES.QUEUED,
      }
    : takenUnsure()
}

export const cloudflareEmailMail =
  (link: DashboardCloudflareEmail, env: DashboardEnv, store: DashboardStore) =>
  async (mail: DashboardSystemMail): Promise<DashboardTransportResult> => {
    const held = await senderOfMail(link, env, store)
    if (!held) return refusedWith(cloudflareEmailReasonOf(CLOUDFLARE_EMAIL_CODES.NO_SENDER))
    await link.ready(held.workspaceId)
    const replyTo = mail.replyTo ?? env.SUPPORT_EMAIL?.trim()
    const from = env.MAIL_FROM ?? ''
    const handing = {
      workspaceId: held.workspaceId,
      letterId: null,
      trace: sendTraceOf({ from, to: [mail.to], cc: [], bcc: [], subject: mail.subject }),
      domain: senderDomainName(from),
      waits: false,
      asked: false,
    }
    const result = await handed(link, held.sender, handing, {
      from: addressOf(from),
      to: [addressOf(mail.to)],
      ...(replyTo ? { reply_to: addressOf(replyTo) } : {}),
      subject: mail.subject,
      text: mail.text,
      ...(mail.html ? { html: mail.html } : {}),
      headers: CLOUDFLARE_EMAIL_AUTO_HEADERS,
    })
    return result.doubtful ? mailUnsure(link, held.sender, result.detail) : result
  }
