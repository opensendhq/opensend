import { DASHBOARD_WEEK_ORDER } from '@/constants/dashboard-automation-text'
import type {
  DashboardApiAutomationBranch,
  DashboardApiCondition,
} from '@/types/types/dashboard-api'
import type { DashboardEditorLineValue } from '@/types/types/dashboard-automation-editor'
import { DASHBOARD_CONDITION_MATCHES } from '@repo/api/constants/dashboard-automations'
import { valuesOf } from '@repo/api/constants/sets'
import type {
  DashboardConditionMatch,
  DashboardWeekday,
} from '@repo/api/types/types/dashboard-automations'

export const editorTextOf = (value: unknown): string => (typeof value === 'string' ? value : '')

export const editorNumberText = (value: unknown): string =>
  typeof value === 'number' ? String(value) : ''

export const editorConditionsOf = (value: unknown): DashboardApiCondition[] =>
  Array.isArray(value) ? (value as DashboardApiCondition[]) : []

export const editorBranchesOf = (value: unknown): DashboardApiAutomationBranch[] =>
  Array.isArray(value) ? (value as DashboardApiAutomationBranch[]) : []

export const editorMatchOf = (value: unknown): DashboardConditionMatch | undefined =>
  valuesOf(DASHBOARD_CONDITION_MATCHES).find((match) => match === value)

export const editorDaysOf = (value: unknown): DashboardWeekday[] =>
  DASHBOARD_WEEK_ORDER.filter((day) => Array.isArray(value) && value.includes(day))

const isLineValue = (value: unknown): value is DashboardEditorLineValue =>
  value === null ||
  typeof value === 'string' ||
  typeof value === 'number' ||
  typeof value === 'boolean'

export const editorLinesOf = (value: unknown): Record<string, DashboardEditorLineValue> =>
  typeof value === 'object' && value !== null
    ? Object.fromEntries(
        Object.entries(value).filter((entry): entry is [string, DashboardEditorLineValue] =>
          isLineValue(entry[1]),
        ),
      )
    : {}
