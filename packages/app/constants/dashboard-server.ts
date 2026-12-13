import type {
  DashboardServerSendingChoice,
  DashboardServerSendingSoon,
} from '@/types/interfaces/dashboard-server'
import { DoorOpen, PaperPlaneTilt } from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'
import { APP_NAME } from '@repo/api/constants/app-config'
import { DASHBOARD_SERVER_SENDINGS } from '@repo/api/constants/dashboard-host'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import type { DashboardServerSending } from '@repo/api/types/types/dashboard-host'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_SERVER_TAB_LABEL = (): string => m['dashboard.server.tabLabel']()

export const DASHBOARD_SERVER_NOT_OWNER = (): string => m['dashboard.server.notOwner']()

export const DASHBOARD_SERVER_ERROR_TITLE = (): string => m['dashboard.server.errorTitle']()

export const DASHBOARD_SERVER_ERROR_DESCRIPTION = (): string =>
  m['dashboard.server.errorDescription']()

export const DASHBOARD_SERVER_RETRY = (): string => m['dashboard.server.retry']()

export const DASHBOARD_SERVER_SIGN_UPS_TITLE = (): string => m['dashboard.server.signUpsTitle']()

export const DASHBOARD_SERVER_SIGN_UPS_ICON: Icon = DoorOpen

export const DASHBOARD_SERVER_SENDING_BODY_CLASS: string = 'px-5 py-4'

export const DASHBOARD_SERVER_SENDING_FORM_CLASS: string = 'flex flex-col gap-3'

export const DASHBOARD_SERVER_SENDING_SAVE_CLASS: string = 'self-start'

export const DASHBOARD_SERVER_SIGN_UPS_LABEL = (): string => m['dashboard.server.signUpsLabel']()

export const DASHBOARD_SERVER_SIGN_UPS_HINT = (): string => m['dashboard.server.signUpsHint']()

export const DASHBOARD_SERVER_SIGN_UPS_FAILED = (): string => m['dashboard.server.signUpsFailed']()

export const DASHBOARD_SERVER_NO_WAY_IN = (): string => m['dashboard.server.noWayIn']()

export const DASHBOARD_SERVER_OPENED_TITLE = (): string => m['dashboard.server.openedTitle']()

export const DASHBOARD_SERVER_OPENED_DESCRIPTION = (): string =>
  m['dashboard.server.openedDescription']()

export const DASHBOARD_SERVER_CLOSED_TITLE = (): string => m['dashboard.server.closedTitle']()

export const DASHBOARD_SERVER_CLOSED_DESCRIPTION = (): string =>
  m['dashboard.server.closedDescription']()

export const DASHBOARD_SERVER_LIMITS_TITLE = (): string => m['dashboard.server.limitsTitle']()

export const DASHBOARD_SERVER_LIMITS_DESCRIPTION = (): string =>
  m['dashboard.server.limitsDescription']()

export const DASHBOARD_SERVER_LIMIT_PLACEHOLDER = (): string =>
  m['dashboard.server.limitPlaceholder']()

export const DASHBOARD_SERVER_LIMIT_HINTS: Record<string, () => string> = {
  transactional: () => m['dashboard.server.limitHints.transactional'](),
  marketing: () => m['dashboard.server.limitHints.marketing'](),
  contacts: () => m['dashboard.server.limitHints.contacts'](),
  domains: () => m['dashboard.server.limitHints.domains'](),
  members: () => m['dashboard.server.limitHints.members'](),
}

export const DASHBOARD_SERVER_LIMITS_SAVE = (): string => m['dashboard.server.limitsSave']()

export const DASHBOARD_SERVER_LIMITS_FAILED = (): string => m['dashboard.server.limitsFailed']()

export const DASHBOARD_SERVER_LIMITS_SAVED_TITLE = (): string =>
  m['dashboard.server.limitsSavedTitle']()

export const DASHBOARD_SERVER_LIMITS_SAVED_DESCRIPTION = (): string =>
  m['dashboard.server.limitsSavedDescription']()

export const DASHBOARD_SERVER_NOT_DIGIT: RegExp = /\D/g

export const DASHBOARD_SERVER_LIMIT_DIGITS: number = 15

export const dashboardServerLimitLabel = (label: string): string =>
  m['dashboard.server.limitLabel']({ label })

export const dashboardServerLimitValue = (limit: number | null): string =>
  limit === null ? '' : String(limit)

export const DASHBOARD_SERVER_SENDING_TITLE = (): string => m['dashboard.server.sendingTitle']()

export const DASHBOARD_SERVER_SENDING_DESCRIPTION = (): string =>
  m['dashboard.server.sendingDescription']({ appName: APP_NAME, openEmailName: OPEN_EMAIL_NAME })

export const DASHBOARD_SERVER_SENDING_CHOICES = (): DashboardServerSendingChoice[] => [
  {
    value: DASHBOARD_SERVER_SENDINGS.PLATFORM,
    label: APP_NAME,
    description: m['dashboard.server.sendingChoices.platform.description']({ appName: APP_NAME }),
  },
  {
    value: DASHBOARD_SERVER_SENDINGS.ENGINE,
    label: m['dashboard.server.sendingChoices.engine.label']({ appName: APP_NAME }),
    description: m['dashboard.server.sendingChoices.engine.description'](),
  },
  {
    value: DASHBOARD_SERVER_SENDINGS.OPENEMAIL,
    label: OPEN_EMAIL_NAME,
    description: m['dashboard.server.sendingChoices.openemail.description']({
      name: OPEN_EMAIL_NAME,
    }),
    icon: PaperPlaneTilt,
  },
]

