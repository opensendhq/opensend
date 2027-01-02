import { getLocale } from '@repo/messages/paraglide/runtime'
import { DASHBOARD_FIELD_KINDS } from '@/constants/dashboard-lists'
import type {
  DashboardEventItem,
  DashboardEventReceiptItem,
} from '@/types/interfaces/dashboard-events'
import type { DashboardCreateField } from '@/types/interfaces/dashboard-lists'
import { DASHBOARD_EVENT_FIELD_TYPES } from '@repo/api/constants/dashboard-automations'
import { valuesOf } from '@repo/api/constants/sets'
import { m } from '@repo/messages/paraglide/messages'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type { DataColumn, DataTableSlot } from '@repo/ui/types/types/ui'

export const DASHBOARD_EVENTS_COLUMNS = (): DataColumn<DashboardEventItem>[] => [
  {
    id: 'name',
    header: m['dashboard.events.columns.name.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => <span className="font-mono text-xs font-normal">{row.name}</span>,
  },
  {
    id: 'fields',
    header: m['dashboard.events.columns.fields.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.fields,
  },
  {
    id: 'received',
    header: m['dashboard.events.columns.received.header'](),
    kind: DATA_CELL_KINDS.NUMBER,
    cell: (row) => row.received.toLocaleString(getLocale()),
  },
  {
    id: 'last-received',
    header: m['dashboard.events.columns.lastReceived.header'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.MD,
    stacked: (row) => row.lastReceived,
    cell: (row) => row.lastReceived,
  },
]

export const DASHBOARD_EVENTS_RECEIPT_COLUMNS = (): DataColumn<DashboardEventReceiptItem>[] => [
  {
    id: 'email',
    header: m['dashboard.events.receiptColumns.email.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => row.email,
  },
  {
    id: 'started',
    header: m['dashboard.events.receiptColumns.started.header'](),
    kind: DATA_CELL_KINDS.NUMBER,
    cell: (row) => row.started.toLocaleString(getLocale()),
  },
  {
    id: 'resumed',
    header: m['dashboard.events.receiptColumns.resumed.header'](),
    kind: DATA_CELL_KINDS.NUMBER,
    cell: (row) => row.resumed.toLocaleString(getLocale()),
  },
  {
    id: 'exited',
    header: m['dashboard.events.receiptColumns.exited.header'](),
    kind: DATA_CELL_KINDS.NUMBER,
    cell: (row) => row.exited.toLocaleString(getLocale()),
  },
  {
    id: 'when',
    header: m['dashboard.events.receiptColumns.when.header'](),
    kind: DATA_CELL_KINDS.DATE,
    cell: (row) => row.when,
  },
]

export const DASHBOARD_EVENTS_RECEIPT_EMPTY = (): DataTableSlot => ({
  title: m['dashboard.events.receiptEmpty.title'](),
  description: m['dashboard.events.receiptEmpty.description'](),
})

export const DASHBOARD_EVENTS_ANY_DATA = (): string => m['dashboard.events.anyData']()

export const DASHBOARD_EVENTS_SEND_FRAME = (): string => m['dashboard.events.sendFrame']()

export const DASHBOARD_EVENTS_SEND_TITLE = (): string => m['dashboard.events.sendTitle']()

export const DASHBOARD_EVENTS_SEND_DESCRIPTION = (): string =>
  m['dashboard.events.sendDescription']()

export const DASHBOARD_EVENTS_NAME_LABEL = (): string => m['dashboard.events.nameLabel']()

export const DASHBOARD_EVENTS_EMAIL_LABEL = (): string => m['dashboard.events.emailLabel']()

export const DASHBOARD_EVENTS_DATA_LABEL = (): string => m['dashboard.events.dataLabel']()

export const DASHBOARD_EVENTS_KNOWN_LABEL = (): string => m['dashboard.events.knownLabel']()

export const DASHBOARD_EVENTS_NOTE_CLASS: string = 'text-muted-foreground text-xs leading-5'

export const DASHBOARD_EVENTS_CODE_CLASS: string = 'font-mono'

export const DASHBOARD_EVENTS_FIELD_SEPARATOR: string = ': '

export const DASHBOARD_EVENTS_FIELD_JOINER: string = ', '

export const DASHBOARD_EVENTS_LINE_BREAK: string = '\n'

export const DASHBOARD_EVENTS_KNOWN_MAX: number = 8

export const DASHBOARD_EVENTS_FIELD_ROWS: number = 4

export const DASHBOARD_EVENTS_DATA_ROWS: number = 5

export const DASHBOARD_EVENTS_NAME_PLACEHOLDER: string = 'order.paid'

export const DASHBOARD_EVENTS_EMAIL_PLACEHOLDER = (): string =>
  m['dashboard.events.emailPlaceholder']()

export const DASHBOARD_EVENTS_FIELDS_PLACEHOLDER: string = 'total=number\nplan=string'

export const DASHBOARD_EVENTS_DATA_PLACEHOLDER: string = '{ "order_id": "1042", "total": 49 }'

export const DASHBOARD_EVENTS_TYPE_LIST: string = valuesOf(DASHBOARD_EVENT_FIELD_TYPES).join(
  DASHBOARD_EVENTS_FIELD_JOINER,
)

export const DASHBOARD_EVENTS_FIELDS_HINT = (): string =>
  m['dashboard.events.fieldsHint']({ eventsTypeList: DASHBOARD_EVENTS_TYPE_LIST })

export const DASHBOARD_EVENTS_DATA_HINT = (): string => m['dashboard.events.dataHint']()

export const DASHBOARD_EVENTS_DATA_NOT_JSON = (): string => m['dashboard.events.dataNotJson']()

export const DASHBOARD_EVENTS_DATA_NOT_OBJECT = (): string => m['dashboard.events.dataNotObject']()

export const DASHBOARD_EVENTS_NOTHING_LISTENS = (): string => m['dashboard.events.nothingListens']()

export const dashboardEventLineProblem = (line: string): string =>
  m['dashboard.events.eventLineProblem']({ line, eventsTypeList: DASHBOARD_EVENTS_TYPE_LIST })

export const DASHBOARD_EVENTS_NAME_FIELD: string = 'name'

export const DASHBOARD_EVENTS_SCHEMA_FIELD: string = 'fields'

export const DASHBOARD_EVENTS_DEFINE_FIELDS = (): DashboardCreateField[] => [
  {
    id: DASHBOARD_EVENTS_NAME_FIELD,
    label: m['dashboard.events.defineFields.eventsNameField.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: DASHBOARD_EVENTS_NAME_PLACEHOLDER,
    required: true,
  },
  {
    id: DASHBOARD_EVENTS_SCHEMA_FIELD,
    label: m['dashboard.events.defineFields.eventsSchemaField.label'](),
    kind: DASHBOARD_FIELD_KINDS.LONG,
    placeholder: DASHBOARD_EVENTS_FIELDS_PLACEHOLDER,
  },
]
