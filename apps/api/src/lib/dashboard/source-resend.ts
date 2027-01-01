import {
  DASHBOARD_AUTHORIZATION_HEADER,
  DASHBOARD_CHALLENGE,
  DASHBOARD_USER_AGENT_HEADER,
} from '#api/constants/dashboard'
import {
  DASHBOARD_IMPORT_AFTER_PARAM,
  DASHBOARD_IMPORT_GAP_MS,
  DASHBOARD_IMPORT_LIMIT_PARAM,
  DASHBOARD_IMPORT_MISSING_STATUS,
  DASHBOARD_IMPORT_MS_PER_S,
  DASHBOARD_IMPORT_PAGE,
  DASHBOARD_IMPORT_READ_RETRIES,
  DASHBOARD_IMPORT_SOURCES,
  DASHBOARD_IMPORT_SUPPRESSION_PAGE,
  DASHBOARD_IMPORT_WAIT_MAX_S,
  DASHBOARD_IMPORT_WAIT_S,
  RESEND_DRAFT,
  RESEND_ENABLED,
  RESEND_SUPPRESSION_REASONS,
} from '#api/constants/dashboard-imports'
import {
  DASHBOARD_IMPORT_RESOURCES,
  DASHBOARD_IMPORT_SOURCE_IDS,
  DASHBOARD_KEY_ACCESS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SUPPRESSION_REASONS,
} from '#api/constants/dashboard-sets'
import {
  DASHBOARD_SOURCE_ACCEPT,
  DASHBOARD_SOURCE_BUSY_STATUS,
  DASHBOARD_SOURCE_FAILED_MIN,
  DASHBOARD_SOURCE_OK_MAX,
  DASHBOARD_SOURCE_OK_MIN,
  DASHBOARD_SOURCE_UNREACHABLE_STATUS,
  DASHBOARD_SOURCE_USER_AGENT,
  RESEND_API_ORIGIN,
  RESEND_RESTRICTED_KEY,
} from '#api/constants/dashboard-sources'
import { fillPath } from '#api/constants/paths'
import { valuesOf } from '#api/constants/sets'
import {
  DASHBOARD_PROPERTY_TYPES,
  DASHBOARD_TOPIC_CHOICES,
  DASHBOARD_TOPIC_VISIBILITIES,
} from '#api/constants/dashboard-people'
import { RESEND_API_PATHS } from '#api/constants/vendor-paths'
import { refused } from '#api/lib/dashboard/errors'
import {
  resendAutomationOf,
  resendBroadcastOf,
  resendEventOf,
  resendInboxSettingsOf,
  resendSourceInboxOf,
  resendTemplateOf,
} from '#api/lib/dashboard/import-map'
import type { DashboardPorts } from '#api/types/interfaces/dashboard'
import type {
  DashboardImportBudget,
  DashboardImportSource,
  DashboardSourceFound,
  DashboardSourcePage,
  ResendApiKeyWire,
  ResendAutomationWire,
  ResendBroadcastWire,
  ResendContactOneWire,
  ResendContactWire,
  ResendDomainWire,
  ResendEventWire,
  ResendIdWire,
  ResendInboxAgentWire,
  ResendInboxLabelWire,
  ResendInboxWire,
  ResendListWire,
  ResendNamedWire,
  ResendPropertyWire,
  ResendSuppressionWire,
  ResendTemplateWire,
  ResendTopicWire,
  ResendWebhookWire,
} from '#api/types/interfaces/dashboard-imports'
import type { DashboardSourceFault } from '#api/types/interfaces/dashboard-sources'
import type { DashboardKeyAccessLevel } from '#api/types/types/dashboard-sets'

export const resendHeaders = (token: string): Record<string, string> => ({
  [DASHBOARD_AUTHORIZATION_HEADER]: `${DASHBOARD_CHALLENGE} ${token}`,
  accept: DASHBOARD_SOURCE_ACCEPT,
  [DASHBOARD_USER_AGENT_HEADER]: DASHBOARD_SOURCE_USER_AGENT,
})

export const sourceFaultOf = (body: string): DashboardSourceFault => {
  try {
    const parsed: unknown = JSON.parse(body)
    return parsed !== null && typeof parsed === 'object' ? (parsed as DashboardSourceFault) : {}
  } catch {
    return {}
  }
}

