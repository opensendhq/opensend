import type { DesignSystemOption } from '@/types/interfaces/design-system'
import { DASHBOARD_FILTER_ALL } from '@/constants/dashboard-lists'
import { DASHBOARD_PERMISSIONS } from '@/constants/dashboard'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_PERMISSION_FILTERS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_FILTER_ALL,
    label: m['dashboard.lists.permissionFilters.0.label'](),
    description: '',
  },
  ...DASHBOARD_PERMISSIONS().map((permission) => ({
    value: permission.value,
    label: permission.label,
    description: '',
  })),
]
