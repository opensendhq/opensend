import { DASHBOARD_DOMAIN_NAME_FIELD } from '#api/constants/dashboard'
import { DASHBOARD_PLATFORM_SEND_KEY } from '#api/constants/dashboard-platform'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_DOMAIN_STATUSES,
  DASHBOARD_EMAIL_STATUSES,
} from '#api/constants/dashboard-sets'
import {
  OPEN_EMAIL_AUTO_GENERATED,
  OPEN_EMAIL_BASE64_CHUNK,
  OPEN_EMAIL_CODES,
  OPEN_EMAIL_CONTENT_TYPE_SHAPE,
  OPEN_EMAIL_CONTENT_TYPE_TAIL,
  OPEN_EMAIL_DELIVERY_HEADER,
  OPEN_EMAIL_DELIVERY_ID_MAX,
  OPEN_EMAIL_DELIVERY_ID_SHAPE,
  OPEN_EMAIL_FILE_TIMEOUT_MS,
  OPEN_EMAIL_FILES_MAX_BYTES,
  OPEN_EMAIL_HELD_CODES,
  OPEN_EMAIL_IN_REPLY_TO,
  OPEN_EMAIL_KEY_JOIN,
  OPEN_EMAIL_LOG_SCOPE,
  OPEN_EMAIL_METHODS,
  OPEN_EMAIL_MS_PER_SECOND,
  OPEN_EMAIL_NAMED_ADDRESS,
  OPEN_EMAIL_RECIPIENT_STATUSES,
  OPEN_EMAIL_REFERENCES,
  OPEN_EMAIL_RETRY_DEFAULT_SECONDS,
  OPEN_EMAIL_ROOM_RESERVE_SHARE,
  OPEN_EMAIL_SEND_QUERY,
  OPEN_EMAIL_SENT_STATUSES,
  OPEN_EMAIL_SOFT_WAITS_MS,
  OPEN_EMAIL_SPACES,
  OPEN_EMAIL_TRANSIENT_CODES,
} from '#api/constants/open-email'
import { fillPath } from '#api/constants/paths'
import { OPEN_EMAIL_API_PATHS } from '#api/constants/vendor-paths'
import { openEmailFailureOf, openEmailReasonOf } from '#api/lib/dashboard/open-email-client'
import { openEmailHooksKept } from '#api/lib/dashboard/open-email-domains'
import { platformSendKeyOf } from '#api/lib/dashboard/platform-send'
import { senderDomainName } from '#api/lib/dashboard/sender'
import {
  openEmailAccountUsage,
  openEmailSent,
  openEmailUsage,
} from '#api/lib/dashboard/open-email-shapes'
import type {
  DashboardEmailFile,
  DashboardEnv,
  DashboardOutgoing,
  DashboardPorts,
  DashboardStore,
  DashboardSystemMail,
  DashboardTransportResult,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardOpenEmail,
  OpenEmailAddress,
  OpenEmailAttachment,
  OpenEmailFilesRead,
  OpenEmailLetter,
  OpenEmailMailSender,
} from '#api/types/interfaces/open-email'
import { createLog } from '#api/lib/log'
import type { DashboardFileFetch } from '#api/types/types/dashboard-inbound'
import type { z } from 'zod'

const log = createLog(OPEN_EMAIL_LOG_SCOPE)

const soft = new WeakSet<DashboardTransportResult>()

const refusedWith = (detail: string): DashboardTransportResult => ({
  accepted: false,
  detail,
  providerId: null,
})

const deferredWith = (detail: string): DashboardTransportResult => ({
  accepted: false,
  detail,
  providerId: null,
  unreachable: true,
  deferred: true,
})

const softly = (detail: string): DashboardTransportResult => {
  const result = deferredWith(detail)
  soft.add(result)
  return result
}

export const openEmailAddressOf = (given: string): OpenEmailAddress => {
  const text = given.trim()
  const named = OPEN_EMAIL_NAMED_ADDRESS.exec(text)
  if (!named) return { email: text }
  const name = (named[1] ?? '').trim()
  return { email: named[2] ?? '', ...(name ? { name } : {}) }
}

const plain = (address: string): OpenEmailAddress => ({ email: address })

const encoded = (bytes: Uint8Array): string => {
  let binary = ''
  for (let at = 0; at < bytes.length; at += OPEN_EMAIL_BASE64_CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(at, at + OPEN_EMAIL_BASE64_CHUNK))
  }
  return btoa(binary)
}

