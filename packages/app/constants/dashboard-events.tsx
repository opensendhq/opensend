import { DASHBOARD_FIELD_KINDS } from '@/constants/dashboard-lists'
import type {
  DashboardEventItem,
  DashboardEventReceiptItem,
} from '@/types/interfaces/dashboard-events'
import type { DashboardCreateField } from '@/types/interfaces/dashboard-lists'
import { DASHBOARD_EVENT_FIELD_TYPES } from '@repo/api/constants/dashboard-automations'
import { valuesOf } from '@repo/api/constants/sets'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type { DataColumn, DataTableSlot } from '@repo/ui/types/types/ui'

export const DASHBOARD_EVENTS_COLUMNS: DataColumn<DashboardEventItem>[] = [
  {
    id: 'name',
    header: 'Event',
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => <span className="font-mono text-xs font-normal">{row.name}</span>,
  },
  {
    id: 'fields',
    header: 'Fields',
    kind: DATA_CELL_KINDS.TEXT,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.fields,
  },
  {
    id: 'received',
    header: 'Received',
    kind: DATA_CELL_KINDS.NUMBER,
    cell: (row) => row.received.toLocaleString(),
  },
  {
    id: 'last-received',
    header: 'Last received',
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.lastReceived,
  },
]

export const DASHBOARD_EVENTS_RECEIPT_COLUMNS: DataColumn<DashboardEventReceiptItem>[] = [
  { id: 'email', header: 'Address', kind: DATA_CELL_KINDS.PRIMARY, cell: (row) => row.email },
  {
    id: 'started',
    header: 'Started',
    kind: DATA_CELL_KINDS.NUMBER,
    cell: (row) => row.started.toLocaleString(),
  },
  {
    id: 'resumed',
    header: 'Resumed',
    kind: DATA_CELL_KINDS.NUMBER,
    cell: (row) => row.resumed.toLocaleString(),
  },
  {
    id: 'exited',
    header: 'Ended',
    kind: DATA_CELL_KINDS.NUMBER,
    cell: (row) => row.exited.toLocaleString(),
  },
  { id: 'when', header: 'Received', kind: DATA_CELL_KINDS.DATE, cell: (row) => row.when },
]

export const DASHBOARD_EVENTS_RECEIPT_EMPTY: DataTableSlot = {
  title: 'Not sent yet',
  description: 'Each send shows here.',
}

export const DASHBOARD_EVENTS_ANY_DATA: string = 'Any data'

export const DASHBOARD_EVENTS_SEND_FRAME: string = 'Send event'

export const DASHBOARD_EVENTS_SEND_TITLE: string = 'Send an event'

export const DASHBOARD_EVENTS_SEND_DESCRIPTION: string =
  'It starts every active automation that listens for it.'

export const DASHBOARD_EVENTS_NAME_LABEL: string = 'Name'

export const DASHBOARD_EVENTS_EMAIL_LABEL: string = 'Address'

export const DASHBOARD_EVENTS_DATA_LABEL: string = 'Data'

export const DASHBOARD_EVENTS_KNOWN_LABEL: string = 'Known events'

export const DASHBOARD_EVENTS_NOTE_CLASS: string = 'text-muted-foreground text-xs leading-5'

export const DASHBOARD_EVENTS_CODE_CLASS: string = 'font-mono text-xs'

export const DASHBOARD_EVENTS_FIELD_SEPARATOR: string = ': '

export const DASHBOARD_EVENTS_FIELD_JOINER: string = ', '

export const DASHBOARD_EVENTS_LINE_BREAK: string = '\n'

export const DASHBOARD_EVENTS_KNOWN_MAX: number = 8

export const DASHBOARD_EVENTS_FIELD_ROWS: number = 4

export const DASHBOARD_EVENTS_DATA_ROWS: number = 5

export const DASHBOARD_EVENTS_NAME_PLACEHOLDER: string = 'order.paid'

export const DASHBOARD_EVENTS_EMAIL_PLACEHOLDER: string = 'ada@example.com'

export const DASHBOARD_EVENTS_FIELDS_PLACEHOLDER: string = 'total=number\nplan=string'

export const DASHBOARD_EVENTS_DATA_PLACEHOLDER: string = '{ "order_id": "1042", "total": 49 }'

export const DASHBOARD_EVENTS_TYPE_LIST: string = valuesOf(DASHBOARD_EVENT_FIELD_TYPES).join(
  DASHBOARD_EVENTS_FIELD_JOINER,
)

export const DASHBOARD_EVENTS_FIELDS_HINT: string = `One field a line, as name=type. The types are ${DASHBOARD_EVENTS_TYPE_LIST}. Leave it empty to take any data.`

export const DASHBOARD_EVENTS_DATA_HINT: string =
  'A JSON object. Its values fill {{name}} slots and can be tested by conditions.'

export const DASHBOARD_EVENTS_DATA_NOT_JSON: string = 'This is not valid JSON yet.'

export const DASHBOARD_EVENTS_DATA_NOT_OBJECT: string =
  'The data has to be a JSON object, such as { "plan": "pro" }.'

export const DASHBOARD_EVENTS_NOTHING_LISTENS: string = 'No automation listens for it yet.'

export const dashboardEventLineProblem = (line: string): string =>
  `"${line}" has to be name=type, with one of ${DASHBOARD_EVENTS_TYPE_LIST}.`

export const DASHBOARD_EVENTS_NAME_FIELD: string = 'name'

export const DASHBOARD_EVENTS_SCHEMA_FIELD: string = 'fields'

export const DASHBOARD_EVENTS_DEFINE_FIELDS: DashboardCreateField[] = [
  {
    id: DASHBOARD_EVENTS_NAME_FIELD,
    label: 'Name',
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: DASHBOARD_EVENTS_NAME_PLACEHOLDER,
    required: true,
  },
  {
    id: DASHBOARD_EVENTS_SCHEMA_FIELD,
    label: 'Fields, one name=type a line',
    kind: DASHBOARD_FIELD_KINDS.LONG,
    placeholder: DASHBOARD_EVENTS_FIELDS_PLACEHOLDER,
  },
]
