import {
  DASHBOARD_AUTH_ON,
  DASHBOARD_DOMAIN_NAME_FIELD,
} from '#api/constants/dashboard'
import {
  DASHBOARD_PLATFORM_ALONE_KEY,
  DASHBOARD_PLATFORM_BROADCAST_STREAM,
  DASHBOARD_PLATFORM_HEADER_RESERVED,
  DASHBOARD_PLATFORM_KEY_REUSED,
  DASHBOARD_PLATFORM_SEND_KEY,
  DASHBOARD_PLATFORM_SENT_STATUSES,
  DASHBOARD_PLATFORM_STREAM,
  DASHBOARD_PLATFORM_TAG_EMAIL,
  DASHBOARD_PLATFORM_TAG_WORKSPACE,
} from '#api/constants/dashboard-platform'
import {
  DASHBOARD_EMAIL_THREAD_HEADERS,
  DASHBOARD_IDEMPOTENCY_TTL_MS,
  DASHBOARD_SEND_KEY_JOIN,
} from '#api/constants/dashboard-emails'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_DOMAIN_STATUSES,
  DASHBOARD_EMAIL_STATUSES,
} from '#api/constants/dashboard-sets'
import { platformFailureOf, platformUnreachable } from '#api/lib/dashboard/platform'
import { senderDomainName } from '#api/lib/dashboard/sender'
import type {
  DashboardEmailFile,
  DashboardEmailRow,
  DashboardEnv,
  DashboardOutgoing,
  DashboardSchedulingPort,
  DashboardSendTracking,
  DashboardStore,
  DashboardSystemMail,
  DashboardTransportResult,
} from '#api/types/interfaces/dashboard'
import type { DashboardPlatform } from '#api/types/interfaces/dashboard-platform'
import type { DashboardSendAhead } from '#api/types/interfaces/dashboard-trips'
import type { DashboardPlatformClient } from '#api/types/types/dashboard-platform'
import type { AttachmentInput, EmailSend } from '@repo/sdk'

const refusedResult = (error: unknown): DashboardTransportResult => {
  const failure = platformFailureOf(error)
  return {
    accepted: false,
    detail: failure.message,
    providerId: null,
    unreachable: platformUnreachable(failure),
  }
}

const fileWire = (file: DashboardEmailFile): AttachmentInput =>
  file.path
    ? {
        url: file.path,
        filename: file.filename,
        ...(file.contentType ? { contentType: file.contentType } : {}),
        ...(file.contentId ? { contentId: file.contentId } : {}),
      }
    : {
        filename: file.filename,
        content: file.content ?? '',
        ...(file.contentType ? { contentType: file.contentType } : {}),
        ...(file.contentId ? { contentId: file.contentId } : {}),
      }

const wireOf = (
  { email, headers, files, bulk }: DashboardOutgoing,
  tracking: DashboardSendTracking,
): EmailSend => {
  const every = { ...email.headers, ...headers }
  return {
    from: email.from,
    to: email.to,
    ...(email.cc.length > 0 ? { cc: email.cc } : {}),
    ...(email.bcc.length > 0 ? { bcc: email.bcc } : {}),
    ...(email.replyTo ? { replyTo: email.replyTo } : {}),
    subject: email.subject,
    ...(email.html ? { html: email.html } : {}),
    ...(email.text ? { text: email.text } : {}),
    ...(Object.keys(every).length > 0 ? { headers: every } : {}),
    ...(files.length > 0 ? { attachments: files.map(fileWire) } : {}),
    ...(email.scheduledAt ? { scheduledAt: new Date(email.scheduledAt).toISOString() } : {}),
    stream:
      email.broadcastId || bulk ? DASHBOARD_PLATFORM_BROADCAST_STREAM : DASHBOARD_PLATFORM_STREAM,
    tracking,
    tags: {
      ...email.tags,
      [DASHBOARD_PLATFORM_TAG_EMAIL]: email.id,
      [DASHBOARD_PLATFORM_TAG_WORKSPACE]: email.workspaceId,
    },
  }
}

const keyedForGood = ({ email }: DashboardOutgoing): boolean =>
  Boolean(email.broadcastId || email.automation)

export const platformSendKeyOf = (letter: DashboardOutgoing): string => {
  const { email, dedupe } = letter
  if (!dedupe) return email.id
  return keyedForGood(letter)
    ? dedupe
    : [dedupe, Math.floor(email.createdAt / DASHBOARD_IDEMPOTENCY_TTL_MS)].join(
        DASHBOARD_SEND_KEY_JOIN,
      )
}

const acceptedResult = (id: string | null, status: string): DashboardTransportResult => ({
  accepted: true,
  detail: '',
  providerId: id,
  status: DASHBOARD_PLATFORM_SENT_STATUSES[status] ?? DASHBOARD_EMAIL_STATUSES.QUEUED,
})

const takenEarlier = (letter: DashboardOutgoing, error: unknown): boolean =>
  keyedForGood(letter) && platformFailureOf(error).code === DASHBOARD_PLATFORM_KEY_REUSED

const joinsThread = (name: string): boolean =>
  DASHBOARD_EMAIL_THREAD_HEADERS.includes(name.toLowerCase())

const headersAlone = (headers: Record<string, string>): Record<string, string> =>
  Object.fromEntries(Object.entries(headers).filter(([name]) => !joinsThread(name)))