const fetched = async (
  download: DashboardFileFetch,
  url: string,
  room: number,
): Promise<Uint8Array | string> => {
  const got = await download(url, OPEN_EMAIL_FILE_TIMEOUT_MS)
  if (!got.ok) return OPEN_EMAIL_CODES.FILE_UNREACHED
  const reader = got.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  try {
    for (let part = await reader.read(); !part.done; part = await reader.read()) {
      size += part.value.byteLength
      if (size > room) {
        await reader.cancel().catch(() => undefined)
        return OPEN_EMAIL_CODES.FILES_TOO_LARGE
      }
      chunks.push(part.value)
    }
  } catch {
    return OPEN_EMAIL_CODES.FILE_UNREACHED
  }
  const whole = new Uint8Array(size)
  let at = 0
  for (const chunk of chunks) {
    whole.set(chunk, at)
    at += chunk.byteLength
  }
  return whole
}

const filesRead = async (
  files: DashboardEmailFile[],
  download: DashboardFileFetch,
): Promise<OpenEmailFilesRead> => {
  const read: OpenEmailAttachment[] = []
  let room = OPEN_EMAIL_FILES_MAX_BYTES
  for (const file of files) {
    const type = (file.contentType ?? '').replace(OPEN_EMAIL_CONTENT_TYPE_TAIL, '').trim()
    const named = {
      filename: file.filename,
      ...(OPEN_EMAIL_CONTENT_TYPE_SHAPE.test(type) ? { contentType: type.toLowerCase() } : {}),
    }
    if (!file.path) {
      read.push({ ...named, content: file.content ?? '' })
      continue
    }
    const bytes = await fetched(download, file.path, room)
    if (typeof bytes === 'string') return { files: [], problem: openEmailReasonOf(bytes) }
    room -= bytes.byteLength
    read.push({ ...named, content: encoded(bytes) })
  }
  return { files: read, problem: null }
}

const wireOf = (
  { email, headers }: DashboardOutgoing,
  files: OpenEmailAttachment[],
): OpenEmailLetter => {
  const custom: Record<string, string> = {}
  let inReplyTo = ''
  let references: string[] = []
  for (const [name, value] of Object.entries({ ...email.headers, ...headers })) {
    const lower = name.toLowerCase()
    if (lower === OPEN_EMAIL_IN_REPLY_TO) inReplyTo = value.trim()
    else if (lower === OPEN_EMAIL_REFERENCES) {
      references = value.trim().split(OPEN_EMAIL_SPACES).filter(Boolean)
    } else custom[name] = value
  }
  return {
    from: openEmailAddressOf(email.from),
    to: email.to.map(plain),
    ...(email.cc.length > 0 ? { cc: email.cc.map(plain) } : {}),
    ...(email.bcc.length > 0 ? { bcc: email.bcc.map(plain) } : {}),
    ...(email.replyTo ? { replyTo: [openEmailAddressOf(email.replyTo)] } : {}),
    subject: email.subject,
    ...(email.text ? { text: email.text } : {}),
    ...(email.html ? { html: email.html } : {}),
    ...(Object.keys(custom).length > 0 ? { headers: custom } : {}),
    ...(inReplyTo ? { inReplyTo } : {}),
    ...(references.length > 0 ? { references } : {}),
    ...(files.length > 0 ? { attachments: files } : {}),
  }
}

const ownKeyOf = (letter: DashboardOutgoing): string => {
  const { email, dedupe } = letter
  if (!dedupe && email.broadcastId) return [email.broadcastId, ...email.to].join(OPEN_EMAIL_KEY_JOIN)
  return platformSendKeyOf(letter)
}

const deliveryIdOf = async (link: DashboardOpenEmail, letter: DashboardOutgoing): Promise<string> => {
  const own = `${DASHBOARD_PLATFORM_SEND_KEY}${ownKeyOf(letter)}`
  const fits = own.length <= OPEN_EMAIL_DELIVERY_ID_MAX && OPEN_EMAIL_DELIVERY_ID_SHAPE.test(own)
  return fits ? own : `${DASHBOARD_PLATFORM_SEND_KEY}${await link.tools.hash(own)}`
}

