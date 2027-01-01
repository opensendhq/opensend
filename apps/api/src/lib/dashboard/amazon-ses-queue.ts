import {
  AMAZON_SES_DOMAIN_DETAILS,
  AMAZON_SES_IDLE_MS,
  AMAZON_SES_LOG_SCOPE,
  AMAZON_SES_LOOKS_EVERY_MS,
  AMAZON_SES_PAUSED,
  AMAZON_SES_QUEUE_AGAIN_MAX_SECONDS,
  AMAZON_SES_QUEUE_BATCH,
  AMAZON_SES_QUEUE_BUSY_WAIT_SECONDS,
  AMAZON_SES_QUEUE_ENVELOPE,
  AMAZON_SES_QUEUE_HANDLING_LANES,
  AMAZON_SES_QUEUE_LANES_MAX,
  AMAZON_SES_QUEUE_TAKEN,
  AMAZON_SES_QUEUE_TIMEOUT_MS,
  AMAZON_SES_QUEUE_WAIT_SECONDS,
  AMAZON_SES_RECEIVED,
  AMAZON_SES_REFUSED_MS,
  AMAZON_SES_REST_MS,
  AMAZON_SES_TROUBLED_MS,
  AMAZON_SES_UNDELETED_MS,
} from '#api/constants/amazon-ses'
import { DASHBOARD_DOMAIN_STATUSES, DASHBOARD_PLATFORM_OUTCOMES } from '#api/constants/dashboard-sets'
import { amazonSesEventTaken } from '#api/lib/dashboard/amazon-ses-events'
import { amazonSesMailTaken } from '#api/lib/dashboard/amazon-ses-mail'
import { amazonSesPlaceOf } from '#api/lib/dashboard/amazon-ses-place'
import {
  amazonSesArrival,
  amazonSesEvent,
  amazonSesQueued,
} from '#api/lib/dashboard/amazon-ses-shapes'
import { awsFailureOf } from '#api/lib/dashboard/aws-client'
import { awsQueue } from '#api/lib/dashboard/aws-protocols'
import { domainsLooked } from '#api/lib/dashboard/domain-looks'
import { domainReadOf } from '#api/lib/dashboard/domains'
import { inChunks, inLanes } from '#api/lib/dashboard/lanes'
import { isLately, isStillAhead } from '#api/lib/dashboard/lately'
import { serviceObject, serviceText } from '#api/lib/dashboard/service-address'
import { createLog } from '#api/lib/log'
import type {
  AmazonSesQueueMessage,
  AmazonSesQueueOutcome,
  AmazonSesQueueTold,
  DashboardAmazonSes,
} from '#api/types/interfaces/amazon-ses'
import type { DashboardDomainRow } from '#api/types/interfaces/dashboard'
import type { DashboardPlatformDeps } from '#api/types/interfaces/dashboard-platform'
import type { DashboardPlatformOutcome } from '#api/types/types/dashboard-sets'

const log = createLog(AMAZON_SES_LOG_SCOPE)

const { IGNORED, UNAVAILABLE } = DASHBOARD_PLATFORM_OUTCOMES

