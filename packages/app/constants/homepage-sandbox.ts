import { DASHBOARD_EMAIL_LOOKS } from '@/constants/dashboard-live'
import { DESIGN_SYSTEM_EMAIL_COLUMNS } from '@/constants/design-system-data'
import { HOMEPAGE_SEND_SUBJECT } from '@/constants/homepage'
import type { DesignSystemEmailRow } from '@/types/interfaces/design-system'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DASHBOARD_PLATFORM_EVENT_STATUSES } from '@repo/api/constants/dashboard-platform'
import {
  DASHBOARD_SANDBOX_STEPS,
  DASHBOARD_TEST_KEY_PREFIX,
  dashboardSandboxAddress,
} from '@repo/api/constants/dashboard-sandbox'
import {
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_SANDBOX_OUTCOMES,
} from '@repo/api/constants/dashboard-sets'
import { fillPath } from '@repo/api/constants/paths'
import type {
  DashboardEmailStatus,
  DashboardSandboxOutcome,
} from '@repo/api/types/types/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
import type { DataColumn } from '@repo/ui/types/types/ui'

export const HOMEPAGE_SANDBOX_PATH: string = fillPath(APP_PATHS.DOCS_TOPIC, { topic: 'sandbox' })

export const HOMEPAGE_SANDBOX_SLOT_CLASS: string = 'min-h-[20rem]'

export const HOMEPAGE_SANDBOX_KEY: string = `${DASHBOARD_TEST_KEY_PREFIX}...`

export const HOMEPAGE_SANDBOX_STEP_MS: number = 1100

export const HOMEPAGE_SANDBOX_REST: number = 4

export const HOMEPAGE_SANDBOX_HIDDEN_COLUMNS: string[] = ['subject', 'id']

export const HOMEPAGE_SANDBOX_COLUMNS = (): DataColumn<DesignSystemEmailRow>[] => DESIGN_SYSTEM_EMAIL_COLUMNS().filter((column) => !HOMEPAGE_SANDBOX_HIDDEN_COLUMNS.includes(column.id))

export const HOMEPAGE_SANDBOX_OUTCOMES: DashboardSandboxOutcome[] = [
  DASHBOARD_SANDBOX_OUTCOMES.DELIVERED,
  DASHBOARD_SANDBOX_OUTCOMES.OPENED,
  DASHBOARD_SANDBOX_OUTCOMES.BOUNCED,
  DASHBOARD_SANDBOX_OUTCOMES.COMPLAINED,
  DASHBOARD_SANDBOX_OUTCOMES.DELAYED,
]

export const homepageSandboxTrail = (outcome: DashboardSandboxOutcome): DashboardEmailStatus[] => [
  DASHBOARD_EMAIL_STATUSES.QUEUED,
  ...DASHBOARD_SANDBOX_STEPS[outcome].flatMap((step) => {
    const status = DASHBOARD_PLATFORM_EVENT_STATUSES[step.type]
    return status ? [status] : []
  }),
]

export const HOMEPAGE_SANDBOX_LENGTH: number =
  Math.max(...HOMEPAGE_SANDBOX_OUTCOMES.map((outcome) => homepageSandboxTrail(outcome).length)) +
  HOMEPAGE_SANDBOX_REST

export const homepageSandboxRows = (turn: number): DesignSystemEmailRow[] =>
  HOMEPAGE_SANDBOX_OUTCOMES.map((outcome, index) => {
    const trail = homepageSandboxTrail(outcome)
    const status = trail[Math.min(turn, trail.length - 1)] ?? DASHBOARD_EMAIL_STATUSES.QUEUED
    const look = DASHBOARD_EMAIL_LOOKS()[status]
    return {
      id: `em_test_${index + 1}`,
      to: dashboardSandboxAddress(outcome),
      subject: HOMEPAGE_SEND_SUBJECT,
      status: look.badge,
      statusLabel: look.label,
      sent: m['homepage.send.now'](),
      test: true,
    }
  })