const resultOf = (
  sent: z.output<typeof openEmailSent>,
  deliveryId: string,
): DashboardTransportResult => {
  const failed = sent.recipients.filter(
    (recipient) => recipient.status === OPEN_EMAIL_RECIPIENT_STATUSES.FAILED,
  )
  if (sent.recipients.length > 0 && failed.length === sent.recipients.length) {
    const detail = failed
      .map((recipient) => `${recipient.address}: ${openEmailReasonOf(recipient.error ?? '')}`)
      .join(' ')
    const codes = failed.map((recipient) => recipient.error ?? '')
    if (codes.every((code) => OPEN_EMAIL_HELD_CODES.includes(code))) return deferredWith(detail)
    const passing = codes.every(
      (code) => OPEN_EMAIL_HELD_CODES.includes(code) || OPEN_EMAIL_TRANSIENT_CODES.includes(code),
    )
    return passing ? softly(detail) : refusedWith(detail)
  }
  const reached = sent.recipients.filter(
    (recipient) => recipient.status !== OPEN_EMAIL_RECIPIENT_STATUSES.FAILED,
  )
  const arrived =
    reached.length > 0 &&
    reached.every(
      (recipient) =>
        OPEN_EMAIL_SENT_STATUSES[recipient.status] === DASHBOARD_EMAIL_STATUSES.DELIVERED,
    )
  return {
    accepted: true,
    detail: '',
    providerId: sent.deliveryId || deliveryId,
    status: arrived ? DASHBOARD_EMAIL_STATUSES.DELIVERED : DASHBOARD_EMAIL_STATUSES.QUEUED,
  }
}

const handed = async (
  link: DashboardOpenEmail,
  mailboxId: string,
  body: OpenEmailLetter,
  deliveryId: string | null,
): Promise<DashboardTransportResult> => {
  const now = link.tools.now()
  if (link.heldUntil(mailboxId) > now) {
    return deferredWith(openEmailReasonOf(OPEN_EMAIL_CODES.RATE_LIMITED))
  }
  try {
    const answer = await link.ask({
      method: OPEN_EMAIL_METHODS.POST,
      path: fillPath(OPEN_EMAIL_API_PATHS.MAILBOX_SEND, { mailboxId }),
      query: OPEN_EMAIL_SEND_QUERY,
      ...(deliveryId ? { headers: { [OPEN_EMAIL_DELIVERY_HEADER]: deliveryId } } : {}),
      body,
    })
    const sent = openEmailSent.parse(answer.body)
    const result = resultOf(sent, deliveryId ?? '')
    if (result.accepted && result.providerId) {
      link.legsNoted(
        result.providerId,
        sent.recipients.flatMap((recipient) =>
          recipient.status === OPEN_EMAIL_RECIPIENT_STATUSES.FAILED ? [recipient.address] : [],
        ),
      )
    }
    return result
  } catch (error) {
    const failure = openEmailFailureOf(error)
    if (OPEN_EMAIL_HELD_CODES.includes(failure.code)) {
      const seconds = failure.retryAfter ?? OPEN_EMAIL_RETRY_DEFAULT_SECONDS
      link.hold(mailboxId, now + seconds * OPEN_EMAIL_MS_PER_SECOND)
    }
    return failure.unreachable ? deferredWith(failure.message) : refusedWith(failure.message)
  }
}

const sentOne = async (
  link: DashboardOpenEmail,
  download: DashboardFileFetch,
  letter: DashboardOutgoing,
): Promise<DashboardTransportResult> => {
  const { email } = letter
  if (email.scheduledAt !== null) return refusedWith(openEmailReasonOf(OPEN_EMAIL_CODES.NOT_HELD))
  if (letter.files.some((file) => file.contentId)) {
    return refusedWith(openEmailReasonOf(OPEN_EMAIL_CODES.NO_INLINE))
  }
  const mailboxId = await link.senderOf(email.workspaceId, email.domain)
  if (!mailboxId) return refusedWith(openEmailReasonOf(OPEN_EMAIL_CODES.NO_SENDER))
  const read = await filesRead(letter.files, download)
  if (read.problem) return refusedWith(read.problem)
  const body = wireOf(letter, read.files)
  const deliveryId = await deliveryIdOf(link, letter)
  let result = await handed(link, mailboxId, body, deliveryId)
  for (const wait of OPEN_EMAIL_SOFT_WAITS_MS) {
    if (!soft.has(result)) break
    await link.tools.wait(wait)
    result = await handed(link, mailboxId, body, deliveryId)
  }
  if (result.accepted && link.hooksDue(mailboxId)) {
    await openEmailHooksKept(link, email.workspaceId, mailboxId).catch((error: unknown) => {
      log.warn('open_email_hooks_not_kept', {
        workspaceId: email.workspaceId,
        refusal: openEmailFailureOf(error).code,
      })
    })
  }
  return result
}

export const openEmailDeliver =
  (link: DashboardOpenEmail, download: DashboardFileFetch): NonNullable<DashboardPorts['deliver']> =>
  async (letter) => {
    await link.accountId(letter.email.workspaceId)
    return sentOne(link, download, letter)
  }

