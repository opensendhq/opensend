import {
  FAKE_AMAZON_ACCOUNT,
  FAKE_AMAZON_BOUNCED,
  FAKE_AMAZON_CODES,
  FAKE_AMAZON_HEALTHY,
  FAKE_AMAZON_ID_PAD,
  FAKE_AMAZON_LIMITS,
  FAKE_AMAZON_PAGE_MAX,
  FAKE_AMAZON_REJECTED,
  FAKE_AMAZON_SENDER,
  FAKE_AMAZON_SENT,
  FAKE_AMAZON_STATUSES,
} from '#api/constants/fake-amazon-ses'
import {
  fakeCallOf,
  fakeForbidden,
  fakeRefused,
  fakeTooFast,
} from '#api/testing/fake-amazon-door'
import { fakeEventTold, fakeLettersHandled, fakeListed } from '#api/testing/fake-amazon-letters'
import { fakePipesHandled, fakePublished } from '#api/testing/fake-amazon-pipes'
import { fakeArrived, fakeRulesHandled } from '#api/testing/fake-amazon-rules'
import type { AwsKey } from '#api/types/interfaces/aws'
import type {
  FakeAmazonCall,
  FakeAmazonPerson,
  FakeAmazonSend,
  FakeAmazonSes,
  FakeAmazonState,
  FakeAmazonWorld,
} from '#api/types/interfaces/fake-amazon-ses'
import type { FakeAmazonHandler } from '#api/types/types/fake-amazon-ses'

const { SUCCESS } = FAKE_AMAZON_STATUSES