const jsonOf = (text: string): unknown => {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

const messagesIn = (told: Record<string, unknown>): AmazonSesQueueMessage[] =>
  (Array.isArray(told.Messages) ? told.Messages : []).flatMap((given) => {
    const read = amazonSesQueued.safeParse(given)
    if (!read.success) return []
    const { MessageId, ReceiptHandle, Body, Attributes } = read.data
    return [
      {
        id: MessageId,
        handle: ReceiptHandle,
        body: Body,
        taken: Number(Attributes[AMAZON_SES_QUEUE_TAKEN]) || 1,
      },
    ]
  })

const queueNamed = async ({ ask, stem }: DashboardAmazonSes): Promise<string> => {
  try {
    const { QueueUrl } = await awsQueue(ask, {
      operation: 'GetQueueUrl',
      body: { QueueName: await stem() },
    })
    return serviceText(QueueUrl)
  } catch {
    return ''
  }
}

const queueOf = async (link: DashboardAmazonSes): Promise<string> => {
  const { flow, tools } = link
  const isResting = isStillAhead(flow.setupFrom, tools.now(), AMAZON_SES_REFUSED_MS)
  if (flow.queueUrl && isResting) return flow.queueUrl
  try {
    const { queueUrl } = await link.shared()
    flow.queueUrl = queueUrl
    flow.setupRefused = ''
  } catch (error) {
    const { message, unreachable } = awsFailureOf(error)
    log.warn('amazon_ses_setup_failed', { error: message })
    flow.setupFrom = tools.now() + AMAZON_SES_REFUSED_MS
    if (!unreachable) flow.setupRefused = message
    flow.queueUrl ||= await queueNamed(link)
    if (!flow.queueUrl) throw error
  }
  return flow.queueUrl
}

const received = async (
  { ask, flow }: DashboardAmazonSes,
  queueUrl: string,
  signal: AbortSignal,
): Promise<AmazonSesQueueMessage[]> => {
  const busy = flow.lanes > 1
  const failures: unknown[] = []
  const batches = await Promise.all(
    Array.from({ length: flow.lanes }, () =>
      awsQueue(ask, {
        operation: 'ReceiveMessage',
        body: {
          QueueUrl: queueUrl,
          MaxNumberOfMessages: AMAZON_SES_QUEUE_BATCH,
          MessageSystemAttributeNames: [AMAZON_SES_QUEUE_TAKEN],
          WaitTimeSeconds: busy
            ? AMAZON_SES_QUEUE_BUSY_WAIT_SECONDS
            : AMAZON_SES_QUEUE_WAIT_SECONDS,
        },
        once: true,
        timeoutMs: AMAZON_SES_QUEUE_TIMEOUT_MS,
        signal,
      }).catch((error: unknown) => {
        failures.push(error)
        return {}
      }),
    ),
  )
  if (failures.length === batches.length) throw failures[0]
  const messages = batches.flatMap(messagesIn)
  const room = flow.lanes * AMAZON_SES_QUEUE_BATCH
  if (messages.length * 2 > room) {
    flow.lanes = Math.min(AMAZON_SES_QUEUE_LANES_MAX, flow.lanes * 2)
  } else if (messages.length * 4 < room) {
    flow.lanes = Math.max(1, Math.floor(flow.lanes / 2))
  }
  return messages
}

const toldBy = ({ body }: AmazonSesQueueMessage): unknown => {
  const told = jsonOf(body)
  const { Type, Message } = serviceObject(told)
  return Type === AMAZON_SES_QUEUE_ENVELOPE ? jsonOf(serviceText(Message)) : told
}

const groupsOf = (messages: AmazonSesQueueMessage[]): AmazonSesQueueTold[][] => {
  const groups = new Map<string, AmazonSesQueueTold[]>()
  for (const message of messages) {
    const told = toldBy(message)
    const name = serviceText(serviceObject(serviceObject(told).mail).messageId) || message.id
    groups.set(name, [...(groups.get(name) ?? []), { message, told }])
  }
  return [...groups.values()]
}

const takenIn = (
  deps: DashboardPlatformDeps,
  link: DashboardAmazonSes,
  { message, told }: AmazonSesQueueTold,
  signal: AbortSignal,
): Promise<DashboardPlatformOutcome> => {
  const event = amazonSesEvent.safeParse(told)
  if (event.success) return amazonSesEventTaken(deps, link, event.data, message.taken)
  const arrival = amazonSesArrival.safeParse(told)
  return arrival.success && arrival.data.notificationType === AMAZON_SES_RECEIVED
    ? amazonSesMailTaken(deps, link, arrival.data, signal)
    : Promise.resolve(IGNORED)
}

const groupTaken = async (
  deps: DashboardPlatformDeps,
  link: DashboardAmazonSes,
  group: AmazonSesQueueTold[],
  signal: AbortSignal,
): Promise<AmazonSesQueueOutcome[]> => {
  const outcomes: AmazonSesQueueOutcome[] = []
  for (const queued of group) {
    const { message } = queued
    if (signal.aborted) {
      outcomes.push({ message, outcome: UNAVAILABLE })
      continue
    }
    try {
      outcomes.push({ message, outcome: await takenIn(deps, link, queued, signal) })
    } catch (error) {
      log.warn('amazon_ses_message_failed', {
        messageId: message.id,
        taken: message.taken,
        error: awsFailureOf(error).message,
      })
      outcomes.push({ message, outcome: UNAVAILABLE })
    }
  }
  return outcomes
}

const settled = async (
  { ask }: DashboardAmazonSes,
  queueUrl: string,
  outcomes: AmazonSesQueueOutcome[],
): Promise<void> => {
  const done = outcomes.filter(({ outcome }) => outcome !== UNAVAILABLE)
  const later = outcomes.filter(({ outcome }) => outcome === UNAVAILABLE)
  await Promise.all([
    ...inChunks(done, AMAZON_SES_QUEUE_BATCH).map((part) =>
      awsQueue(ask, {
        operation: 'DeleteMessageBatch',
        needs: 'sqs:DeleteMessage',
        body: {
          QueueUrl: queueUrl,
          Entries: part.map(({ message }, place) => ({
            Id: String(place),
            ReceiptHandle: message.handle,
          })),
        },
      }),
    ),
    ...inChunks(later, AMAZON_SES_QUEUE_BATCH).map((part) =>
      awsQueue(ask, {
        operation: 'ChangeMessageVisibilityBatch',
        needs: 'sqs:ChangeMessageVisibility',
        body: {
          QueueUrl: queueUrl,
          Entries: part.map(({ message }, place) => ({
            Id: String(place),
            ReceiptHandle: message.handle,
            VisibilityTimeout: Math.min(AMAZON_SES_QUEUE_AGAIN_MAX_SECONDS, 2 ** message.taken),
          })),
        },
      }),
    ),
  ])
}

const settledNoted = async (
  link: DashboardAmazonSes,
  queueUrl: string,
  outcomes: AmazonSesQueueOutcome[],
): Promise<void> => {
  const { flow, tools } = link
  if (outcomes.length === 0) {
    const isAwaited = isLately(flow.deleteRefusedAt, tools.now(), AMAZON_SES_UNDELETED_MS)
    if (!isAwaited) flow.deleteRefused = ''
    return
  }
  try {
    await settled(link, queueUrl, outcomes)
    flow.deleteRefused = ''
  } catch (error) {
    const { message, missing, unreachable } = awsFailureOf(error)
    if (!missing && !unreachable) {
      flow.deleteRefused = message
      flow.deleteRefusedAt = tools.now()
    }
    throw error
  }
}

const isWaiting = (row: DashboardDomainRow): boolean => {
  const note = domainReadOf(row)
  return (
    note.includes(AMAZON_SES_PAUSED) ||
    note.includes(AMAZON_SES_DOMAIN_DETAILS.unanswered) ||
    row.records.some(({ status }) => status !== DASHBOARD_DOMAIN_STATUSES.VERIFIED)
  )
}

const looked = (deps: DashboardPlatformDeps, link: DashboardAmazonSes): Promise<void> => {
  const { doubted, flow, looked: at, region, tools } = link
  return domainsLooked(
    deps,
    { at, doubted },
    {
      now: tools.now,
      from: flow.looksFrom,
      isOurs: ({ platformDomainId }) => amazonSesPlaceOf(platformDomainId)?.region === region,
      isWaiting,
    },
  )
}

const looksBegun = (deps: DashboardPlatformDeps, link: DashboardAmazonSes): void => {
  const { flow, tools } = link
  if (flow.looking || isStillAhead(flow.looksAt, tools.now(), AMAZON_SES_LOOKS_EVERY_MS)) return
  flow.looksAt = tools.now() + AMAZON_SES_LOOKS_EVERY_MS
  const looking = looked(deps, link)
    .catch((error: unknown) => {
      log.warn('amazon_ses_looks_failed', {
        error: error instanceof Error ? error.message : String(error),
      })
    })
    .finally(() => {
      flow.looking = null
    })
  flow.looking = looking
  deps.ports.webhooksAfter?.(looking)
}

const troubleNoted = ({ flow, tools }: DashboardAmazonSes, trouble: string): void => {
  if (flow.trouble === trouble) return
  flow.trouble = trouble
  flow.looksFrom = tools.now()
  flow.looksAt = 0
}

export const amazonSesQueueTurn = async (
  deps: DashboardPlatformDeps,
  link: DashboardAmazonSes,
  signal: AbortSignal,
): Promise<number> => {
  if (!(await link.isLinked())) return AMAZON_SES_IDLE_MS
  const { flow } = link
  looksBegun(deps, link)
  try {
    const queueUrl = await queueOf(link)
    const messages = await received(link, queueUrl, signal)
    const outcomes = await inLanes(groupsOf(messages), AMAZON_SES_QUEUE_HANDLING_LANES, (group) =>
      groupTaken(deps, link, group, signal),
    )
    await settledNoted(link, queueUrl, outcomes.flat())
    troubleNoted(link, flow.setupRefused || flow.deleteRefused)
    return messages.length > 0 ? 0 : AMAZON_SES_REST_MS
  } catch (error) {
    if (signal.aborted) return 0
    const { message, missing, unreachable } = awsFailureOf(error)
    log.warn('amazon_ses_queue_failed', { error: message })
    if (missing) {
      flow.queueUrl = ''
      link.setupLost()
    }
    if (missing || unreachable) return AMAZON_SES_TROUBLED_MS
    troubleNoted(link, message)
    return AMAZON_SES_REFUSED_MS
  }
}