const letterAlone = (letter: DashboardOutgoing): DashboardOutgoing => ({
  ...letter,
  headers: headersAlone(letter.headers),
  email: { ...letter.email, headers: headersAlone(letter.email.headers) },
})

const threadRefused = ({ email, headers }: DashboardOutgoing, code: string): boolean =>
  code === DASHBOARD_PLATFORM_HEADER_RESERVED &&
  Object.keys({ ...email.headers, ...headers }).some(joinsThread)

const sentAlone = async (
  api: DashboardPlatformClient,
  apiKey: string,
  letter: DashboardOutgoing,
  tracking: DashboardSendTracking,
): Promise<DashboardTransportResult> => {
  try {
    const sent = await api.emails.send(wireOf(letter, tracking), {
      apiKey,
      idempotencyKey: `${DASHBOARD_PLATFORM_SEND_KEY}${platformSendKeyOf(letter)}`,
    })
    return acceptedResult(sent.id, sent.status)
  } catch (error) {
    if (takenEarlier(letter, error)) return acceptedResult(null, DASHBOARD_EMAIL_STATUSES.QUEUED)
    return threadRefused(letter, platformFailureOf(error).code)
      ? sentAlone(api, apiKey, letterAlone(letter), tracking)
      : refusedResult(error)
  }
}

const sentTogether = async (
  api: DashboardPlatformClient,
  apiKey: string,
  batch: DashboardOutgoing[],
  tracking: DashboardSendTracking,
  idempotencyKey: string,
): Promise<DashboardTransportResult[]> => {
  try {
    const { items } = await api.emails.sendBatch(
      batch.map((letter) => wireOf(letter, tracking)),
      { apiKey, idempotencyKey },
    )
    const answers = batch.map((_, index) => items.find((item) => item.index === index))
    const refusedThreads = batch.filter((letter, index) => {
      const answer = answers[index]
      return answer?.status === 'error' && threadRefused(letter, answer.error.code)
    })
    const alone =
      refusedThreads.length > 0
        ? await sentTogether(
            api,
            apiKey,
            refusedThreads.map(letterAlone),
            tracking,
            `${idempotencyKey}${DASHBOARD_PLATFORM_ALONE_KEY}`,
          )
        : []
    return batch.map((letter, index) => {
      const answer = answers[index]
      if (answer?.status === 'ok') return acceptedResult(answer.email.id, answer.email.status)
      return (
        alone[refusedThreads.indexOf(letter)] ?? {
          accepted: false,
          detail: answer?.error.message ?? '',
          providerId: null,
        }
      )
    })
  } catch (error) {
    const failure = refusedResult(error)
    return batch.map(() => failure)
  }
}

const sentInTurn = async (
  api: DashboardPlatformClient,
  apiKey: string,
  letters: DashboardOutgoing[],
  tracking: DashboardSendTracking,
): Promise<DashboardTransportResult[]> => {
  const results: DashboardTransportResult[] = []
  let later: DashboardTransportResult | null = null
  for (const letter of letters) {
    const result: DashboardTransportResult =
      later ?? (await sentAlone(api, apiKey, letter, tracking))
    results.push(result)
    if (result.unreachable) later = { ...result, deferred: true }
  }
  return results
}

export const platformDeliver =
  (platform: DashboardPlatform) =>
  async (
    letter: DashboardOutgoing,
    tracking: DashboardSendTracking,
    link?: DashboardSendAhead['link'],
  ): Promise<DashboardTransportResult> => {
    const apiKey = await platform.keyFor(letter.email.workspaceId, link)
    return sentAlone(await platform.client(), apiKey, letter, tracking)
  }

export const platformScheduling = (platform: DashboardPlatform): DashboardSchedulingPort => {
  const asked = async (
    email: DashboardEmailRow,
    ask: (api: DashboardPlatformClient, id: string, apiKey: string | undefined) => Promise<unknown>,
  ): Promise<DashboardTransportResult> => {
    if (!email.providerId) return { accepted: true, detail: '', providerId: null }
    const apiKey = await platform.keyFor(email.workspaceId)
    const api = await platform.client()
    try {
      await ask(api, email.providerId, apiKey)
      return { accepted: true, detail: '', providerId: email.providerId }
    } catch (error) {
      return refusedResult(error)
    }
  }

  return {
    cancel: (email) => asked(email, (api, id, apiKey) => api.emails.cancel(id, { apiKey })),
    move: (email, at) =>
      asked(email, (api, id, apiKey) => api.emails.reschedule(id, new Date(at), { apiKey })),
  }
}

export const platformDeliverMany =
  (platform: DashboardPlatform) =>
  async (
    batch: DashboardOutgoing[],
    tracking: DashboardSendTracking,
    link?: DashboardSendAhead['link'],
  ): Promise<DashboardTransportResult[]> => {
    const [first] = batch
    if (!first) return []
    const apiKey = await platform.keyFor(first.email.workspaceId, link)
    const api = await platform.batchClient()
    if (first.email.broadcastId) return sentInTurn(api, apiKey, batch, tracking)
    return sentTogether(
      api,
      apiKey,
      batch,
      tracking,
      `${DASHBOARD_PLATFORM_SEND_KEY}${platformSendKeyOf(first)}`,
    )
  }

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
      return refusedResult(error)
    }
  }
