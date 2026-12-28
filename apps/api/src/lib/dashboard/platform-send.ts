import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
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
  DASHBOARD_RAW_KEY,
  DASHBOARD_RAW_LANES,
  DASHBOARD_RAW_MISSING_STATUSES,
} from '#api/constants/dashboard-raw'
import { DASHBOARD_EMAIL_STATUSES } from '#api/constants/dashboard-sets'
import { inLanes } from '#api/lib/dashboard/lanes'
import {
  platformFailureOf,
  platformRefusal,
  platformUnreachable,
} from '#api/lib/dashboard/platform'
import { joinsThread, rawLetterOf } from '#api/lib/dashboard/raw-letter'
import { createLog } from '#api/lib/log'
import type {
  DashboardEmailFile,
  DashboardEmailRow,
  DashboardOutgoing,
  DashboardSchedulingPort,
  DashboardSendTracking,
  DashboardTransportResult,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardPlatform,
  DashboardPlatformSender,
} from '#api/types/interfaces/dashboard-platform'
import type { DashboardSendAhead } from '#api/types/interfaces/dashboard-trips'
import type {
  DashboardPlatformClient,
  DashboardRawSend,
} from '#api/types/types/dashboard-platform'
import type { AttachmentInput, EmailSend } from '@repo/sdk'

const log = createLog(DASHBOARD_LOG_SCOPE)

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

const sharedWireOf = (
  { email, bulk }: DashboardOutgoing,
  tracking: DashboardSendTracking,
): Omit<DashboardRawSend, 'raw'> => ({
  to: email.to,
  ...(email.cc.length > 0 ? { cc: email.cc } : {}),
  ...(email.bcc.length > 0 ? { bcc: email.bcc } : {}),
  ...(email.scheduledAt ? { scheduledAt: new Date(email.scheduledAt).toISOString() } : {}),
  stream:
    email.broadcastId || bulk ? DASHBOARD_PLATFORM_BROADCAST_STREAM : DASHBOARD_PLATFORM_STREAM,
  tracking,
  tags: {
    ...email.tags,
    [DASHBOARD_PLATFORM_TAG_EMAIL]: email.id,
    [DASHBOARD_PLATFORM_TAG_WORKSPACE]: email.workspaceId,
  },
})

const wireOf = (letter: DashboardOutgoing, tracking: DashboardSendTracking): EmailSend => {
  const { email, headers, files } = letter
  const every = { ...email.headers, ...headers }
  return {
    ...sharedWireOf(letter, tracking),
    from: email.from,
    to: email.to,
    ...(email.replyTo ? { replyTo: email.replyTo } : {}),
    subject: email.subject,
    ...(email.html ? { html: email.html } : {}),
    ...(email.text ? { text: email.text } : {}),
    ...(Object.keys(every).length > 0 ? { headers: every } : {}),
    ...(files.length > 0 ? { attachments: files.map(fileWire) } : {}),
  }
}

const keyedForGood = ({ email, once }: DashboardOutgoing): boolean =>
  Boolean(once || email.broadcastId || email.automation)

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

const headersAlone = (headers: Record<string, string>): Record<string, string> =>
  Object.fromEntries(
    Object.entries(headers).filter(
      ([name]) => !DASHBOARD_EMAIL_THREAD_HEADERS.includes(name.toLowerCase()),
    ),
  )

const letterAlone = (letter: DashboardOutgoing): DashboardOutgoing => ({
  ...letter,
  headers: headersAlone(letter.headers),
  email: { ...letter.email, headers: headersAlone(letter.email.headers) },
})

const threadRefused = (letter: DashboardOutgoing, code: string): boolean =>
  code === DASHBOARD_PLATFORM_HEADER_RESERVED && joinsThread(letter)

const rawless = new WeakSet<DashboardPlatform>()

const rawMissing = (error: unknown): boolean =>
  typeof error === 'object' &&
  error !== null &&
  'status' in error &&
  typeof error.status === 'number' &&
  DASHBOARD_RAW_MISSING_STATUSES.includes(error.status)

const rawOf = (letter: DashboardOutgoing): string | null => {
  try {
    return rawLetterOf(letter)
  } catch (cause) {
    log.error('raw_letter_unwritten', {
      workspaceId: letter.email.workspaceId,
      emailId: letter.email.id,
      error: cause instanceof Error ? cause.message : String(cause),
    })
    return null
  }
}