export const sourceIsDown = (status: number): boolean =>
  status === DASHBOARD_SOURCE_UNREACHABLE_STATUS ||
  status === DASHBOARD_SOURCE_BUSY_STATUS ||
  status >= DASHBOARD_SOURCE_FAILED_MIN

export const sourceAnswered = (status: number): boolean =>
  status >= DASHBOARD_SOURCE_OK_MIN && status <= DASHBOARD_SOURCE_OK_MAX

export const resendKeyAccess = async (
  ports: DashboardPorts,
  token: string,
): Promise<DashboardKeyAccessLevel | null> => {
  const answer = await ports.read(
    `${RESEND_API_ORIGIN}${RESEND_API_PATHS.API_KEYS}`,
    resendHeaders(token),
  )
  if (sourceIsDown(answer.status)) throw refused(DASHBOARD_REFUSALS.SOURCE_UNREACHABLE)
  if (sourceAnswered(answer.status)) return DASHBOARD_KEY_ACCESS.FULL
  return sourceFaultOf(answer.body).name === RESEND_RESTRICTED_KEY
    ? DASHBOARD_KEY_ACCESS.SENDING
    : null
}

const parsedOf = <Wire>(body: string): Wire | null => {
  try {
    return JSON.parse(body) as Wire
  } catch {
    return null
  }
}

