import { DASHBOARD_FIELD_KINDS } from '@/constants/dashboard-lists'
import { DASHBOARD_PEOPLE_NO_AUDIENCE, dashboardAudienceOptions } from '@/constants/dashboard-people'
import type { DashboardCreateField } from '@/types/interfaces/dashboard-lists'
import type {
  DashboardContactsImportPhases,
  DashboardContactsImportState,
} from '@/types/interfaces/dashboard-contacts-import'
import type { DashboardApiAudience } from '@/types/types/dashboard-api'

export const DASHBOARD_CONTACTS_IMPORT_PHASES: DashboardContactsImportPhases = {
  IDLE: 'idle',
  RUNNING: 'running',
  DONE: 'done',
}

export const DASHBOARD_CONTACTS_IMPORT_IDLE: DashboardContactsImportState = {
  phase: DASHBOARD_CONTACTS_IMPORT_PHASES.IDLE,
  done: 0,
  added: 0,
  joined: 0,
  known: 0,
  refused: [],
  halted: null,
}

export const DASHBOARD_CONTACTS_IMPORT_WORKERS: number = 4

export const DASHBOARD_CONTACTS_IMPORT_HEADER_NOISE: RegExp = /[^a-z0-9]/g

export const DASHBOARD_CONTACTS_IMPORT_NAME_GAP: RegExp = /\s+/

export const DASHBOARD_CONTACTS_IMPORT_EMAIL_HEADERS: string[] = [
  'email',
  'emailaddress',
  'mail',
  'address',
]

export const DASHBOARD_CONTACTS_IMPORT_FIRST_HEADERS: string[] = [
  'firstname',
  'first',
  'givenname',
  'forename',
]

export const DASHBOARD_CONTACTS_IMPORT_LAST_HEADERS: string[] = [
  'lastname',
  'last',
  'surname',
  'familyname',
]

export const DASHBOARD_CONTACTS_IMPORT_FULL_HEADERS: string[] = ['name', 'fullname']

export const DASHBOARD_CONTACTS_IMPORT_TRUE: string[] = ['true', 'yes', 'y', '1']

export const DASHBOARD_CONTACTS_IMPORT_FALSE: string[] = ['false', 'no', 'n', '0']

export const DASHBOARD_CONTACTS_IMPORT_FILE_FIELD: string = 'file'

export const DASHBOARD_CONTACTS_IMPORT_AUDIENCE_FIELD: string = 'audienceId'

export const DASHBOARD_CONTACTS_IMPORT_REFUSED_FILE: string = 'contacts-not-imported'

export const DASHBOARD_CONTACTS_IMPORT_REFUSED_COLUMNS: string[] = ['row', 'email', 'reason']

export const DASHBOARD_CONTACTS_IMPORT_LABEL: string = 'Import CSV'

export const DASHBOARD_CONTACTS_IMPORT_TITLE: string = 'Import contacts'

export const DASHBOARD_CONTACTS_IMPORT_NOTE: string =
  'A CSV file with one contact a row and a column of addresses.'

export const DASHBOARD_CONTACTS_IMPORT_READ: string = 'Read file'

export const DASHBOARD_CONTACTS_IMPORT_NO_ADDRESSES: string = 'No addresses found'

export const DASHBOARD_CONTACTS_IMPORT_NO_ADDRESSES_NOTE: string =
  'Name the column of addresses email, or put an address in every row.'

export const DASHBOARD_CONTACTS_IMPORT_REVIEW_NOTE: string =
  'Check what was read from the file. Nothing is added until you start.'

export const DASHBOARD_CONTACTS_IMPORT_RUNNING_NOTE: string =
  'Each contact is added with one request. Keep this open until it ends.'

export const DASHBOARD_CONTACTS_IMPORT_DONE_NOTE: string = 'The import has ended.'

export const DASHBOARD_CONTACTS_IMPORT_STOP: string = 'Stop'

export const DASHBOARD_CONTACTS_IMPORT_CLOSE: string = 'Close'

export const DASHBOARD_CONTACTS_IMPORT_CANCEL: string = 'Cancel'

export const DASHBOARD_CONTACTS_IMPORT_SAVE_REFUSED: string = 'Download the rows left out'

export const DASHBOARD_CONTACTS_IMPORT_NONE: string = 'None'

export const DASHBOARD_CONTACTS_IMPORT_NO_AUDIENCE: string = 'No audience'

export const DASHBOARD_CONTACTS_IMPORT_FOUND: string = 'Contacts found'

export const DASHBOARD_CONTACTS_IMPORT_ADDRESS_COLUMN: string = 'Addresses from'

export const DASHBOARD_CONTACTS_IMPORT_NAME_COLUMNS: string = 'Names from'

export const DASHBOARD_CONTACTS_IMPORT_PROPERTY_COLUMNS: string = 'Properties'

export const DASHBOARD_CONTACTS_IMPORT_IGNORED_COLUMNS: string = 'Columns left out'

export const DASHBOARD_CONTACTS_IMPORT_SKIPPED_ROWS: string = 'Rows left out'

export const DASHBOARD_CONTACTS_IMPORT_AUDIENCE: string = 'Audience'

export const DASHBOARD_CONTACTS_IMPORT_ADDED: string = 'Added'

export const DASHBOARD_CONTACTS_IMPORT_JOINED: string = 'Already contacts, now in the audience'

export const DASHBOARD_CONTACTS_IMPORT_KNOWN: string = 'Already contacts, left as they are'

export const DASHBOARD_CONTACTS_IMPORT_REFUSED: string = 'Not imported'

export const DASHBOARD_CONTACTS_IMPORT_FIRST_COLUMN: string = 'The first column'

export const DASHBOARD_CONTACTS_IMPORT_NO_ADDRESS: string = 'This row has no valid address.'

export const DASHBOARD_CONTACTS_IMPORT_TWICE: string = 'This address is in the file more than once.'

export const DASHBOARD_CONTACTS_IMPORT_PROGRESS_LABEL: string = 'Import progress'

export const dashboardContactsImportProgress = (done: number, total: number): string =>
  `${done.toLocaleString()} of ${total.toLocaleString()}`

export const dashboardContactsImportStart = (count: number): string =>
  `Import ${count.toLocaleString()} ${count === 1 ? 'contact' : 'contacts'}`

export const dashboardContactsImportFields = (
  audiences: readonly DashboardApiAudience[] | undefined,
): DashboardCreateField[] => [
  {
    id: DASHBOARD_CONTACTS_IMPORT_FILE_FIELD,
    label: 'CSV file',
    kind: DASHBOARD_FIELD_KINDS.FILES,
    required: true,
  },
  ...(audiences
    ? [
        {
          id: DASHBOARD_CONTACTS_IMPORT_AUDIENCE_FIELD,
          label: 'Audience',
          kind: DASHBOARD_FIELD_KINDS.SELECT,
          options: [DASHBOARD_PEOPLE_NO_AUDIENCE, ...dashboardAudienceOptions(audiences)],
        },
      ]
    : []),
]
