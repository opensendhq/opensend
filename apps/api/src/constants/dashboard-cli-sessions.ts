import { PRODUCT_SLUG } from '#api/constants/product-config'
import type {
  DashboardCliSession,
  DashboardCliSessionIds,
} from '#api/types/interfaces/dashboard-cli-sessions'

export const DASHBOARD_CLI_SESSIONS_FILE: string = 'site-cli-sessions.generated.ts'

export const DASHBOARD_CLI_SESSIONS_HEAD: string[] = [
  "import type { DashboardCliPrint } from '@repo/api/types/interfaces/dashboard-cli-sessions'",
  '',
  'export const SITE_CLI_SESSIONS: Record<string, DashboardCliPrint> = ',
]

export const DASHBOARD_CLI_SESSION_IDS: DashboardCliSessionIds = {
  DOMAINS: 'domains',
  BOUNCED: 'bounced',
  DRY_RUN: 'dry-run',
  TABLE: 'table',
  JSON: 'json',
  MISSING: 'missing',
  LOGS: 'logs',
  PROFILES: 'profiles',
  SWITCH: 'switch',
}

export const DASHBOARD_CLI_COLUMNS: number = 80

export const DASHBOARD_CLI_NARROW: number = 58

export const DASHBOARD_CLI_HOME_PREFIX: string = 'cli-sessions-'

export const DASHBOARD_CLI_REQUEST_ID: RegExp = /req_[0-9a-f]+/g

export const DASHBOARD_CLI_PRINTED_REQUEST_ID: string = 'req_5b21c0f0e6a94d37'

export const DASHBOARD_CLI_EXIT_ECHO: string = '; echo $?'

export const DASHBOARD_CLI_SERVER_URL: string = 'https://mail.example.com'

export const DASHBOARD_CLI_SIGN_INS: string[][] = [
  ['login', '--with-token', '--profile', 'server', '--api-url', DASHBOARD_CLI_SERVER_URL],
  ['login', '--with-token'],
]

export const DASHBOARD_CLI_SESSIONS: DashboardCliSession[] = [
  {
    id: DASHBOARD_CLI_SESSION_IDS.DOMAINS,
    typed: `${PRODUCT_SLUG} domains list`,
    columns: DASHBOARD_CLI_NARROW,
  },
  {
    id: DASHBOARD_CLI_SESSION_IDS.BOUNCED,
    typed: `${PRODUCT_SLUG} emails list --status bounced`,
    columns: DASHBOARD_CLI_NARROW,
  },
  {
    id: DASHBOARD_CLI_SESSION_IDS.DRY_RUN,
    typed: [
      `${PRODUCT_SLUG} emails send \\`,
      "  --from 'Acme <hello@mail.example.com>' \\",
      '  --to ada@example.com \\',
      "  --subject 'Your receipt' \\",
      "  --text 'Thanks for your order.' \\",
      '  --dry-run',
    ].join('\n'),
    columns: DASHBOARD_CLI_COLUMNS,
  },
  {
    id: DASHBOARD_CLI_SESSION_IDS.TABLE,
    typed: `${PRODUCT_SLUG} audiences list`,
    columns: DASHBOARD_CLI_NARROW,
  },
  {
    id: DASHBOARD_CLI_SESSION_IDS.JSON,
    typed: `${PRODUCT_SLUG} audiences list --limit 1 --json`,
    columns: DASHBOARD_CLI_COLUMNS,
  },
  {
    id: DASHBOARD_CLI_SESSION_IDS.MISSING,
    typed: `${PRODUCT_SLUG} domains get dom_99`,
    columns: DASHBOARD_CLI_NARROW,
    exit: true,
  },
  {
    id: DASHBOARD_CLI_SESSION_IDS.LOGS,
    typed: `${PRODUCT_SLUG} logs list --outcome client_error`,
    columns: DASHBOARD_CLI_COLUMNS,
  },
  {
    id: DASHBOARD_CLI_SESSION_IDS.PROFILES,
    typed: `${PRODUCT_SLUG} profile list`,
    columns: DASHBOARD_CLI_COLUMNS,
  },
  {
    id: DASHBOARD_CLI_SESSION_IDS.SWITCH,
    typed: `${PRODUCT_SLUG} profile use server`,
    columns: DASHBOARD_CLI_COLUMNS,
  },
]