export const resendSource = (
  ports: DashboardPorts,
  token: string,
  budget: DashboardImportBudget,
): DashboardImportSource => {
  const read = async <Wire>(path: string, query: Record<string, string> = {}): Promise<Wire | null> => {
    const search = new URLSearchParams(query).toString()
    const url = `${RESEND_API_ORIGIN}${path}${search ? `?${search}` : ''}`
    for (let attempt = 0; ; attempt += 1) {
      if (budget.calls > 0) await ports.sleep(DASHBOARD_IMPORT_GAP_MS)
      budget.calls += 1
      const answer = await ports.read(url, resendHeaders(token))
      if (sourceAnswered(answer.status)) return parsedOf<Wire>(answer.body)
      if (answer.status === DASHBOARD_IMPORT_MISSING_STATUS) return null
      if (!sourceIsDown(answer.status)) {
        throw refused(
          sourceFaultOf(answer.body).name === RESEND_RESTRICTED_KEY
            ? DASHBOARD_REFUSALS.IMPORT_KEY_RESTRICTED
            : DASHBOARD_REFUSALS.KEY_UNKNOWN,
        )
      }
      if (attempt >= DASHBOARD_IMPORT_READ_RETRIES) {
        throw refused(DASHBOARD_REFUSALS.SOURCE_UNREACHABLE)
      }
      const wait = Math.min(answer.waitSeconds ?? DASHBOARD_IMPORT_WAIT_S, DASHBOARD_IMPORT_WAIT_MAX_S)
      await ports.sleep(wait * DASHBOARD_IMPORT_MS_PER_S)
    }
  }

  const page = async <Wire extends ResendIdWire>(
    path: string,
    after: string | null,
    limit: number = DASHBOARD_IMPORT_PAGE,
  ): Promise<DashboardSourcePage<Wire>> => {
    const answer = await read<ResendListWire<Wire>>(path, {
      [DASHBOARD_IMPORT_LIMIT_PARAM]: String(limit),
      ...(after ? { [DASHBOARD_IMPORT_AFTER_PARAM]: after } : {}),
    })
    const items = answer?.data ?? []
    const last = items.at(-1)?.id
    return { items, next: answer?.has_more && last ? last : null }
  }

  const every = async <Wire extends ResendIdWire>(path: string): Promise<Wire[]> => {
    const all: Wire[] = []
    let after: string | null = null
    do {
      const got: DashboardSourcePage<Wire> = await page<Wire>(path, after)
      all.push(...got.items)
      after = got.next
    } while (after)
    return all
  }

  return {
    id: DASHBOARD_IMPORT_SOURCE_IDS.RESEND,
    check: async () => {
      await read<ResendListWire<ResendIdWire>>(RESEND_API_PATHS.API_KEYS, {
        [DASHBOARD_IMPORT_LIMIT_PARAM]: String(1),
      })
    },
    found: async () => {
      const found: DashboardSourceFound[] = []
      for (const resource of valuesOf(DASHBOARD_IMPORT_RESOURCES)) {
        const first = await page<ResendIdWire>(DASHBOARD_IMPORT_SOURCES[resource], null)
        found.push({ resource, count: first.items.length, more: first.next !== null })
      }
      return found
    },
    domains: async () =>
      (await every<ResendDomainWire>(RESEND_API_PATHS.DOMAINS)).flatMap((domain) =>
        domain.id && domain.name
          ? [
              {
                id: domain.id,
                name: domain.name,
                region: domain.region ?? '',
                openTracking: domain.open_tracking ?? null,
                clickTracking: domain.click_tracking ?? null,
              },
            ]
          : [],
      ),
    suppressions: async (after, limit = DASHBOARD_IMPORT_SUPPRESSION_PAGE) => {
      const got = await page<ResendSuppressionWire>(RESEND_API_PATHS.SUPPRESSIONS, after, limit)
      return {
        items: got.items.flatMap((entry) =>
          entry.email
            ? [
                {
                  id: entry.id ?? null,
                  email: entry.email,
                  reason:
                    RESEND_SUPPRESSION_REASONS[entry.origin ?? ''] ??
                    DASHBOARD_SUPPRESSION_REASONS.MANUAL,
                },
              ]
            : [],
        ),
        next: got.next,
      }
    },
    segments: async () =>
      (await every<ResendNamedWire>(RESEND_API_PATHS.SEGMENTS)).flatMap((segment) =>
        segment.id ? [{ id: segment.id, name: (segment.name ?? '').trim() || segment.id }] : [],
      ),
    properties: async () =>
      (await every<ResendPropertyWire>(RESEND_API_PATHS.CONTACT_PROPERTIES)).flatMap((property) => {
        const type = valuesOf(DASHBOARD_PROPERTY_TYPES).find((known) => known === property.type)
        return property.id && property.key && type
          ? [{ id: property.id, key: property.key, type, fallback: property.fallback_value ?? null }]
          : []
      }),
    topics: async () =>
      (await every<ResendTopicWire>(RESEND_API_PATHS.TOPICS)).flatMap((topic) =>
        topic.id
          ? [
              {
                id: topic.id,
                name: (topic.name ?? '').trim() || topic.id,
                description: (topic.description ?? '').trim(),
                defaultSubscription:
                  topic.default_subscription === DASHBOARD_TOPIC_CHOICES.OPT_OUT
                    ? DASHBOARD_TOPIC_CHOICES.OPT_OUT
                    : DASHBOARD_TOPIC_CHOICES.OPT_IN,
                visibility:
                  topic.visibility === DASHBOARD_TOPIC_VISIBILITIES.PRIVATE
                    ? DASHBOARD_TOPIC_VISIBILITIES.PRIVATE
                    : DASHBOARD_TOPIC_VISIBILITIES.PUBLIC,
              },
            ]
          : [],
      ),
    contactValues: async (id) => {
      const contact = await read<ResendContactOneWire>(fillPath(RESEND_API_PATHS.CONTACT, { id }))
      return Object.fromEntries(
        Object.entries(contact?.properties ?? {}).flatMap(([key, held]) => {
          const value = held?.value
          return typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'
            ? [[key, value]]
            : []
        }),
      )
    },
    contactTopics: async (id) =>
      Object.fromEntries(
        (
          await every<ResendTopicWire>(fillPath(RESEND_API_PATHS.CONTACT_TOPICS, { id }))
        ).flatMap((topic) =>
          topic.id
            ? [
                [
                  topic.id,
                  topic.subscription === DASHBOARD_TOPIC_CHOICES.OPT_OUT
                    ? DASHBOARD_TOPIC_CHOICES.OPT_OUT
                    : DASHBOARD_TOPIC_CHOICES.OPT_IN,
                ],
              ]
            : [],
        ),
      ),
    contacts: async (segmentId, after, limit) => {
      const got = await page<ResendContactWire>(
        segmentId
          ? fillPath(RESEND_API_PATHS.SEGMENT_CONTACTS, { id: segmentId })
          : RESEND_API_PATHS.CONTACTS,
        after,
        limit,
      )
      return {
        items: got.items.flatMap((contact) =>
          contact.id && contact.email
            ? [
                {
                  id: contact.id,
                  email: contact.email.trim(),
                  firstName: (contact.first_name ?? '').trim(),
                  lastName: (contact.last_name ?? '').trim(),
                  subscribed: !contact.unsubscribed,
                },
              ]
            : [],
        ),
        next: got.next,
      }
    },
    templates: async (after) => {
      const got = await page<ResendNamedWire>(RESEND_API_PATHS.TEMPLATES, after)
      return {
        items: got.items.flatMap((template) =>
          template.id ? [{ id: template.id, name: template.name ?? template.id }] : [],
        ),
        next: got.next,
      }
    },
    template: async (id) =>
      resendTemplateOf(
        (await read<ResendTemplateWire>(fillPath(RESEND_API_PATHS.TEMPLATE, { id }))) ?? { id },
      ),
    broadcasts: async (after) => {
      const got = await page<ResendBroadcastWire>(RESEND_API_PATHS.BROADCASTS, after)
      return {
        items: got.items.flatMap((broadcast) =>
          broadcast.id
            ? [
                {
                  id: broadcast.id,
                  name: broadcast.name ?? broadcast.id,
                  draft: broadcast.status === RESEND_DRAFT,
                },
              ]
            : [],
        ),
        next: got.next,
      }
    },
    broadcast: async (id) =>
      resendBroadcastOf(
        (await read<ResendBroadcastWire>(fillPath(RESEND_API_PATHS.BROADCAST, { id }))) ?? { id },
      ),
    webhooks: async () => {
      const listed = await every<ResendWebhookWire>(RESEND_API_PATHS.WEBHOOKS)
      const hooks = []
      for (const hook of listed) {
        if (!hook.id) continue
        const full = await read<ResendWebhookWire>(fillPath(RESEND_API_PATHS.WEBHOOK, { id: hook.id }))
        hooks.push({
          id: hook.id,
          url: (full?.endpoint ?? hook.endpoint ?? '').trim(),
          events: full?.events ?? hook.events ?? null,
          enabled: (full?.status ?? hook.status) === RESEND_ENABLED,
          secret: full?.signing_secret ?? null,
        })
      }
      return hooks
    },
    apiKeys: async () =>
      (await every<ResendApiKeyWire>(RESEND_API_PATHS.API_KEYS)).map((key) => ({
        name: (key.name ?? '').trim() || (key.id ?? ''),
        lastUsedAt: key.last_used_at ?? null,
      })),
    events: async (after) => {
      const got = await page<ResendEventWire>(RESEND_API_PATHS.EVENTS, after)
      return {
        items: got.items.flatMap((event) => (event.id ? [resendEventOf(event)] : [])),
        next: got.next,
      }
    },
    automations: async (after) => {
      const got = await page<ResendNamedWire>(RESEND_API_PATHS.AUTOMATIONS, after)
      return {
        items: got.items.flatMap((automation) =>
          automation.id ? [{ id: automation.id, name: automation.name ?? automation.id }] : [],
        ),
        next: got.next,
      }
    },
    automation: async (id) => {
      const wire = await read<ResendAutomationWire>(fillPath(RESEND_API_PATHS.AUTOMATION, { id }))
      return wire ? resendAutomationOf(wire) : null
    },
    inboxes: async (after) => {
      const got = await page<ResendInboxWire>(RESEND_API_PATHS.INBOXES, after)
      return {
        items: got.items
          .map(resendSourceInboxOf)
          .filter((inbox) => inbox.id && inbox.address),
        next: got.next,
      }
    },
    inboxSettings: async (id) => {
      const labels = await read<ResendListWire<ResendInboxLabelWire>>(
        fillPath(RESEND_API_PATHS.INBOX_LABELS, { id }),
      )
      const agent = await read<ResendInboxAgentWire>(fillPath(RESEND_API_PATHS.INBOX_AGENT, { id }))
      const inbox = await read<ResendInboxWire>(fillPath(RESEND_API_PATHS.INBOX, { id }))
      return resendInboxSettingsOf(labels?.data, agent, inbox)
    },
  }
}