export const openEmailDeliverMany =
  (
    link: DashboardOpenEmail,
    download: DashboardFileFetch,
  ): NonNullable<DashboardPorts['deliverMany']> =>
  async (batch) => {
    const [first] = batch
    if (!first) return []
    await link.accountId(first.email.workspaceId)
    const results: DashboardTransportResult[] = []
    let waiting: DashboardTransportResult | null = null
    for (const letter of batch) {
      const tried: DashboardTransportResult = waiting ?? (await sentOne(link, download, letter))
      const result = soft.has(tried) ? refusedWith(tried.detail) : tried
      results.push(result)
      if (result.deferred) waiting = result
    }
    return results
  }

const senderOfMail = async (
  env: DashboardEnv,
  store: DashboardStore,
): Promise<OpenEmailMailSender | null> => {
  const name = senderDomainName(env.MAIL_FROM ?? '')
  if (!name) return null
  const held = await store.findMany(DASHBOARD_COLLECTIONS.DOMAINS, DASHBOARD_DOMAIN_NAME_FIELD, name)
  const verified = held.find(
    (domain) => domain.status === DASHBOARD_DOMAIN_STATUSES.VERIFIED && domain.platformRouteId,
  )
  return verified?.platformRouteId
    ? { workspaceId: verified.workspaceId, mailboxId: verified.platformRouteId }
    : null
}

export const openEmailMail =
  (link: DashboardOpenEmail, env: DashboardEnv, store: DashboardStore) =>
  async (mail: DashboardSystemMail): Promise<DashboardTransportResult> => {
    const sender = await senderOfMail(env, store)
    if (!sender) return refusedWith(openEmailReasonOf(OPEN_EMAIL_CODES.NO_SENDER))
    await link.accountId(sender.workspaceId)
    const replyTo = mail.replyTo ?? env.SUPPORT_EMAIL?.trim()
    return handed(
      link,
      sender.mailboxId,
      {
        from: openEmailAddressOf(env.MAIL_FROM ?? ''),
        to: [plain(mail.to)],
        ...(replyTo ? { replyTo: [openEmailAddressOf(replyTo)] } : {}),
        subject: mail.subject,
        text: mail.text,
        ...(mail.html ? { html: mail.html } : {}),
        autoSubmitted: OPEN_EMAIL_AUTO_GENERATED,
      },
      null,
    )
  }

const leftOf = (limit: number | null, used: number): number =>
  limit === null || limit <= 0 ? Number.POSITIVE_INFINITY : limit - used

const roomOf = (usage: z.output<typeof openEmailUsage>): number =>
  Math.min(
    leftOf(usage.msgsPerHour, usage.messagesHour),
    leftOf(usage.msgsPerDay, usage.messages),
    leftOf(usage.rcptsPerHour, usage.recipientsHour),
    leftOf(usage.rcptsPerDay, usage.recipients),
  )

const reserveOf = (usages: z.output<typeof openEmailUsage>[]): number => {
  const hourly = usages.flatMap((usage) =>
    usage.msgsPerHour !== null && usage.msgsPerHour > 0 ? [usage.msgsPerHour] : [],
  )
  return hourly.length > 0 ? Math.ceil(Math.min(...hourly) * OPEN_EMAIL_ROOM_RESERVE_SHARE) : 0
}

export const openEmailRoom =
  (link: DashboardOpenEmail): NonNullable<DashboardPorts['room']> =>
  async (workspaceId, domain) => {
    const mailboxId = await link.senderOf(workspaceId, domain)
    if (!mailboxId) return Number.POSITIVE_INFINITY
    if (link.heldUntil(mailboxId) > link.tools.now()) return 0
    try {
      const accountId = await link.accountId(workspaceId)
      const [mailbox, account] = await Promise.all([
        link.ask({
          method: OPEN_EMAIL_METHODS.GET,
          path: fillPath(OPEN_EMAIL_API_PATHS.MAILBOX_SEND_USAGE, { mailboxId }),
        }),
        link.ask({
          method: OPEN_EMAIL_METHODS.GET,
          path: fillPath(OPEN_EMAIL_API_PATHS.ACCOUNT_SEND_USAGE, { accountId }),
        }),
      ])
      const usages = [
        openEmailUsage.parse(mailbox.body),
        openEmailAccountUsage.parse(account.body).send,
      ]
      const room = Math.min(...usages.map(roomOf)) - reserveOf(usages)
      return Math.max(0, Math.floor(room))
    } catch (error) {
      return openEmailFailureOf(error).unreachable ? 0 : Number.POSITIVE_INFINITY
    }
  }
