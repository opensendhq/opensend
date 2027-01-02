import { getLocale } from '@repo/messages/paraglide/runtime'
import type {
  DashboardContactsImportPhases,
  DashboardContactsImportState,
} from '@/types/interfaces/dashboard-contacts-import'
import {
  DASHBOARD_PEOPLE_NO_AUDIENCE,
  dashboardAudienceOptions,
} from '@/constants/dashboard-people'
import type { DashboardCreateField } from '@/types/interfaces/dashboard-lists'
import type { DashboardApiAudience } from '@/types/types/dashboard-api'
import { DASHBOARD_FIELD_KINDS } from '@/constants/dashboard-lists'
import { m } from '@repo/messages/paraglide/messages'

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

export const DASHBOARD_CONTACTS_IMPORT_WORKERS: number = 12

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

export const DASHBOARD_CONTACTS_IMPORT_LABEL = (): string => m['dashboard.contactsImport.label']()

export const DASHBOARD_CONTACTS_IMPORT_TITLE = (): string => m['dashboard.contactsImport.title']()

export const DASHBOARD_CONTACTS_IMPORT_NOTE = (): string => m['dashboard.contactsImport.note']()

export const DASHBOARD_CONTACTS_IMPORT_READ = (): string => m['dashboard.contactsImport.read']()

export const DASHBOARD_CONTACTS_IMPORT_NO_ADDRESSES = (): string =>
  m['dashboard.contactsImport.noAddresses']()

export const DASHBOARD_CONTACTS_IMPORT_NO_ADDRESSES_NOTE = (): string =>
  m['dashboard.contactsImport.noAddressesNote']()

export const DASHBOARD_CONTACTS_IMPORT_REVIEW_NOTE = (): string =>
  m['dashboard.contactsImport.reviewNote']()

export const DASHBOARD_CONTACTS_IMPORT_RUNNING_NOTE = (): string =>
  m['dashboard.contactsImport.runningNote']()

export const DASHBOARD_CONTACTS_IMPORT_DONE_NOTE = (): string =>
  m['dashboard.contactsImport.doneNote']()

export const DASHBOARD_CONTACTS_IMPORT_STOP = (): string => m['dashboard.contactsImport.stop']()

export const DASHBOARD_CONTACTS_IMPORT_CLOSE = (): string => m['common.actions.close']()

export const DASHBOARD_CONTACTS_IMPORT_CANCEL = (): string => m['common.actions.cancel']()

export const DASHBOARD_CONTACTS_IMPORT_SAVE_REFUSED = (): string =>
  m['dashboard.contactsImport.saveRefused']()

export const DASHBOARD_CONTACTS_IMPORT_NOT_TRIED = (): string =>
  m['dashboard.contactsImport.notTried']()

export const DASHBOARD_CONTACTS_IMPORT_NONE = (): string => m['dashboard.contactsImport.none']()

export const DASHBOARD_CONTACTS_IMPORT_NO_AUDIENCE = (): string =>
  m['dashboard.contactsImport.noAudience']()

export const DASHBOARD_CONTACTS_IMPORT_FOUND = (): string => m['dashboard.contactsImport.found']()

export const DASHBOARD_CONTACTS_IMPORT_ADDRESS_COLUMN = (): string =>
  m['dashboard.contactsImport.addressColumn']()

export const DASHBOARD_CONTACTS_IMPORT_NAME_COLUMNS = (): string =>
  m['dashboard.contactsImport.nameColumns']()

export const DASHBOARD_CONTACTS_IMPORT_PROPERTY_COLUMNS = (): string =>
  m['dashboard.contactsImport.propertyColumns']()

export const DASHBOARD_CONTACTS_IMPORT_IGNORED_COLUMNS = (): string =>
  m['dashboard.contactsImport.ignoredColumns']()

export const DASHBOARD_CONTACTS_IMPORT_SKIPPED_ROWS = (): string =>
  m['dashboard.contactsImport.skippedRows']()

export const DASHBOARD_CONTACTS_IMPORT_AUDIENCE = (): string =>
  m['dashboard.contactsImport.audience']()

export const DASHBOARD_CONTACTS_IMPORT_ADDED = (): string => m['dashboard.contactsImport.added']()

export const DASHBOARD_CONTACTS_IMPORT_JOINED = (): string => m['dashboard.contactsImport.joined']()

export const DASHBOARD_CONTACTS_IMPORT_KNOWN = (): string => m['dashboard.contactsImport.known']()

export const DASHBOARD_CONTACTS_IMPORT_REFUSED = (): string =>
  m['dashboard.contactsImport.refused']()

export const DASHBOARD_CONTACTS_IMPORT_FIRST_COLUMN = (): string =>
  m['dashboard.contactsImport.firstColumn']()

export const DASHBOARD_CONTACTS_IMPORT_NO_ADDRESS = (): string =>
  m['dashboard.contactsImport.noAddress']()

export const DASHBOARD_CONTACTS_IMPORT_TWICE = (): string => m['dashboard.contactsImport.twice']()

export const DASHBOARD_CONTACTS_IMPORT_PROGRESS_LABEL = (): string =>
  m['dashboard.contactsImport.progressLabel']()

export const dashboardContactsImportProgress = (done: number, total: number): string =>
  m['dashboard.contactsImport.progress']({
    done: done.toLocaleString(getLocale()),
    total: total.toLocaleString(getLocale()),
  })

export const dashboardContactsImportStart = (count: number): string =>
  count === 1
    ? m['dashboard.contactsImport.start']({ count: count.toLocaleString(getLocale()) })
    : m['dashboard.contactsImport.start2']({ count: count.toLocaleString(getLocale()) })

export const dashboardContactsImportFields = (
  audiences: readonly DashboardApiAudience[] | undefined,
): DashboardCreateField[] => [
  {
    id: DASHBOARD_CONTACTS_IMPORT_FILE_FIELD,
    label: m['dashboard.contactsImport.fields.0.label'](),
    kind: DASHBOARD_FIELD_KINDS.FILES,
    required: true,
  },
  ...(audiences
    ? [
        {
          id: DASHBOARD_CONTACTS_IMPORT_AUDIENCE_FIELD,
          label: m['dashboard.contactsImport.fields.1.contactsImportAudienceField.label'](),
          kind: DASHBOARD_FIELD_KINDS.SELECT,
          options: [DASHBOARD_PEOPLE_NO_AUDIENCE(), ...dashboardAudienceOptions(audiences)],
        },
      ]
    : []),
]
