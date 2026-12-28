import { DASHBOARD_AUTHORIZATION_HEADER, DASHBOARD_BEARER } from '#api/constants/dashboard'
import {
  DASHBOARD_IMPORT_AFTER_PARAM,
  DASHBOARD_IMPORT_LIMIT_PARAM,
} from '#api/constants/dashboard-imports'
import { DASHBOARD_KEY_ACCESS, DASHBOARD_OBJECTS } from '#api/constants/dashboard-sets'
import {
  DASHBOARD_SOURCE_UNREACHABLE_STATUS,
  RESEND_RESTRICTED_KEY,
} from '#api/constants/dashboard-sources'
import {
  FAKE_RESEND_ACCOUNT,
  FAKE_RESEND_BUSY,
  FAKE_RESEND_BUSY_MESSAGE,
  FAKE_RESEND_BUSY_STATUS,
  FAKE_RESEND_ID,
  FAKE_RESEND_INVALID_KEY,
  FAKE_RESEND_INVALID_MESSAGE,
  FAKE_RESEND_INVALID_STATUS,
  FAKE_RESEND_KEYS,
  FAKE_RESEND_MISSING,
  FAKE_RESEND_MISSING_MESSAGE,
  FAKE_RESEND_MISSING_STATUS,
  FAKE_RESEND_OK,
  FAKE_RESEND_PAGE,
  FAKE_RESEND_PAGE_MAX,
  FAKE_RESEND_RESTRICTED_MESSAGE,
  FAKE_RESEND_RESTRICTED_STATUS,
} from '#api/constants/fake-resend'
import { RESEND_API_PATHS } from '#api/constants/vendor-paths'
import type { ResendContactWire, ResendIdWire } from '#api/types/interfaces/dashboard-imports'
import type {
  FakeResend,
  FakeResendAnswer,
  FakeResendCall,
  FakeResendContact,
  FakeResendRoute,
  FakeResendState,
} from '#api/types/interfaces/fake-resend'
import type { DashboardKeyAccessLevel } from '#api/types/types/dashboard-sets'

const failed = (status: number, name: string, message: string): FakeResendAnswer => ({
  status,
  body: { statusCode: status, name, message },
})

const listed = <Item extends ResendIdWire>(items: Item[], query: URLSearchParams): unknown => {
  const asked = Number(query.get(DASHBOARD_IMPORT_LIMIT_PARAM) ?? FAKE_RESEND_PAGE)
  const limit = Math.min(Math.max(asked, 1), FAKE_RESEND_PAGE_MAX)
  const after = query.get(DASHBOARD_IMPORT_AFTER_PARAM)
  const start = after ? items.findIndex((item) => item.id === after) + 1 : 0
  return {
    object: DASHBOARD_OBJECTS.LIST,
    has_more: start + limit < items.length,
    data: items.slice(start, start + limit),
  }
}

const oneOf = <Item extends ResendIdWire>(items: Item[], id: string): Item | null =>
  items.find((item) => item.id === id) ?? null

const listedContact = ({
  segments: _segments,
  properties: _properties,
  topics: _topics,
  ...contact
}: FakeResendContact): ResendContactWire => contact

const pathPattern = (path: string): RegExp =>
  new RegExp(`^${path.replace(':id', FAKE_RESEND_ID)}$`)