export const DASHBOARD_SERVER_CLOUDFLARE_NAME: string = 'Cloudflare Email Service'

export const DASHBOARD_SERVER_SENDING_SOON = (): DashboardServerSendingSoon[] => [
  {
    id: 'cloudflare',
    label: DASHBOARD_SERVER_CLOUDFLARE_NAME,
    description: m['dashboard.server.sendingSoon'](),
    mark: 'cloudflare',
  },
]

export const DASHBOARD_SERVER_SENDING_RUNNING: Record<DashboardServerSending, () => string> = {
  [DASHBOARD_SERVER_SENDINGS.PLATFORM]: () =>
    m['dashboard.server.sendingRunning.platform']({ appName: APP_NAME }),
  [DASHBOARD_SERVER_SENDINGS.ENGINE]: () => m['dashboard.server.sendingRunning.engine'](),
  [DASHBOARD_SERVER_SENDINGS.OPENEMAIL]: () =>
    m['dashboard.server.sendingRunning.openemail']({ name: OPEN_EMAIL_NAME }),
}

export const DASHBOARD_SERVER_SENDING_OFF = (): string => m['dashboard.server.sendingOff']()

export const DASHBOARD_SERVER_SENDING_FROM_FILE = (): string =>
  m['dashboard.server.sendingFromFile']()

export const DASHBOARD_SERVER_SENDING_NO_ENGINE = (): string =>
  m['dashboard.server.sendingNoEngine']()

export const dashboardServerSendingLocked = (domains: number): string =>
  domains === 1
    ? m['dashboard.server.sendingLocked']()
    : m['dashboard.server.sendingLocked2']({ domains })

export const DASHBOARD_SERVER_SENDING_KEY_LABEL = (): string =>
  m['dashboard.server.sendingKeyLabel']({ appName: APP_NAME })

export const DASHBOARD_SERVER_SENDING_KEY_NEW = (): string => m['dashboard.server.sendingKeyNew']()

export const DASHBOARD_SERVER_SENDING_KEY_SAVED = (): string =>
  m['dashboard.server.sendingKeySaved']()

export const DASHBOARD_SERVER_SENDING_KEY_MISSING = (): string =>
  m['dashboard.server.sendingKeyMissing']()

export const DASHBOARD_SERVER_SENDING_KEY_REFUSED = (): string =>
  m['dashboard.server.sendingKeyRefused']({ appName: APP_NAME })

export const DASHBOARD_SERVER_SENDING_OPEN_EMAIL_KEY_LABEL = (): string =>
  m['dashboard.server.sendingOpenEmailKeyLabel']({ name: OPEN_EMAIL_NAME })

export const DASHBOARD_SERVER_SENDING_OPEN_EMAIL_KEY_REFUSED = (): string =>
  m['dashboard.server.sendingOpenEmailKeyRefused']({ name: OPEN_EMAIL_NAME })

export const DASHBOARD_SERVER_SENDING_SAVE = (): string => m['common.actions.save']()

export const DASHBOARD_SERVER_SENDING_FAILED = (): string => m['dashboard.server.sendingFailed']()

export const DASHBOARD_SERVER_SENDING_SAVED_TITLE = (): string =>
  m['dashboard.server.sendingSavedTitle']()

export const DASHBOARD_SERVER_SENDING_SAVED_DESCRIPTION = (): string =>
  m['dashboard.server.sendingSavedDescription']()

export const DASHBOARD_SERVER_SENDING_ERROR_TITLE = (): string =>
  m['dashboard.server.sendingErrorTitle']()

export const DASHBOARD_SERVER_SMTP_TITLE = (): string => m['dashboard.server.smtpTitle']()

export const DASHBOARD_SERVER_SMTP_DESCRIPTION = (): string =>
  m['dashboard.server.smtpDescription']()

export const DASHBOARD_SERVER_SMTP_BODY_CLASS: string = 'flex flex-col gap-4 px-5 py-4'

export const DASHBOARD_SERVER_SMTP_OFF = (): string => m['dashboard.server.smtpOff']()

export const DASHBOARD_SERVER_SMTP_NOTE = (): string => m['dashboard.server.smtpNote']()

export const DASHBOARD_SERVER_SMTP_HOST = (): string => m['dashboard.server.smtpHost']()

export const DASHBOARD_SERVER_SMTP_PORT = (): string => m['dashboard.server.smtpPort']()

export const DASHBOARD_SERVER_SMTP_PLAIN = (): string => m['dashboard.server.smtpPlain']()

export const DASHBOARD_SERVER_SMTP_USER = (): string => m['dashboard.server.smtpUser']()

export const DASHBOARD_SERVER_SMTP_PASSWORD = (): string => m['dashboard.server.smtpPassword']()

export const DASHBOARD_SERVER_SMTP_PASSWORD_VALUE = (): string =>
  m['dashboard.server.smtpPasswordValue']()

export const DASHBOARD_SERVER_SMTP_COLUMNS: number = 2

export const dashboardServerSmtpAddress = (host: string, port: number): string => `${host}:${port}`
