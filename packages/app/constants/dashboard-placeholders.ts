import { APP_KEY_PREFIX } from '@repo/api/constants/app-config'
import { OPEN_EMAIL_KEY_PREFIX } from '@repo/api/constants/open-email'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_PASSWORD_PLACEHOLDER = (): string => m['common.forms.passwordPlaceholder']()

export const DASHBOARD_PERSON_NAME_PLACEHOLDER = (): string =>
  m['dashboard.placeholders.personName']()

export const DASHBOARD_EMAIL_PLACEHOLDER = (): string => m['dashboard.placeholders.email']()

export const DASHBOARD_LINK_PLACEHOLDER = (): string => m['dashboard.placeholders.link']()

export const DASHBOARD_BILLING_EMAIL_PLACEHOLDER = (): string =>
  m['dashboard.placeholders.billingEmail']()

export const DASHBOARD_COMPANY_PLACEHOLDER = (): string => m['dashboard.placeholders.company']()

export const DASHBOARD_SETUP_CODE_PLACEHOLDER = (): string =>
  m['dashboard.placeholders.setupCode']()

export const DASHBOARD_EMAIL_CODE_PLACEHOLDER = (): string =>
  m['dashboard.placeholders.emailCode']()

export const DASHBOARD_SECOND_STEP_PLACEHOLDER = (): string =>
  m['dashboard.authorize.codePlaceholder']()

export const DASHBOARD_PLATFORM_KEY_PLACEHOLDER = (): string =>
  m['dashboard.placeholders.platformKey']({ prefix: APP_KEY_PREFIX })

export const DASHBOARD_OPEN_EMAIL_KEY_PLACEHOLDER = (): string =>
  m['dashboard.placeholders.platformKey']({ prefix: OPEN_EMAIL_KEY_PREFIX })

export const DASHBOARD_CLOUDFLARE_TOKEN_PLACEHOLDER = (): string =>
  m['dashboard.placeholders.cloudflareToken']()

export const DASHBOARD_ACCESS_KEY_ID_PLACEHOLDER = (): string =>
  m['dashboard.placeholders.accessKeyId']()

export const DASHBOARD_SECRET_ACCESS_KEY_PLACEHOLDER = (): string =>
  m['dashboard.placeholders.secretAccessKey']()

export const DASHBOARD_UNSUBSCRIBE_TITLE_PLACEHOLDER = (): string =>
  m['dashboard.placeholders.unsubscribeTitle']()

export const DASHBOARD_UNSUBSCRIBE_MESSAGE_PLACEHOLDER = (): string =>
  m['dashboard.placeholders.unsubscribeMessage']()

export const DASHBOARD_UNSUBSCRIBE_BUTTON_PLACEHOLDER = (): string =>
  m['dashboard.placeholders.unsubscribeButton']()

export const DASHBOARD_BLOCK_TEXT_PLACEHOLDER = (): string =>
  m['dashboard.placeholders.blockText']()

export const DASHBOARD_AUTOMATION_NAME_PLACEHOLDER = (): string =>
  m['dashboard.placeholders.automationName']()

export const DASHBOARD_AUTOMATION_DESCRIPTION_PLACEHOLDER = (): string =>
  m['dashboard.placeholders.automationDescription']()

export const DASHBOARD_REENTRY_DAYS_PLACEHOLDER = (): string =>
  m['dashboard.placeholders.reentryDays']()

export const DASHBOARD_CAP_EMAILS_PLACEHOLDER = (): string =>
  m['dashboard.placeholders.capEmails']()

export const DASHBOARD_CAP_WITHIN_PLACEHOLDER = (): string =>
  m['dashboard.placeholders.capWithin']()