const routes: FakeResendRoute[] = [
  {
    pattern: pathPattern(RESEND_API_PATHS.API_KEYS),
    answer: (account, _id, query) => listed(account.apiKeys, query),
  },
  {
    pattern: pathPattern(RESEND_API_PATHS.DOMAINS),
    answer: (account, _id, query) => listed(account.domains, query),
  },
  {
    pattern: pathPattern(RESEND_API_PATHS.SEGMENTS),
    answer: (account, _id, query) => listed(account.segments, query),
  },
  {
    pattern: pathPattern(RESEND_API_PATHS.SEGMENT_CONTACTS),
    answer: (account, id, query) =>
      listed(
        account.contacts.filter((contact) => contact.segments.includes(id)).map(listedContact),
        query,
      ),
  },
  {
    pattern: pathPattern(RESEND_API_PATHS.CONTACTS),
    answer: (account, _id, query) =>
      listed(account.contacts.map(listedContact), query),
  },
  {
    pattern: pathPattern(RESEND_API_PATHS.CONTACT),
    answer: (account, id) => {
      const contact = oneOf(account.contacts, id)
      return contact
        ? { object: DASHBOARD_OBJECTS.CONTACT, ...listedContact(contact), properties: contact.properties ?? {} }
        : null
    },
  },
  {
    pattern: pathPattern(RESEND_API_PATHS.CONTACT_TOPICS),
    answer: (account, id, query) => {
      const contact = oneOf(account.contacts, id)
      return contact
        ? listed(
            account.topics.map((topic) => ({
              id: topic.id,
              name: topic.name,
              description: topic.description,
              subscription: contact.topics?.[topic.id ?? ''] ?? topic.default_subscription,
            })),
            query,
          )
        : null
    },
  },
  {
    pattern: pathPattern(RESEND_API_PATHS.TEMPLATES),
    answer: (account, _id, query) =>
      listed(
        account.templates.map(({ id, name, alias, status }) => ({ id, name, alias, status })),
        query,
      ),
  },
  {
    pattern: pathPattern(RESEND_API_PATHS.TEMPLATE),
    answer: (account, id) =>
      account.templates.find((template) => template.id === id || template.alias === id) ?? null,
  },
  {
    pattern: pathPattern(RESEND_API_PATHS.BROADCASTS),
    answer: (account, _id, query) =>
      listed(
        account.broadcasts.map(({ id, name, status, segment_id }) => ({
          id,
          name,
          status,
          segment_id,
        })),
        query,
      ),
  },
  {
    pattern: pathPattern(RESEND_API_PATHS.BROADCAST),
    answer: (account, id) => oneOf(account.broadcasts, id),
  },
  {
    pattern: pathPattern(RESEND_API_PATHS.WEBHOOKS),
    answer: (account, _id, query) =>
      listed(
        account.webhooks.map(({ signing_secret: _secret, ...hook }) => hook),
        query,
      ),
  },
  {
    pattern: pathPattern(RESEND_API_PATHS.WEBHOOK),
    answer: (account, id) => oneOf(account.webhooks, id),
  },
  {
    pattern: pathPattern(RESEND_API_PATHS.SUPPRESSIONS),
    answer: (account, _id, query) => listed(account.suppressions, query),
  },
  {
    pattern: pathPattern(RESEND_API_PATHS.TOPICS),
    answer: (account, _id, query) => listed(account.topics, query),
  },
  {
    pattern: pathPattern(RESEND_API_PATHS.CONTACT_PROPERTIES),
    answer: (account, _id, query) => listed(account.contactProperties, query),
  },
  {
    pattern: pathPattern(RESEND_API_PATHS.AUTOMATIONS),
    answer: (account, _id, query) =>
      listed(
        account.automations.map(({ id, name, status, created_at, updated_at }) => ({
          id,
          name,
          status,
          created_at,
          updated_at,
        })),
        query,
      ),
  },
  {
    pattern: pathPattern(RESEND_API_PATHS.AUTOMATION),
    answer: (account, id) => {
      const automation = oneOf(account.automations, id)
      return automation ? { object: DASHBOARD_OBJECTS.AUTOMATION, ...automation } : null
    },
  },
  {
    pattern: pathPattern(RESEND_API_PATHS.EVENTS),
    answer: (account, _id, query) => listed(account.events, query),
  },
  {
    pattern: pathPattern(RESEND_API_PATHS.INBOXES),
    answer: (account, _id, query) =>
      listed(
        account.inboxes.map(({ id, name, email_address, from_name }) => ({
          id,
          name,
          email_address,
          from_name,
        })),
        query,
      ),
  },
  {
    pattern: pathPattern(RESEND_API_PATHS.INBOX),
    answer: (account, id) => {
      const inbox = oneOf(account.inboxes, id)
      if (!inbox) return null
      const { labels: _labels, agent: _agent, ...shown } = inbox
      return { object: DASHBOARD_OBJECTS.INBOX, receiving_address: null, ...shown }
    },
  },
  {
    pattern: pathPattern(RESEND_API_PATHS.INBOX_LABELS),
    answer: (account, id) => {
      const inbox = oneOf(account.inboxes, id)
      return inbox ? { object: DASHBOARD_OBJECTS.LIST, data: inbox.labels } : null
    },
  },
  {
    pattern: pathPattern(RESEND_API_PATHS.INBOX_AGENT),
    answer: (account, id) => oneOf(account.inboxes, id)?.agent ?? null,
  },
]

const found = (state: FakeResendState, url: URL): FakeResendAnswer => {
  for (const route of routes) {
    const match = route.pattern.exec(url.pathname)
    if (!match) continue
    const body = route.answer(state.account, match[1] ?? '', url.searchParams)
    if (body !== null) return { status: FAKE_RESEND_OK, body }
  }
  return failed(FAKE_RESEND_MISSING_STATUS, FAKE_RESEND_MISSING, FAKE_RESEND_MISSING_MESSAGE)
}

export const fakeResend = (
  keys: Record<string, DashboardKeyAccessLevel> = FAKE_RESEND_KEYS,
): FakeResend => {
  const state: FakeResendState = {
    keys: { ...keys },
    down: false,
    busy: 0,
    account: structuredClone(FAKE_RESEND_ACCOUNT),
  }
  const calls: FakeResendCall[] = []
  const answerTo = (url: URL, token: string): FakeResendAnswer => {
    const access = state.keys[token]
    if (!access) {
      return failed(FAKE_RESEND_INVALID_STATUS, FAKE_RESEND_INVALID_KEY, FAKE_RESEND_INVALID_MESSAGE)
    }
    if (access !== DASHBOARD_KEY_ACCESS.FULL) {
      return failed(
        FAKE_RESEND_RESTRICTED_STATUS,
        RESEND_RESTRICTED_KEY,
        FAKE_RESEND_RESTRICTED_MESSAGE,
      )
    }
    if (state.busy > 0) {
      state.busy -= 1
      return failed(FAKE_RESEND_BUSY_STATUS, FAKE_RESEND_BUSY, FAKE_RESEND_BUSY_MESSAGE)
    }
    return found(state, url)
  }
  return {
    state,
    calls,
    read: async (address, headers) => {
      const url = new URL(address)
      const token = (headers[DASHBOARD_AUTHORIZATION_HEADER] ?? '').replace(DASHBOARD_BEARER, '')
      calls.push({ path: `${url.pathname}${url.search}`, token })
      if (state.down) {
        return { status: DASHBOARD_SOURCE_UNREACHABLE_STATUS, body: '', waitSeconds: null }
      }
      const answer = answerTo(url, token)
      return { status: answer.status, body: JSON.stringify(answer.body), waitSeconds: null }
    },
  }
}
