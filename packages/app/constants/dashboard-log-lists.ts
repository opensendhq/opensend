import { DASHBOARD_LOG_OUTCOMES } from '@repo/api/constants/dashboard-sets'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import { DASHBOARD_FILTER_ALL } from '@/constants/dashboard-lists'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_LOG_STATUS_FILTERS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_FILTER_ALL,
    label: m['dashboard.lists.logStatusFilters.filterAll.label'](),
    description: '',
  },
  {
    value: DASHBOARD_LOG_OUTCOMES.SUCCESS,
    label: m['dashboard.lists.logStatusFilters.success.label'](),
    description: '',
  },
  {
    value: DASHBOARD_LOG_OUTCOMES.CLIENT_ERROR,
    label: m['dashboard.lists.logStatusFilters.clientError.label'](),
    description: '',
  },
  {
    value: DASHBOARD_LOG_OUTCOMES.SERVER_ERROR,
    label: m['dashboard.lists.logStatusFilters.serverError.label'](),
    description: '',
  },
]

export const DASHBOARD_LOG_METHOD_FILTERS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_FILTER_ALL,
    label: m['dashboard.lists.logMethodFilters.filterAll.label'](),
    description: '',
  },
  { value: 'GET', label: m['dashboard.lists.logMethodFilters.get.label'](), description: '' },
  { value: 'POST', label: m['dashboard.lists.logMethodFilters.post.label'](), description: '' },
  { value: 'PATCH', label: m['dashboard.lists.logMethodFilters.patch.label'](), description: '' },
  { value: 'PUT', label: m['dashboard.lists.logMethodFilters.put.label'](), description: '' },
  { value: 'DELETE', label: m['dashboard.lists.logMethodFilters.delete.label'](), description: '' },
]
