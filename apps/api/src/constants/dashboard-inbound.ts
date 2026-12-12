import { DASHBOARD_USER_AGENT_HEADER } from '#api/constants/dashboard'
import { DASHBOARD_ID_PREFIXES } from '#api/constants/dashboard-sets'
import { MIB } from '#api/constants/images'
import type {
  DashboardInboundFaults,
  DashboardInboundFileStates,
} from '#api/types/interfaces/dashboard-inbound'

export const DASHBOARD_INBOUND_FILE_STATES: DashboardInboundFileStates = {
  PENDING: 'pending',
  STORED: 'stored',
  TOO_LARGE: 'too_large',
  NOT_KEPT: 'not_kept',
}

export const DASHBOARD_INBOUND_FAULTS: DashboardInboundFaults = {
  ADDRESS: 'address',
  REDIRECTS: 'redirects',
  UNREACHABLE: 'unreachable',
  SLOW: 'slow',
  REFUSED: 'refused',
  EMPTY: 'empty',
  SEALED: 'sealed',
  STORAGE: 'storage',
}

export const DASHBOARD_INBOUND_FILE_ID_PREFIX: string = 'att'

export const DASHBOARD_INBOUND_ID_STEM: string = `${DASHBOARD_ID_PREFIXES.INBOUND}_`

export const DASHBOARD_INBOUND_ID_JOIN: string = '_'

export const DASHBOARD_INBOUND_KEY_ROOT: string = 'inbound'

export const DASHBOARD_INBOUND_KEY_JOIN: string = '/'

export const DASHBOARD_INBOUND_FILE_NOUN: string = 'attachment'

export const DASHBOARD_INBOUND_FILE_MAX_MEGABYTES: number = 25

export const DASHBOARD_INBOUND_FILE_MAX_BYTES: number = DASHBOARD_INBOUND_FILE_MAX_MEGABYTES * MIB

export const DASHBOARD_INBOUND_FILES_MAX_BYTES: number = DASHBOARD_INBOUND_FILE_MAX_BYTES

export const DASHBOARD_INBOUND_FIRST_MEGABYTES: number = 5

export const DASHBOARD_INBOUND_FIRST_BYTES: number = DASHBOARD_INBOUND_FIRST_MEGABYTES * MIB

export const DASHBOARD_INBOUND_FIRST_SECONDS: number = 2

export const DASHBOARD_INBOUND_FIRST_MS: number = 2_000

export const DASHBOARD_INBOUND_FIRST_LANES: number = 2

export const DASHBOARD_INBOUND_FIRST_FILES: number = 20

export const DASHBOARD_INBOUND_FILE_TIMEOUT_SECONDS: number = 30

export const DASHBOARD_INBOUND_FILE_TIMEOUT_MS: number = 30_000

export const DASHBOARD_INBOUND_TICK_MS: number = 40_000

export const DASHBOARD_INBOUND_EMAILS_PER_TICK: number = 10

export const DASHBOARD_INBOUND_FILES_PER_TICK: number = 50

export const DASHBOARD_INBOUND_LEASE_MS: number = 300_000

export const DASHBOARD_INBOUND_RETRY_MS: readonly number[] = [60_000, 300_000]

export const DASHBOARD_INBOUND_LINK_LIFE_MS: number = 3_600_000

export const DASHBOARD_INBOUND_WAIT_MAX_MS: number = 86_400_000

export const DASHBOARD_INBOUND_DOWNLOAD_MINUTES: number = 60

export const DASHBOARD_INBOUND_DOWNLOAD_TTL_MS: number = 3_600_000

export const DASHBOARD_INBOUND_TOKEN_PURPOSE: string = 'inbound-file:'

export const DASHBOARD_INBOUND_TOKEN_SEPARATOR: string = '.'

export const DASHBOARD_INBOUND_TOKEN_PARTS: number = 5

export const DASHBOARD_INBOUND_TOKEN_TIME: RegExp = /^\d{1,16}$/

export const DASHBOARD_INBOUND_GONE_STATUS: number = 410

export const DASHBOARD_INBOUND_MISSING_STATUS: number = 404

export const DASHBOARD_CONTENT_DISPOSITION_HEADER: string = 'content-disposition'

export const DASHBOARD_INBOUND_GONE_HEADERS: Record<string, string> = {
  'cache-control': 'no-store',
}

export const DASHBOARD_INBOUND_DOWNLOAD_HEADERS: Record<string, string> = {
  'cache-control': 'no-store',
  'content-security-policy': "default-src 'none'; sandbox",
  'x-content-type-options': 'nosniff',
}

export const DASHBOARD_INBOUND_TYPE_FALLBACK: string = 'application/octet-stream'

export const DASHBOARD_INBOUND_TYPE_PARAMETER: string = ';'

export const DASHBOARD_INBOUND_TYPE: RegExp =
  /^[a-z0-9][a-z0-9!#$&^_.+-]{0,126}\/[a-z0-9][a-z0-9!#$&^_.+-]{0,126}$/

export const DASHBOARD_INBOUND_NAME_FALLBACK: string = 'attachment'

export const DASHBOARD_INBOUND_NAME_MAX: number = 255

export const DASHBOARD_INBOUND_NAME_FILL: string = '_'

export const DASHBOARD_INBOUND_NAME_CONTROL: RegExp = /[\p{Cc}\p{Cf}]/gu

export const DASHBOARD_INBOUND_NAME_PATH: RegExp = /[\\/]/g

export const DASHBOARD_INBOUND_NAME_UNSAFE: RegExp = /[^\x20-\x7e]|["%]/g

export const DASHBOARD_INBOUND_NAME_RESERVED: RegExp = /['()*]/g

export const DASHBOARD_INBOUND_PERCENT: string = '%'

export const dashboardInboundDisposition = (plain: string, wide: string | null): string =>
  wide === null
    ? `attachment; filename="${plain}"`
    : `attachment; filename="${plain}"; filename*=UTF-8''${wide}`

export const DASHBOARD_INBOUND_USER_AGENT: string = 'file-copy/1'

export const DASHBOARD_INBOUND_REQUEST_HEADERS: Record<string, string> = {
  accept: '*/*',
  [DASHBOARD_USER_AGENT_HEADER]: DASHBOARD_INBOUND_USER_AGENT,
}

export const DASHBOARD_INBOUND_SAMPLE_ID: string = 'in_01'

export const DASHBOARD_INBOUND_SAMPLE_FILE_ID: string = 'att_01_0'
