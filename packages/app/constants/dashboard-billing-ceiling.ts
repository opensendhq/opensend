import type {
  DashboardCeilingChoice,
  DashboardCeilingModes,
} from '@/types/interfaces/dashboard-billing'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_CEILING_MODES: DashboardCeilingModes = {
  NONE: 'none',
  NUMBER: 'number',
  OFF: 'off',
}

export const DASHBOARD_CEILING_DIGITS: number = 9

export const DASHBOARD_CEILING_PLACEHOLDER = (): string =>
  m['dashboard.billingCeiling.placeholder']()

export const DASHBOARD_CEILING_CHOICES: DashboardCeilingChoice[] = [
  {
    value: DASHBOARD_CEILING_MODES.NONE,
    label: () => m['dashboard.billingCeiling.noneLabel'](),
    description: () => m['dashboard.billingCeiling.noneLine'](),
  },
  {
    value: DASHBOARD_CEILING_MODES.OFF,
    label: () => m['dashboard.billingCeiling.offLabel'](),
    description: () => m['dashboard.billingCeiling.offLine'](),
  },
  {
    value: DASHBOARD_CEILING_MODES.NUMBER,
    label: () => m['dashboard.billingCeiling.numberLabel'](),
    description: () => m['dashboard.billingCeiling.numberLine'](),
  },
]
