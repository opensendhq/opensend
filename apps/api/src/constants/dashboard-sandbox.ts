import { DASHBOARD_ACCESS_SCOPES, DASHBOARD_KEY_PREFIX } from '#api/constants/dashboard'
import { DASHBOARD_PLATFORM_EVENTS } from '#api/constants/dashboard-platform'
import {
  DASHBOARD_KEY_ACCESS,
  DASHBOARD_SANDBOX_OUTCOMES,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import { PRODUCT_SLUG } from '#api/constants/product-config'
import type { DashboardSandboxStep } from '#api/types/interfaces/dashboard'
import type { DashboardSandboxOutcome, DashboardScope } from '#api/types/types/dashboard-sets'

export const DASHBOARD_TEST_KEY_PREFIX: string = `${DASHBOARD_KEY_PREFIX}test_`

export const DASHBOARD_TEST_KEY_SCOPES: readonly DashboardScope[] = [
  ...DASHBOARD_ACCESS_SCOPES[DASHBOARD_KEY_ACCESS.SENDING],
  DASHBOARD_SCOPES.EMAILS_READ,
]

export const DASHBOARD_SANDBOX_DOMAIN: string = `${PRODUCT_SLUG}.test`

export const DASHBOARD_SANDBOX_FOREIGN_DOMAIN: string = 'resend.dev'

export const DASHBOARD_SANDBOX_FOREIGN_OUTCOMES: readonly DashboardSandboxOutcome[] = [
  DASHBOARD_SANDBOX_OUTCOMES.DELIVERED,
  DASHBOARD_SANDBOX_OUTCOMES.BOUNCED,
  DASHBOARD_SANDBOX_OUTCOMES.COMPLAINED,
  DASHBOARD_SANDBOX_OUTCOMES.SUPPRESSED,
]

export const DASHBOARD_SANDBOX_ORDER: readonly DashboardSandboxOutcome[] = [
  DASHBOARD_SANDBOX_OUTCOMES.DELIVERED,
  DASHBOARD_SANDBOX_OUTCOMES.OPENED,
  DASHBOARD_SANDBOX_OUTCOMES.CLICKED,
  DASHBOARD_SANDBOX_OUTCOMES.DELAYED,
  DASHBOARD_SANDBOX_OUTCOMES.COMPLAINED,
  DASHBOARD_SANDBOX_OUTCOMES.BOUNCED,
  DASHBOARD_SANDBOX_OUTCOMES.SUPPRESSED,
  DASHBOARD_SANDBOX_OUTCOMES.FAILED,
]

export const DASHBOARD_SANDBOX_LABEL: string = '+'

export const DASHBOARD_SANDBOX_AT: string = '@'

export const DASHBOARD_SANDBOX_ADDRESS: RegExp = /<?([^<>\s@]+)@([^<>\s@]+)>?\s*$/

export const DASHBOARD_SANDBOX_SENT_DETAIL: string = 'Test email. Nothing left the service.'

export const DASHBOARD_SANDBOX_STEP_SENT: DashboardSandboxStep = {
  type: DASHBOARD_PLATFORM_EVENTS.EMAIL_SENT,
  detail: DASHBOARD_SANDBOX_SENT_DETAIL,
}

export const DASHBOARD_SANDBOX_STEP_DELIVERED: DashboardSandboxStep = {
  type: DASHBOARD_PLATFORM_EVENTS.EMAIL_DELIVERED,
  detail: '250 2.0.0 Accepted by the test mailbox.',
}

export const DASHBOARD_SANDBOX_STEP_OPENED: DashboardSandboxStep = {
  type: DASHBOARD_PLATFORM_EVENTS.EMAIL_OPENED,
  detail: '',
}

export const DASHBOARD_SANDBOX_STEPS: Record<DashboardSandboxOutcome, DashboardSandboxStep[]> = {
  [DASHBOARD_SANDBOX_OUTCOMES.DELIVERED]: [
    DASHBOARD_SANDBOX_STEP_SENT,
    DASHBOARD_SANDBOX_STEP_DELIVERED,
  ],
  [DASHBOARD_SANDBOX_OUTCOMES.OPENED]: [
    DASHBOARD_SANDBOX_STEP_SENT,
    DASHBOARD_SANDBOX_STEP_DELIVERED,
    DASHBOARD_SANDBOX_STEP_OPENED,
  ],
  [DASHBOARD_SANDBOX_OUTCOMES.CLICKED]: [
    DASHBOARD_SANDBOX_STEP_SENT,
    DASHBOARD_SANDBOX_STEP_DELIVERED,
    DASHBOARD_SANDBOX_STEP_OPENED,
    { type: DASHBOARD_PLATFORM_EVENTS.EMAIL_CLICKED, detail: 'https://example.com/' },
  ],
  [DASHBOARD_SANDBOX_OUTCOMES.DELAYED]: [
    DASHBOARD_SANDBOX_STEP_SENT,
    {
      type: DASHBOARD_PLATFORM_EVENTS.EMAIL_DELIVERY_DELAYED,
      detail: '451 4.2.1 The test mailbox is busy. Trying again.',
    },
    DASHBOARD_SANDBOX_STEP_DELIVERED,
  ],
  [DASHBOARD_SANDBOX_OUTCOMES.COMPLAINED]: [
    DASHBOARD_SANDBOX_STEP_SENT,
    DASHBOARD_SANDBOX_STEP_DELIVERED,
    {
      type: DASHBOARD_PLATFORM_EVENTS.EMAIL_COMPLAINED,
      detail: 'The test mailbox marked the message as spam.',
    },
  ],
  [DASHBOARD_SANDBOX_OUTCOMES.BOUNCED]: [
    DASHBOARD_SANDBOX_STEP_SENT,
    {
      type: DASHBOARD_PLATFORM_EVENTS.EMAIL_BOUNCED,
      detail: '550 5.1.1 The test mailbox does not exist.',
    },
  ],
  [DASHBOARD_SANDBOX_OUTCOMES.SUPPRESSED]: [
    {
      type: DASHBOARD_PLATFORM_EVENTS.EMAIL_SUPPRESSED,
      detail: 'The test address is on the suppression list.',
    },
  ],
  [DASHBOARD_SANDBOX_OUTCOMES.FAILED]: [
    {
      type: DASHBOARD_PLATFORM_EVENTS.EMAIL_FAILED,
      detail: 'The test message could not be handed over.',
    },
  ],
}

export const DASHBOARD_SANDBOX_USAGE: string = 'test'

export const DASHBOARD_SANDBOX_GRACE_MS: number = 45_000

export const DASHBOARD_SANDBOX_LEASE_MS: number = 120_000

export const DASHBOARD_SANDBOX_TICK_MS: number = 30_000

export const DASHBOARD_SANDBOX_ORPHAN_MS: number = 900_000

export const DASHBOARD_SANDBOX_RUNS_PER_TICK: number = 200

export const DASHBOARD_SANDBOX_EVENT_SEPARATOR: string = '.'

export const dashboardSandboxAddress = (outcome: DashboardSandboxOutcome): string =>
  `${outcome}${DASHBOARD_SANDBOX_AT}${DASHBOARD_SANDBOX_DOMAIN}`
