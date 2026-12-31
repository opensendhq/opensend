import {
  DASHBOARD_ASK_BATCH_NOT_DONE,
  DASHBOARD_ASK_KEY_HUMP,
  DASHBOARD_ASK_ACRONYMS,
  DASHBOARD_ASK_LAST_FIELDS,
  DASHBOARD_ASK_LINK_FIELD,
  DASHBOARD_ASK_LINK_START,
  DASHBOARD_ASK_SECRET_FIELDS,
  DASHBOARD_ASK_SENDER_FIELD,
  DASHBOARD_ASK_VALUE_EMPTY,
  DASHBOARD_ASK_VALUE_SHORT,
  dashboardAskBatchRow,
  dashboardAskBatchSummary,
} from '@/constants/dashboard-ask'
import type {
  DashboardAskBatchFault,
  DashboardAskBatchItem,
  DashboardAskSecret,
} from '@/types/interfaces/design-system-ask'
import { DASHBOARD_SENDER_LOOKS } from '@/constants/dashboard-sender'
import { DASHBOARD_SENDER_CHECKS } from '@repo/api/constants/dashboard-inbound'
import { DASHBOARD_OBJECTS, DASHBOARD_REFUSALS } from '@repo/api/constants/dashboard-sets'
import { dashboardRefusalTold } from '@repo/api/constants/dashboard-refusals'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'
import { keyedText } from '@repo/client/lib/query-errors'
import { valuesOf } from '@repo/api/constants/sets'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const labelOf = (key: string): string => {
  const words = key.replace(DASHBOARD_ASK_KEY_HUMP, '$1 $2').toLowerCase().split(' ')
  const spaced = words.map((word) => DASHBOARD_ASK_ACRONYMS.get(word) ?? word).join(' ')
  return `${spaced.charAt(0).toUpperCase()}${spaced.slice(1)}`
}

const valueOf = (value: unknown): string => {
  if (value === null || value === '') return DASHBOARD_ASK_VALUE_EMPTY()
  if (typeof value === 'string') return value
  if (Array.isArray(value) && value.length > 0 && value.every((item) => typeof item === 'string')) {
    return value.join(', ')
  }
  return JSON.stringify(value)
}

const givenOf = (input: Record<string, unknown>): [string, unknown][] =>
  Object.entries(input).filter(([, value]) => value !== undefined)

const inReadingOrder = (
  input: Record<string, unknown>,
  shown: Record<string, unknown> | undefined,
): [string, unknown][] => {
  if (!shown) return givenOf(input)
  const rows = givenOf({ ...shown, ...input, ...shown })
  const isLast = ([key]: [string, unknown]): boolean =>
    DASHBOARD_ASK_LAST_FIELDS.includes(key) && !Object.hasOwn(shown, key)
  return [...rows.filter((row) => !isLast(row)), ...rows.filter(isLast)]
}

const senderDoubtOf = (value: unknown): string | null => {
  const check = valuesOf(DASHBOARD_SENDER_CHECKS).find((known) => known === value)
  return (check && DASHBOARD_SENDER_LOOKS[check]?.hint()) ?? null
}

export const askInputRows = (
  input: Record<string, unknown>,
  shown?: Record<string, unknown>,
): PropertyListItem[] =>
  inReadingOrder(input, shown).map(([key, value]) => ({
    id: key,
    label: labelOf(key),
    value: (key === DASHBOARD_ASK_SENDER_FIELD && senderDoubtOf(value)) || valueOf(value),
    whole: true,
  }))

export const askBatchRows = (batch: Record<string, unknown>[]): PropertyListItem[] =>
  batch.map((input, index) => ({
    id: String(index),
    label: dashboardAskBatchRow(index + 1),
    value: givenOf(input)
      .map(([key, value]) => `${labelOf(key)}: ${valueOf(value)}`)
      .join('\n'),
    whole: true,
  }))

export const askRowsWide = (rows: PropertyListItem[]): boolean =>
  rows.some((row) => typeof row.value === 'string' && row.value.length > DASHBOARD_ASK_VALUE_SHORT)

const batchItemsOf = (
  result: Record<string, unknown> | null | undefined,
): DashboardAskBatchItem[] | null => {
  if (result?.object !== DASHBOARD_OBJECTS.LIST || !Array.isArray(result.data)) return null
  return result.data.flatMap((item: unknown) =>
    isRecord(item) && typeof item.index === 'number'
      ? [
          {
            index: item.index,
            result: isRecord(item.result) ? item.result : null,
            error:
              isRecord(item.error) && typeof item.error.code === 'string'
                ? { code: item.error.code, message: String(item.error.message ?? '') }
                : null,
          },
        ]
      : [],
  )
}

const faultOf = (fault: DashboardAskBatchFault | null): string => {
  const refusal = valuesOf(DASHBOARD_REFUSALS).find((known) => known === fault?.code)
  const shown = refusal
    ? keyedText(dashboardRefusalTold(refusal, fault?.message ?? '').messageKey, {
        reason: '',
      })?.trim()
    : undefined
  return shown || DASHBOARD_ASK_BATCH_NOT_DONE()
}

export const askBatchOutcome = (
  result: Record<string, unknown> | null | undefined,
): string[] | null => {
  const items = batchItemsOf(result)
  if (!items) return null
  const refused = items.filter((item) => item.error !== null)
  return [
    dashboardAskBatchSummary(items.length - refused.length, items.length),
    ...refused.map((item) => `${dashboardAskBatchRow(item.index + 1)}: ${faultOf(item.error)}`),
  ]
}

const secretsIn = (result: Record<string, unknown> | null | undefined): DashboardAskSecret[] =>
  DASHBOARD_ASK_SECRET_FIELDS.flatMap((field) => {
    const value = result?.[field]
    return typeof value === 'string' && value ? [{ id: labelOf(field), value }] : []
  })

export const askSecretsOf = (
  result: Record<string, unknown> | null | undefined,
): DashboardAskSecret[] => {
  const items = batchItemsOf(result)
  if (!items) return secretsIn(result)
  return items.flatMap((item) =>
    secretsIn(item.result).map((secret) => ({
      ...secret,
      id: `${secret.id}, ${dashboardAskBatchRow(item.index + 1)}`,
    })),
  )
}

export const askLinkOf = (result: Record<string, unknown> | null | undefined): string | null => {
  const value = result?.[DASHBOARD_ASK_LINK_FIELD]
  return typeof value === 'string' && value.startsWith(DASHBOARD_ASK_LINK_START) ? value : null
}
