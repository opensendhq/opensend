import { DASHBOARD_FIELD_NONE } from '@/constants/dashboard-lists'
import type { DashboardCreateField } from '@/types/interfaces/dashboard-lists'
import type { DashboardCreateValues } from '@/types/types/dashboard-lists'

export const createFieldValue = (
  field: DashboardCreateField,
  values: DashboardCreateValues,
): string => values[field.id] ?? field.initial ?? field.options?.[0]?.value ?? ''

export const createFieldFilled = (
  field: DashboardCreateField,
  values: DashboardCreateValues,
): boolean => {
  const value = createFieldValue(field, values).trim()
  return value !== '' && value !== DASHBOARD_FIELD_NONE
}
