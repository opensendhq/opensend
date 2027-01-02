import { getLocale } from '@repo/messages/paraglide/runtime'
import type {
  DashboardAudience,
  DashboardContact,
  DashboardCreateField,
  DashboardStatusLook,
} from '@/types/interfaces/dashboard-lists'
import { DASHBOARD_FIELD_KINDS, DASHBOARD_FILTER_ALL } from '@/constants/dashboard-lists'
import type { DashboardContactStatus } from '@repo/api/types/types/dashboard-sets'
import { DASHBOARD_CONTACT_STATUSES } from '@repo/api/constants/dashboard-sets'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import { dashboardDayLabel } from '@/constants/dashboard-days'
import type { DataColumn } from '@repo/ui/types/types/ui'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'

export const DASHBOARD_AUDIENCE_COLUMNS = (): DataColumn<DashboardAudience>[] => [
  {
    id: 'name',
    header: m['dashboard.lists.audienceColumns.name.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.name,
  },
  {
    id: 'contacts',
    header: m['dashboard.lists.audienceColumns.contacts.header'](),
    kind: DATA_CELL_KINDS.NUMBER,
    cell: (row) => row.contacts.toLocaleString(getLocale()),
  },
  {
    id: 'subscribed',
    header: m['dashboard.lists.audienceColumns.subscribed.header'](),
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.subscribed.toLocaleString(getLocale()),
  },
  {
    id: 'unsubscribed',
    header: m['dashboard.lists.audienceColumns.unsubscribed.header'](),
    kind: DATA_CELL_KINDS.NUMBER,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.unsubscribed.toLocaleString(getLocale()),
  },
  {
    id: 'created',
    header: m['dashboard.lists.audienceColumns.created.header'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.MD,
    stacked: (row) => dashboardDayLabel(row.day),
    cell: (row) => dashboardDayLabel(row.day),
  },
]

export const DASHBOARD_CONTACT_LOOKS = (): Record<DashboardContactStatus, DashboardStatusLook> => ({
  [DASHBOARD_CONTACT_STATUSES.SUBSCRIBED]: {
    label: m['dashboard.lists.contactLooks.subscribed.label'](),
    badge: 'success',
  },
  [DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED]: {
    label: m['dashboard.lists.contactLooks.unsubscribed.label'](),
    badge: 'neutral',
  },
})

export const DASHBOARD_CONTACT_COLUMNS = (): DataColumn<DashboardContact>[] => [
  {
    id: 'email',
    header: m['dashboard.lists.contactColumns.email.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.email,
  },
  {
    id: 'name',
    header: m['dashboard.lists.contactColumns.name.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    stacked: (row) => row.name,
    cell: (row) => row.name,
  },
  {
    id: 'status',
    header: m['dashboard.lists.contactColumns.status.header'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Badge variant={DASHBOARD_CONTACT_LOOKS()[row.status].badge}>
        {DASHBOARD_CONTACT_LOOKS()[row.status].label}
      </Badge>
    ),
  },
  {
    id: 'added',
    header: m['dashboard.lists.contactColumns.added.header'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.MD,
    stacked: (row) => row.added,
    cell: (row) => row.added,
  },
]

export const DASHBOARD_CONTACT_STATUS_FILTERS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_FILTER_ALL,
    label: m['dashboard.lists.contactStatusFilters.filterAll.label'](),
    description: '',
  },
  {
    value: DASHBOARD_CONTACT_STATUSES.SUBSCRIBED,
    label: m['dashboard.lists.contactStatusFilters.subscribed.label'](),
    description: '',
  },
  {
    value: DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED,
    label: m['dashboard.lists.contactStatusFilters.unsubscribed.label'](),
    description: '',
  },
]

export const DASHBOARD_CONTACT_FIELDS = (): DashboardCreateField[] => [
  {
    id: 'email',
    label: m['dashboard.lists.contactFields.email.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.lists.contactFields.email.placeholder'](),
    required: true,
  },
  {
    id: 'firstName',
    label: m['dashboard.lists.contactFields.firstName.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.lists.contactFields.firstName.placeholder'](),
  },
  {
    id: 'lastName',
    label: m['dashboard.lists.contactFields.lastName.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.lists.contactFields.lastName.placeholder'](),
  },
]

export const DASHBOARD_AUDIENCE_FIELDS = (): DashboardCreateField[] => [
  {
    id: 'name',
    label: m['dashboard.lists.audienceFields.name.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.lists.audienceFields.name.placeholder'](),
    required: true,
  },
]