const sentRaw = async (
  { platform, api, apiKey, tracking }: DashboardPlatformSender,
  letter: DashboardOutgoing,
  key: string,
): Promise<DashboardTransportResult | null> => {
  if (rawless.has(platform) || !joinsThread(letter)) return null
  const raw = rawOf(letter)
  if (!raw) return null
  try {
    const sent = await api.emails.sendRaw(
      { ...sharedWireOf(letter, tracking), raw },
      { apiKey, idempotencyKey: `${key}${DASHBOARD_RAW_KEY}` },
    )
    return acceptedResult(sent.id, sent.status)
  } catch (error) {
    if (takenEarlier(letter, error)) return acceptedResult(null, DASHBOARD_EMAIL_STATUSES.QUEUED)
    if (rawMissing(error)) {
      rawless.add(platform)
      return null
    }
    const failure = platformFailureOf(error)
    return platformUnreachable(failure) || failure.code === DASHBOARD_PLATFORM_KEY_REUSED
      ? platformRefusal(error)
      : null
  }
}

const sentPlain = async (
  sender: DashboardPlatformSender,
  letter: DashboardOutgoing,
  key: string,
): Promise<DashboardTransportResult> => {
  const { api, apiKey, tracking } = sender
  try {
    const sent = await api.emails.send(wireOf(letter, tracking), { apiKey, idempotencyKey: key })
    return acceptedResult(sent.id, sent.status)
  } catch (error) {
    if (takenEarlier(letter, error)) return acceptedResult(null, DASHBOARD_EMAIL_STATUSES.QUEUED)
    return threadRefused(letter, platformFailureOf(error).code)
      ? sentPlain(sender, letterAlone(letter), key)
      : platformRefusal(error)
  }
}

const sendKeyOf = (letter: DashboardOutgoing): string =>
  `${DASHBOARD_PLATFORM_SEND_KEY}${platformSendKeyOf(letter)}`

const sentAlone = async (
  sender: DashboardPlatformSender,
  letter: DashboardOutgoing,
  key: string,
): Promise<DashboardTransportResult> =>
  (await sentRaw(sender, letter, key)) ?? sentPlain(sender, letter, key)

const sentTogether = async (
  sender: DashboardPlatformSender,
  batch: DashboardOutgoing[],
  idempotencyKey: string,
): Promise<DashboardTransportResult[]> => {
  const { api, apiKey, tracking } = sender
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
            sender,
            refusedThreads.map(letterAlone),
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
    const failure = platformRefusal(error)
    return batch.map(() => failure)
  }
}

const sentInTurn = async (
  sender: DashboardPlatformSender,
  letters: DashboardOutgoing[],
): Promise<DashboardTransportResult[]> => {
  const results: DashboardTransportResult[] = []
  let later: DashboardTransportResult | null = null
  for (const letter of letters) {
    const result: DashboardTransportResult =
      later ?? (await sentAlone(sender, letter, sendKeyOf(letter)))
    results.push(result)
    if (result.unreachable) later = { ...result, deferred: true }
  }
  return results
}

const sentApart = async (
  sender: DashboardPlatformSender,
  batch: DashboardOutgoing[],
  key: string,
): Promise<DashboardTransportResult[]> => {
  const threaded = batch.filter(joinsThread)
  const rest = batch.filter((letter) => !threaded.includes(letter))
  const [joined, others] = await Promise.all([
    inLanes(threaded, DASHBOARD_RAW_LANES, (letter) =>
      sentAlone(sender, letter, [key, batch.indexOf(letter)].join(DASHBOARD_SEND_KEY_JOIN)),
    ),
    rest.length > 0 ? sentTogether(sender, rest, key) : [],
  ])
  return batch.map(
    (letter) =>
      joined[threaded.indexOf(letter)] ??
      others[rest.indexOf(letter)] ?? { accepted: false, detail: '', providerId: null },
  )
}

export const platformDeliver =
  (platform: DashboardPlatform) =>
  async (
    letter: DashboardOutgoing,
    tracking: DashboardSendTracking,
    link?: DashboardSendAhead['link'],
  ): Promise<DashboardTransportResult> => {
    const apiKey = await platform.keyFor(letter.email.workspaceId, link)
    const api = await platform.client()
    return sentAlone({ platform, api, apiKey, tracking }, letter, sendKeyOf(letter))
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
      return platformRefusal(error)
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
    const sender = { platform, api: await platform.batchClient(), apiKey, tracking }
    if (first.email.broadcastId) return sentInTurn(sender, batch)
    return rawless.has(platform) || !batch.some(joinsThread)
      ? sentTogether(sender, batch, sendKeyOf(first))
      : sentApart(sender, batch, sendKeyOf(first))
  }
