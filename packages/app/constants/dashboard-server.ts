import type {
  DashboardServerSendingChoice,
  DashboardServerSendingFields,
  DashboardServerSendingSecret,
  DashboardServerSendingTyped,
  DashboardServerWay,
} from '@/types/interfaces/dashboard-server'
import {
  AMAZON_NAME,
  AMAZON_SES_NAME,
  AMAZON_SES_REGIONS,
} from '@repo/api/constants/amazon-ses-names'
import {
  CLOUDFLARE_EMAIL_ACCOUNT_PERMISSIONS,
  CLOUDFLARE_EMAIL_NAME,
  CLOUDFLARE_EMAIL_ZONE_PERMISSIONS,
  CLOUDFLARE_NAME,
} from '@repo/api/constants/cloudflare-names'
import {
  DASHBOARD_CLOUDFLARE_TOKEN_PLACEHOLDER,
  DASHBOARD_OPEN_EMAIL_KEY_PLACEHOLDER,
  DASHBOARD_PLATFORM_KEY_PLACEHOLDER,
  DASHBOARD_SECRET_ACCESS_KEY_PLACEHOLDER,
} from '@/constants/dashboard-placeholders'
import type { AmazonSesRegion } from '@repo/api/types/interfaces/amazon-ses-names'
import type { DashboardServerSending } from '@repo/api/types/types/dashboard-host'
import { DASHBOARD_SERVER_SENDINGS } from '@repo/api/constants/dashboard-host'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'
import type { SearchSelectOption } from '@repo/ui/types/interfaces/ui'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import { APP_NAME } from '@repo/api/constants/app-config'
import { PRODUCT_ENGINE_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import type { Icon } from '@phosphor-icons/react'
import { DoorOpen } from '@phosphor-icons/react'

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
  m['dashboard.server.sendingDescription']({
    appName: APP_NAME,
    openEmailName: OPEN_EMAIL_NAME,
    cloudflareName: CLOUDFLARE_EMAIL_NAME,
    amazonSesName: AMAZON_SES_NAME,
  })

export const DASHBOARD_SERVER_SENDING_CHOICES = (): DashboardServerSendingChoice[] => [
  {
    value: DASHBOARD_SERVER_SENDINGS.ENGINE,
    label: PRODUCT_ENGINE_NAME,
    description: m['dashboard.server.sendingChoices.engine.description']({ appName: APP_NAME }),
  },
  {
    value: DASHBOARD_SERVER_SENDINGS.PLATFORM,
    label: APP_NAME,
    description: m['dashboard.server.sendingChoices.platform.description']({ appName: APP_NAME }),
  },
  {
    value: DASHBOARD_SERVER_SENDINGS.OPENEMAIL,
    label: OPEN_EMAIL_NAME,
    description: m['dashboard.server.sendingChoices.openemail.description']({
      name: OPEN_EMAIL_NAME,
    }),
  },
  {
    value: DASHBOARD_SERVER_SENDINGS.CLOUDFLARE,
    label: CLOUDFLARE_EMAIL_NAME,
    description: m['dashboard.server.sendingChoices.cloudflare.description']({
      name: CLOUDFLARE_NAME,
    }),
  },
  {
    value: DASHBOARD_SERVER_SENDINGS.SES,
    label: AMAZON_SES_NAME,
    description: m['dashboard.server.sendingChoices.ses.description']({ name: AMAZON_NAME }),
  },
]

export const DASHBOARD_SERVER_WAYS: Partial<Record<DashboardServerSending, DashboardServerWay>> = {
  [DASHBOARD_SERVER_SENDINGS.OPENEMAIL]: {
    name: OPEN_EMAIL_NAME,
    broadcasts: true,
    receives: true,
    receiver: OPEN_EMAIL_NAME,
    writer: null,
  },
  [DASHBOARD_SERVER_SENDINGS.CLOUDFLARE]: {
    name: CLOUDFLARE_EMAIL_NAME,
    broadcasts: false,
    receives: true,
    receiver: CLOUDFLARE_NAME,
    writer: CLOUDFLARE_NAME,
  },
  [DASHBOARD_SERVER_SENDINGS.SES]: {
    name: AMAZON_SES_NAME,
    broadcasts: true,
    receives: true,
    receiver: null,
    writer: null,
  },
}

export const DASHBOARD_SERVER_SENDING_RUNNING: Record<DashboardServerSending, () => string> = {
  [DASHBOARD_SERVER_SENDINGS.PLATFORM]: () =>
    m['dashboard.server.sendingRunning.platform']({ appName: APP_NAME }),
  [DASHBOARD_SERVER_SENDINGS.ENGINE]: () =>
    m['dashboard.server.sendingRunning.engine']({ engine: PRODUCT_ENGINE_NAME }),
  [DASHBOARD_SERVER_SENDINGS.OPENEMAIL]: () =>
    m['dashboard.server.sendingRunning.openemail']({ name: OPEN_EMAIL_NAME }),
  [DASHBOARD_SERVER_SENDINGS.CLOUDFLARE]: () =>
    m['dashboard.server.sendingRunning.cloudflare']({ name: CLOUDFLARE_EMAIL_NAME }),
  [DASHBOARD_SERVER_SENDINGS.SES]: () =>
    m['dashboard.server.sendingRunning.ses']({ name: AMAZON_SES_NAME }),
}

export const DASHBOARD_SERVER_SENDING_OFF = (): string => m['dashboard.server.sendingOff']()

export const dashboardServerSendingUnread = (way: DashboardServerSending): string =>
  m['dashboard.server.sendingUnread']({
    name: DASHBOARD_SERVER_SENDING_CHOICES().find(({ value }) => value === way)?.label ?? way,
  })

export const DASHBOARD_SERVER_SENDING_FROM_FILE = (): string =>
  m['dashboard.server.sendingFromFile']()

export const DASHBOARD_SERVER_SENDING_BY_DEFAULT = (): string =>
  m['dashboard.server.sendingByDefault']()

export const DASHBOARD_SERVER_SENDING_NO_ENGINE = (): string =>
  m['dashboard.server.sendingNoEngine']()

export const dashboardServerSendingLocked = (domains: number): string =>
  domains === 1
    ? m['dashboard.server.sendingLocked']()
    : m['dashboard.server.sendingLocked2']({ domains })

export const DASHBOARD_SERVER_SENDING_DROPS_LISTS = (): string =>
  m['dashboard.server.sendingDropsLists']({ name: AMAZON_NAME })

export const DASHBOARD_SERVER_SENDING_MAY_DROP_LISTS = (): string =>
  m['dashboard.server.sendingMayDropLists']({ name: AMAZON_NAME })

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

export const DASHBOARD_SERVER_SENDING_CLOUDFLARE_TOKEN_LABEL = (): string =>
  m['dashboard.server.sendingCloudflareTokenLabel']({ name: CLOUDFLARE_NAME })

export const DASHBOARD_SERVER_SENDING_CLOUDFLARE_TOKEN_MISSING = (): string =>
  m['dashboard.server.sendingCloudflareTokenMissing']()

export const DASHBOARD_SERVER_SENDING_CLOUDFLARE_TOKEN_REFUSED = (): string =>
  m['dashboard.server.sendingCloudflareTokenRefused']({ name: CLOUDFLARE_NAME })

export const DASHBOARD_SERVER_SENDING_CLOUDFLARE_TOKEN_NEEDS = (): string =>
  m['dashboard.server.sendingCloudflareTokenNeeds']({ name: CLOUDFLARE_NAME })

export const DASHBOARD_SERVER_SENDING_CLOUDFLARE_TOKEN_OPEN = (): string =>
  m['dashboard.server.sendingCloudflareTokenOpen']()

export const DASHBOARD_SERVER_SENDING_PERMISSION_JOIN: string = '\n'

export const DASHBOARD_SERVER_SENDING_PERMISSION_COLUMNS: number = 2

export const DASHBOARD_SERVER_SENDING_PERMISSIONS = (): PropertyListItem[] => [
  {
    id: 'zone',
    label: m['dashboard.server.sendingCloudflareTokenZone'](),
    value: CLOUDFLARE_EMAIL_ZONE_PERMISSIONS.join(DASHBOARD_SERVER_SENDING_PERMISSION_JOIN),
    whole: true,
  },
  {
    id: 'account',
    label: m['dashboard.server.sendingCloudflareTokenAccount'](),
    value: CLOUDFLARE_EMAIL_ACCOUNT_PERMISSIONS.join(DASHBOARD_SERVER_SENDING_PERMISSION_JOIN),
    whole: true,
  },
]

export const DASHBOARD_SERVER_SENDING_REGION_LABEL = (): string =>
  m['dashboard.server.sendingRegionLabel']()

export const DASHBOARD_SERVER_SENDING_REGION_PLACEHOLDER = (): string =>
  m['dashboard.server.sendingRegionPlaceholder']()

export const DASHBOARD_SERVER_REGION_NOTE_JOIN: string = '. '

const regionNotesOf = ({ isOffAtFirst, receives }: AmazonSesRegion): string =>
  [
    receives ? '' : m['dashboard.server.sendingRegionOnlySends'](),
    isOffAtFirst ? m['dashboard.server.sendingRegionOff']() : '',
  ]
    .filter(Boolean)
    .join(DASHBOARD_SERVER_REGION_NOTE_JOIN)

export const DASHBOARD_SERVER_SENDING_REGIONS = (): SearchSelectOption[] =>
  AMAZON_SES_REGIONS.map((region) => {
    const notes = regionNotesOf(region)
    return {
      value: region.id,
      label: region.name,
      hint: region.id,
      ...(notes ? { description: notes } : {}),
    }
  })

export const DASHBOARD_SERVER_SENDING_ACCESS_KEY_ID_LABEL = (): string =>
  m['dashboard.server.sendingAccessKeyIdLabel']()

export const DASHBOARD_SERVER_SENDING_SECRET_ACCESS_KEY_LABEL = (): string =>
  m['dashboard.server.sendingSecretAccessKeyLabel']()

export const DASHBOARD_SERVER_SENDING_ACCESS_KEY_MISSING = (): string =>
  m['dashboard.server.sendingAccessKeyMissing']()

export const DASHBOARD_SERVER_SENDING_ACCESS_KEY_REFUSED = (): string =>
  m['dashboard.server.sendingAccessKeyRefused']({ name: AMAZON_NAME })

export const DASHBOARD_SERVER_SENDING_POLICY_NEEDS = (): string =>
  m['dashboard.server.sendingPolicyNeeds']()

export const DASHBOARD_SERVER_SENDING_POLICY_OPEN = (): string =>
  m['dashboard.server.sendingPolicyOpen']()

export const DASHBOARD_SERVER_SENDING_POLICY_CAPTION = (): string =>
  m['dashboard.server.sendingPolicyCaption']()

export const DASHBOARD_SERVER_SENDING_POLICY_COPY = (): string =>
  m['dashboard.server.sendingPolicyCopy']()

export const DASHBOARD_SERVER_SENDING_NOTHING_TYPED: DashboardServerSendingTyped = {
  key: '',
  accessKeyId: '',
  region: '',
}

export const DASHBOARD_SERVER_SENDING_FIELDS: DashboardServerSendingFields = {
  PLATFORM_KEY: 'platformKey',
  OPEN_EMAIL_KEY: 'openEmailKey',
  CLOUDFLARE_TOKEN: 'cloudflareToken',
  AMAZON_SES_KEY: 'amazonSesKey',
}

export const DASHBOARD_SERVER_SENDING_SECRETS: Partial<
  Record<DashboardServerSending, DashboardServerSendingSecret>
> = {
  [DASHBOARD_SERVER_SENDINGS.PLATFORM]: {
    field: DASHBOARD_SERVER_SENDING_FIELDS.PLATFORM_KEY,
    name: 'platform-key',
    label: DASHBOARD_SERVER_SENDING_KEY_LABEL,
    placeholder: DASHBOARD_PLATFORM_KEY_PLACEHOLDER,
    missing: DASHBOARD_SERVER_SENDING_KEY_MISSING,
    refused: DASHBOARD_SERVER_SENDING_KEY_REFUSED,
    saved: ({ key }) => key,
    sent: ({ key }) => (key ? { platformKey: key } : null),
  },
  [DASHBOARD_SERVER_SENDINGS.OPENEMAIL]: {
    field: DASHBOARD_SERVER_SENDING_FIELDS.OPEN_EMAIL_KEY,
    name: 'open-email-key',
    label: DASHBOARD_SERVER_SENDING_OPEN_EMAIL_KEY_LABEL,
    placeholder: DASHBOARD_OPEN_EMAIL_KEY_PLACEHOLDER,
    missing: DASHBOARD_SERVER_SENDING_KEY_MISSING,
    refused: DASHBOARD_SERVER_SENDING_OPEN_EMAIL_KEY_REFUSED,
    saved: ({ openEmailKey }) => openEmailKey,
    sent: ({ key }) => (key ? { openEmailKey: key } : null),
  },
  [DASHBOARD_SERVER_SENDINGS.CLOUDFLARE]: {
    field: DASHBOARD_SERVER_SENDING_FIELDS.CLOUDFLARE_TOKEN,
    name: 'cloudflare-token',
    label: DASHBOARD_SERVER_SENDING_CLOUDFLARE_TOKEN_LABEL,
    placeholder: DASHBOARD_CLOUDFLARE_TOKEN_PLACEHOLDER,
    missing: DASHBOARD_SERVER_SENDING_CLOUDFLARE_TOKEN_MISSING,
    refused: DASHBOARD_SERVER_SENDING_CLOUDFLARE_TOKEN_REFUSED,
    saved: ({ cloudflareToken }) => cloudflareToken,
    sent: ({ key }) => (key ? { cloudflareToken: key } : null),
  },
  [DASHBOARD_SERVER_SENDINGS.SES]: {
    field: DASHBOARD_SERVER_SENDING_FIELDS.AMAZON_SES_KEY,
    name: 'secret-access-key',
    label: DASHBOARD_SERVER_SENDING_SECRET_ACCESS_KEY_LABEL,
    placeholder: DASHBOARD_SECRET_ACCESS_KEY_PLACEHOLDER,
    missing: DASHBOARD_SERVER_SENDING_ACCESS_KEY_MISSING,
    refused: DASHBOARD_SERVER_SENDING_ACCESS_KEY_REFUSED,
    saved: ({ amazonSesKey }) => amazonSesKey,
    sent: ({ key, accessKeyId, region }) =>
      key && accessKeyId && region
        ? { amazonSesKey: { region, accessKeyId, secretAccessKey: key } }
        : null,
  },
}

export const DASHBOARD_SERVER_SENDING_SAVE = (): string => m['common.actions.save']()

export const DASHBOARD_SERVER_SENDING_FAILED = (): string => m['dashboard.server.sendingFailed']()

export const DASHBOARD_SERVER_SENDING_SAVED_TITLE = (): string =>
  m['dashboard.server.sendingSavedTitle']()

export const DASHBOARD_SERVER_SENDING_SAVED_DESCRIPTION = (): string =>
  m['dashboard.server.sendingSavedDescription']()

export const DASHBOARD_SERVER_SENDING_KEPT_DESCRIPTION = (): string =>
  m['dashboard.server.sendingKeptDescription']()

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
