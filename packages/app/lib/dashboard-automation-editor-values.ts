import { DASHBOARD_EDITOR_HALF } from '@/constants/dashboard-automation-editor'
import { editorShareName } from '@/constants/dashboard-automation-editor-copy'
import { DASHBOARD_WEEK_ORDER } from '@/constants/dashboard-automation-text'
import type {
  DashboardApiAutomationBranch,
  DashboardApiAutomationShare,
  DashboardApiCondition,
} from '@/types/types/dashboard-api'
import type { DashboardEditorLineValue } from '@/types/types/dashboard-automation-editor'
import {
  DASHBOARD_CONDITION_MATCHES,
  DASHBOARD_PERCENT,
} from '@repo/api/constants/dashboard-automations'
import { valuesOf } from '@repo/api/constants/sets'
import type {
  DashboardConditionMatch,
  DashboardWeekday,
} from '@repo/api/types/types/dashboard-automations'
import type { DashboardDesign } from '@repo/api/types/interfaces/dashboard-design'

export const editorTextOf = (value: unknown): string => (typeof value === 'string' ? value : '')

export const editorNumberText = (value: unknown): string =>
  typeof value === 'number' ? String(value) : ''

export const editorConditionsOf = (value: unknown): DashboardApiCondition[] =>
  Array.isArray(value) ? (value as DashboardApiCondition[]) : []

export const editorBranchesOf = (value: unknown): DashboardApiAutomationBranch[] =>
  Array.isArray(value) ? (value as DashboardApiAutomationBranch[]) : []

export const editorSharesOf = (value: unknown): DashboardApiAutomationShare[] | null =>
  Array.isArray(value) ? (value as DashboardApiAutomationShare[]) : null

export const editorChoicesOf = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []

export const editorDesignOf = (value: unknown): DashboardDesign | null =>
  typeof value === 'object' && value !== null && 'body' in value && Array.isArray(value.body)
    ? (value as DashboardDesign)
    : null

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

export const editorEvenPercents = (count: number): number[] => {
  const base = Math.floor(DASHBOARD_PERCENT / count)
  const rest = DASHBOARD_PERCENT - base * count
  return Array.from({ length: count }, (_, index) => base + (index < rest ? 1 : 0))
}

export const editorSharesEvened = (
  shares: DashboardApiAutomationShare[],
): DashboardApiAutomationShare[] => {
  const percents = editorEvenPercents(shares.length)
  return shares.map((share, index) => ({ ...share, percent: percents[index] ?? 1 }))
}

export const editorSharesAdded = (
  shares: DashboardApiAutomationShare[],
): DashboardApiAutomationShare[] => {
  const taken = new Set(shares.map((share) => share.name))
  let position = shares.length + 1
  while (taken.has(editorShareName(position))) position += 1
  return editorSharesEvened([...shares, { name: editorShareName(position), percent: 1, to: null }])
}

export const editorSharesOfSplit = (
  values: Record<string, unknown>,
): DashboardApiAutomationShare[] => {
  const percent = typeof values.percent === 'number' ? values.percent : DASHBOARD_EDITOR_HALF
  return [
    { name: editorShareName(1), percent, to: editorTextOf(values.yes) || null },
    { name: editorShareName(2), percent: DASHBOARD_PERCENT - percent, to: editorTextOf(values.no) || null },
  ]
}