export const fakeAmazonSes = (key: AwsKey, now: () => number): FakeAmazonSes => {
  let count = 0
  const next = (stem: string): string => {
    count += 1
    return `${stem}${String(count).padStart(FAKE_AMAZON_ID_PAD, '0')}`
  }

  const state: FakeAmazonState = {
    calls: [],
    limit: FAKE_AMAZON_LIMITS.NONE,
    takenAt: {},
    key,
    lacking: [],
    faults: [],
    down: false,
    ahead: 0,
    account: { ...FAKE_AMAZON_HEALTHY },
    identities: {},
    sets: {},
    tenants: {},
    topics: {},
    queues: {},
    goneQueues: {},
    buckets: {},
    takenBuckets: [],
    ruleSets: {},
    active: '',
    sends: [],
    boxed: [],
    pageMax: FAKE_AMAZON_PAGE_MAX,
    silent: false,
    slow: {},
    bareKeys: false,
    setupUrl: '',
  }

  const world: FakeAmazonWorld = {
    state,
    now,
    next,
    arnOf: (service, resource) =>
      `arn:aws:${service}:${state.key.region}:${FAKE_AMAZON_ACCOUNT}:${resource}`,
    published: (topicArn, message, sourceArn) =>
      fakePublished(state, next, now, topicArn, message, sourceArn),
  }

  const handlers: Record<string, Record<string, FakeAmazonHandler>> = {
    ...fakePipesHandled(world),
    ses: { ...fakeLettersHandled(world), ...fakeRulesHandled(world) },
  }

  const handled = (call: FakeAmazonCall): Response => {
    const forbidden = fakeForbidden(state, call)
    if (forbidden) return fakeRefused(call, forbidden)
    const handler = handlers[call.service]?.[call.operation]
    return handler
      ? handler(call)
      : fakeRefused(call, {
          status: 404,
          code: 'UnknownOperationException',
          message: `No ${call.service} operation for ${call.method} ${call.path}`,
        })
  }

  const answered = (call: FakeAmazonCall): Response => {
    const fault = state.faults.find(({ operation }) => operation === call.operation)
    if (!fault) return handled(call)
    fault.times -= 1
    if (fault.times <= 0) state.faults = state.faults.filter((each) => each !== fault)
    if (fault.kept) handled(call)
    if (fault.lost) throw new DOMException('The operation timed out.', 'TimeoutError')
    return fakeRefused(call, {
      status: fault.status ?? 500,
      code: fault.code ?? FAKE_AMAZON_CODES.BROKEN,
      message: fault.message ?? '',
    })
  }

  const fetcher = (async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    init?.signal?.throwIfAborted()
    if (state.down) throw new TypeError('fetch failed')
    const request = new Request(input, { ...init, signal: null })
    const payload = new Uint8Array(await request.arrayBuffer())
    const at = now() + state.ahead
    const [call, unsigned] = fakeCallOf(state, request, payload, at)
    state.calls.push(call)
    await state.slow[call.operation]
    const refusal = unsigned ?? fakeTooFast(state, call, now())
    const answer = refusal ? fakeRefused(call, refusal) : answered(call)
    answer.headers.set('date', new Date(at).toUTCString())
    return answer
  }) as typeof fetch

  const detailOf = (sent: FakeAmazonSend, kind: string): [string, Record<string, unknown>] => {
    const timestamp = new Date(now()).toISOString()
    const { recipients } = sent
    if (kind === 'Bounce') {
      return [
        'bounce',
        {
          ...FAKE_AMAZON_BOUNCED,
          bouncedRecipients: recipients.map((emailAddress) => ({
            emailAddress,
            action: 'failed',
            status: '5.1.1',
            diagnosticCode: 'smtp; 550 5.1.1 user unknown',
          })),
          timestamp,
          feedbackId: next('feedback-'),
        },
      ]
    }
    if (kind === 'Complaint') {
      return [
        'complaint',
        {
          complainedRecipients: recipients.map((emailAddress) => ({ emailAddress })),
          timestamp,
          feedbackId: next('feedback-'),
          complaintSubType: null,
          complaintFeedbackType: 'abuse',
        },
      ]
    }
    if (kind === 'Delivery') {
      return [
        'delivery',
        { timestamp, processingTimeMillis: 900, recipients, smtpResponse: '250 2.6.0 Accepted' },
      ]
    }
    if (kind === 'DeliveryDelay') {
      return [
        'deliveryDelay',
        {
          delayType: 'MailboxFull',
          delayedRecipients: recipients.map((emailAddress) => ({
            emailAddress,
            status: '4.2.2',
            diagnosticCode: 'smtp; 452 4.2.2 mailbox full',
          })),
          timestamp,
        },
      ]
    }
    if (kind === 'Reject') return FAKE_AMAZON_REJECTED
    if (kind === 'Open' || kind === 'Click') {
      return [
        kind.toLowerCase(),
        {
          ipAddress: '192.0.2.1',
          timestamp,
          userAgent: 'Mozilla/5.0',
          isBotEvent: 'Unlikely',
          ...(kind === 'Click' ? { link: 'https://acme.test/start', linkTags: null } : {}),
        },
      ]
    }
    return FAKE_AMAZON_SENT
  }

  const isListing = ({ bounceType, bounceSubType }: Record<string, unknown>): boolean =>
    bounceType === FAKE_AMAZON_BOUNCED.bounceType && !String(bounceSubType).startsWith('On')

  return {
    state,
    fetcher,
    verify: (domain) => {
      const identity = state.identities[domain]
      if (!identity) return
      identity.verified = true
      identity.dkim = SUCCESS
      if (identity.mailFrom) identity.mailFromStatus = SUCCESS
    },
    arrive: ({ from, to, raw, verdicts }) =>
      fakeArrived(world, from ?? FAKE_AMAZON_SENDER, [to].flat(), raw, verdicts ?? {}),
    tell: (messageId, kind, about) => {
      const sent = state.sends.find((each) => each.messageId === messageId)
      if (!sent) return false
      const [field, held] = detailOf(sent, kind)
      const details = { ...held, ...about }
      const people = (name: string): string[] =>
        ((details as Record<string, FakeAmazonPerson[]>)[name] ?? []).map(
          ({ emailAddress }) => emailAddress,
        )
      if (kind === 'Bounce' && isListing(details)) {
        fakeListed(world, sent, people('bouncedRecipients'), 'BOUNCE')
      }
      if (kind === 'Complaint') {
        fakeListed(world, sent, people('complainedRecipients'), 'COMPLAINT')
      }
      return fakeEventTold(world, { ...sent, to: sent.recipients }, kind, { [field]: details })
    },
    fail: (operation, fault) => {
      state.faults.push({ operation, times: 1, ...fault })
    },
    waiting: () =>
      Object.values(state.queues).reduce((sum, { messages }) => sum + messages.length, 0),
  }
}
