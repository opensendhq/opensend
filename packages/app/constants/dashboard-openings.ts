import {
  DASHBOARD_AUDIENCE_TIME,
  DASHBOARD_BROADCAST_TOPICS_LIMIT,
  DASHBOARD_EMAIL_TIME,
  DASHBOARD_FIRST_ROWS,
  DASHBOARD_IMPORT_LIST_LIMIT,
  DASHBOARD_LIST_LIMIT,
  DASHBOARD_LOG_TIME,
  DASHBOARD_PEOPLE_AUDIENCES_LIMIT,
  DASHBOARD_SUPPRESSION_PAGE,
  DESIGN_SYSTEM_METRICS_DEFAULT_TIME,
} from '@/constants/dashboard-list-windows'
import {
  DASHBOARD_DOMAIN_STATUSES,
  DASHBOARD_TEMPLATE_STATUSES,
} from '@repo/api/constants/dashboard-sets'
import {
  DASHBOARD_INBOX_TABS,
  DASHBOARD_METRICS_TABS,
  DASHBOARD_PEOPLE_TABS,
} from '@/constants/dashboard-tabs'
import { DASHBOARD_THREAD_EMAILS_MAX } from '@repo/api/constants/dashboard-inboxes'
import { DASHBOARD_PROPERTIES_MAX } from '@repo/api/constants/dashboard-people'
import type { DashboardOpening } from '@/types/interfaces/dashboard-openings'
import type { DashboardOpeningAsks } from '@/types/types/dashboard-openings'
import { DASHBOARD_SETTINGS_TAB_IDS, DASHBOARD_SETTINGS_VIEW_IDS } from '@/constants/dashboard'
import { dashboardOpeningView } from '@/constants/dashboard-opening-place'
import { APP_PATHS } from '@repo/api/constants/app-paths'

export const DASHBOARD_OPENING_FRAME: DashboardOpeningAsks = ({ api, read }) => [
  read(api.workspace.get.queryOptions({})),
  read(api.server.get.queryOptions({})),
  read(api.account.get.queryOptions({})),
  read(api.account.inspect.queryOptions({})),
]

export const DASHBOARD_OPENINGS: DashboardOpening[] = [
  {
    path: APP_PATHS.DASHBOARD_EMAILS,
    asks: ({ api, read }) => [
      read(
        api.emails.list.queryOptions({
          range: DASHBOARD_EMAIL_TIME.range,
          ...DASHBOARD_FIRST_ROWS,
        }),
      ),
      read(api.domains.list.queryOptions({ status: DASHBOARD_DOMAIN_STATUSES.VERIFIED, limit: 1 })),
    ],
  },
  {
    path: APP_PATHS.DASHBOARD_EMAIL,
    asks: ({ api, read }, id) => [
      read(api.emails.get.queryOptions({ id })),
      read(api.logs.list.queryOptions({ resourceId: id, limit: 1 })),
    ],
  },
  {
    path: APP_PATHS.DASHBOARD_RECEIVED,
    asks: ({ api, read }) => [
      read(
        api.inbound.list.queryOptions({
          range: DASHBOARD_EMAIL_TIME.range,
          ...DASHBOARD_FIRST_ROWS,
        }),
      ),
      read(api.domains.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT })),
    ],
  },
  {
    path: APP_PATHS.DASHBOARD_RECEIVED_EMAIL,
    asks: ({ api, read }, id) => [read(api.inbound.get.queryOptions({ id }))],
  },
  {
    path: APP_PATHS.DASHBOARD_SUPPRESSED,
    asks: ({ api, readPages }) => [
      readPages(
        api.suppressions.list.infiniteQueryOptions(
          { limit: DASHBOARD_SUPPRESSION_PAGE },
          { getNextPageParam: (last) => last.next ?? undefined },
        ),
      ),
    ],
  },
  {
    path: APP_PATHS.DASHBOARD_INBOXES,
    asks: ({ api, read }) => [read(api.inboxes.list.queryOptions(DASHBOARD_FIRST_ROWS))],
  },
  {
    path: APP_PATHS.DASHBOARD_INBOX,
    asks: ({ api, read }, id) => [
      read(api.inboxes.get.queryOptions({ id })),
      read(api.threads.list.queryOptions({ inbox: id, ...DASHBOARD_FIRST_ROWS })),
      read(api.members.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT })),
    ],
    tabs: {
      [DASHBOARD_INBOX_TABS.DRAFTS]: ({ api, read }, id) => [
        read(api.inboxes.get.queryOptions({ id })),
        read(api.drafts.list.queryOptions({ inbox: id, ...DASHBOARD_FIRST_ROWS })),
      ],
      [DASHBOARD_INBOX_TABS.AGENT]: ({ api, read }, id) => [
        read(api.inboxes.get.queryOptions({ id })),
      ],
      [DASHBOARD_INBOX_TABS.LABELS]: ({ api, read }, id) => [
        read(api.inboxes.get.queryOptions({ id })),
      ],
      [DASHBOARD_INBOX_TABS.SETTINGS]: ({ api, read }, id) => [
        read(api.inboxes.get.queryOptions({ id })),
      ],
    },
  },
  {
    path: APP_PATHS.DASHBOARD_THREAD,
    asks: ({ api, read }, id) => [
      read(api.threads.get.queryOptions({ id })),
      read(
        api.threads.emails.queryOptions({ id, limit: DASHBOARD_THREAD_EMAILS_MAX, offset: 0 }),
      ),
      read(api.members.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT })),
    ],
  },
  {
    path: APP_PATHS.DASHBOARD_DRAFT,
    asks: ({ api, read }, id) => [read(api.drafts.get.queryOptions({ id }))],
  },
  {
    path: APP_PATHS.DASHBOARD_AUDIENCES,
    asks: ({ api, read }) => [
      read(
        api.audiences.list.queryOptions({
          range: DASHBOARD_AUDIENCE_TIME.range,
          ...DASHBOARD_FIRST_ROWS,
        }),
      ),
    ],
    tabs: {
      [DASHBOARD_PEOPLE_TABS.CONTACTS]: ({ api, read }) => [
        read(api.contacts.list.queryOptions(DASHBOARD_FIRST_ROWS)),
        read(api.audiences.list.queryOptions({ limit: DASHBOARD_PEOPLE_AUDIENCES_LIMIT })),
      ],
      [DASHBOARD_PEOPLE_TABS.TOPICS]: ({ api, read }) => [
        read(api.topics.list.queryOptions(DASHBOARD_FIRST_ROWS)),
      ],
      [DASHBOARD_PEOPLE_TABS.PROPERTIES]: ({ api, read }) => [
        read(api.contactProperties.list.queryOptions(DASHBOARD_FIRST_ROWS)),
      ],
    },
  },
  {
    path: APP_PATHS.DASHBOARD_AUDIENCE,
    asks: ({ api, read }, id) => [
      read(api.audiences.get.queryOptions({ id })),
      read(api.contacts.list.queryOptions({ audienceId: id, ...DASHBOARD_FIRST_ROWS })),
    ],
  },
  {
    path: APP_PATHS.DASHBOARD_BROADCASTS,
    asks: ({ api, read }) => [
      read(api.broadcasts.list.queryOptions(DASHBOARD_FIRST_ROWS)),
      read(api.audiences.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT })),
    ],
  },
  {
    path: APP_PATHS.DASHBOARD_BROADCAST,
    asks: ({ api, read }, id) => [
      read(api.broadcasts.get.queryOptions({ id })),
      read(api.audiences.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT })),
      read(api.topics.list.queryOptions({ limit: DASHBOARD_BROADCAST_TOPICS_LIMIT })),
      read(api.contactProperties.list.queryOptions({ limit: DASHBOARD_PROPERTIES_MAX })),
    ],
  },
  {
    path: APP_PATHS.DASHBOARD_TEMPLATES,
    asks: ({ api, read }) => [read(api.templates.list.queryOptions(DASHBOARD_FIRST_ROWS))],
  },
  {
    path: APP_PATHS.DASHBOARD_TEMPLATE,
    asks: ({ api, read }, id) => [read(api.templates.get.queryOptions({ id }))],
  },
  {
    path: APP_PATHS.DASHBOARD_AUTOMATIONS,
    asks: ({ api, read }) => [read(api.automations.list.queryOptions(DASHBOARD_FIRST_ROWS))],
  },
  {
    path: APP_PATHS.DASHBOARD_AUTOMATION,
    asks: ({ api, read }, id) => [
      read(api.automations.get.queryOptions({ id })),
      read(api.audiences.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT })),
      read(
        api.templates.list.queryOptions({
          limit: DASHBOARD_LIST_LIMIT,
          status: DASHBOARD_TEMPLATE_STATUSES.PUBLISHED,
        }),
      ),
      read(api.webhooks.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT })),
      read(api.events.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT })),
      read(api.topics.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT })),
    ],
  },
  {
    path: APP_PATHS.DASHBOARD_EVENTS,
    asks: ({ api, read }) => [
      read(api.events.list.queryOptions(DASHBOARD_FIRST_ROWS)),
      read(api.events.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT })),
    ],
  },
  {
    path: APP_PATHS.DASHBOARD_METRICS,
    asks: ({ api, read }) => [
      read(api.metrics.get.queryOptions({ range: DESIGN_SYSTEM_METRICS_DEFAULT_TIME.range })),
    ],
    tabs: { [DASHBOARD_METRICS_TABS.STATISTICS]: () => [] },
  },
  {
    path: APP_PATHS.DASHBOARD_DOMAINS,
    asks: ({ api, read }) => [read(api.domains.list.queryOptions(DASHBOARD_FIRST_ROWS))],
  },
  { path: APP_PATHS.DASHBOARD_DNS_RETURN, asks: () => [] },
  {
    path: APP_PATHS.DASHBOARD_DOMAIN,
    asks: ({ api, read }, id) => [
      read(api.domains.get.queryOptions({ id })),
      read(api.domains.dns.queryOptions({ id })),
    ],
  },
  {
    path: APP_PATHS.DASHBOARD_API_KEYS,
    asks: ({ api, read }) => [read(api.apiKeys.list.queryOptions(DASHBOARD_FIRST_ROWS))],
  },
  {
    path: APP_PATHS.DASHBOARD_WEBHOOKS,
    asks: ({ api, read }) => [read(api.webhooks.list.queryOptions(DASHBOARD_FIRST_ROWS))],
  },
  {
    path: APP_PATHS.DASHBOARD_LOGS,
    asks: ({ api, read }) => [
      read(
        api.logs.list.queryOptions({ range: DASHBOARD_LOG_TIME.range, ...DASHBOARD_FIRST_ROWS }),
      ),
      read(api.apiKeys.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT })),
    ],
  },
  {
    path: APP_PATHS.DASHBOARD_LOG,
    asks: ({ api, read }, id) => [
      read(api.logs.get.queryOptions({ id })),
      read(api.apiKeys.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT })),
    ],
  },
  {
    path: APP_PATHS.DASHBOARD_SETTINGS,
    asks: () => [],
    tabs: {
      [DASHBOARD_SETTINGS_TAB_IDS.BILLING]: ({ api, read }) => [
        read(api.billing.plans.queryOptions({})),
        read(api.billing.invoices.queryOptions({})),
      ],
      [DASHBOARD_SETTINGS_TAB_IDS.TEAM]: ({ api, read }) => [
        read(api.members.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT })),
      ],
      [DASHBOARD_SETTINGS_TAB_IDS.SECURITY]: ({ api, read }) => [
        read(api.workspace.inspect.queryOptions({})),
      ],
      [DASHBOARD_SETTINGS_TAB_IDS.INTEGRATIONS]: ({ api, read }) => [
        read(api.apiKeys.list.queryOptions({ limit: 1 })),
        read(api.webhooks.list.queryOptions({ limit: 1 })),
        read(api.server.inspect.queryOptions({})),
      ],
      [dashboardOpeningView(
        DASHBOARD_SETTINGS_TAB_IDS.INTEGRATIONS,
        DASHBOARD_SETTINGS_VIEW_IDS.DEVELOPERS,
      )]: () => [],
      [dashboardOpeningView(
        DASHBOARD_SETTINGS_TAB_IDS.INTEGRATIONS,
        DASHBOARD_SETTINGS_VIEW_IDS.CONNECTIONS,
      )]: () => [],
      [DASHBOARD_SETTINGS_TAB_IDS.IMPORT]: ({ api, read }) => [
        read(api.imports.list.queryOptions({ limit: DASHBOARD_IMPORT_LIST_LIMIT })),
      ],
      [DASHBOARD_SETTINGS_TAB_IDS.SERVER]: ({ api, read }) => [
        read(api.server.inspect.queryOptions({})),
      ],
      [dashboardOpeningView(
        DASHBOARD_SETTINGS_TAB_IDS.SERVER,
        DASHBOARD_SETTINGS_VIEW_IDS.LIMITS,
      )]: () => [],
      [dashboardOpeningView(
        DASHBOARD_SETTINGS_TAB_IDS.SERVER,
        DASHBOARD_SETTINGS_VIEW_IDS.SIGN_UPS,
      )]: () => [],
    },
  },
  {
    path: APP_PATHS.DASHBOARD_PROFILE,
    asks: ({ api, read }) => [read(api.members.inspect.queryOptions({}))],
  },
]
