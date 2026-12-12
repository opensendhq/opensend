import type { DashboardServerSendingChoice } from '@/types/interfaces/dashboard-server'
import { DoorOpen } from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'
import { APP_NAME } from '@repo/api/constants/app-config'
import { DASHBOARD_SERVER_SENDINGS } from '@repo/api/constants/dashboard-host'
import type { DashboardServerSending } from '@repo/api/types/types/dashboard-host'

export const DASHBOARD_SERVER_TAB_LABEL: string = 'Server'

export const DASHBOARD_SERVER_NOT_OWNER: string =
  'Only the owner of this server changes these settings.'

export const DASHBOARD_SERVER_ERROR_TITLE: string = 'Server settings did not load'

export const DASHBOARD_SERVER_ERROR_DESCRIPTION: string = 'Check the connection, then try again.'

export const DASHBOARD_SERVER_RETRY: string = 'Try again'

export const DASHBOARD_SERVER_SIGN_UPS_TITLE: string = 'Who gets in'

export const DASHBOARD_SERVER_SIGN_UPS_ICON: Icon = DoorOpen

export const DASHBOARD_SERVER_SENDING_BODY_CLASS: string = 'px-5 py-4'

export const DASHBOARD_SERVER_SENDING_FORM_CLASS: string = 'flex flex-col gap-3'

export const DASHBOARD_SERVER_SENDING_SAVE_CLASS: string = 'self-start'

export const DASHBOARD_SERVER_SIGN_UPS_LABEL: string = 'Open sign-ups'

export const DASHBOARD_SERVER_SIGN_UPS_HINT: string =
  'On: anybody who reaches this address can make an account and a workspace of their own. Off: people come in by invitation only.'

export const DASHBOARD_SERVER_SIGN_UPS_FAILED: string = 'Sign-ups not changed'

export const DASHBOARD_SERVER_NO_WAY_IN: string =
  'A new person signs in with an emailed code, with Google or with GitHub, and this server offers none of them yet. Until it sends mail, people get in by invitation only.'

export const DASHBOARD_SERVER_OPENED_TITLE: string = 'Sign-ups opened'

export const DASHBOARD_SERVER_OPENED_DESCRIPTION: string =
  'Anybody who reaches this address can make an account now.'

export const DASHBOARD_SERVER_CLOSED_TITLE: string = 'Sign-ups closed'

export const DASHBOARD_SERVER_CLOSED_DESCRIPTION: string =
  'New people come in by invitation only. Everyone who has an account keeps it.'

export const DASHBOARD_SERVER_LIMITS_TITLE: string = 'Limits for each workspace'

export const DASHBOARD_SERVER_LIMITS_DESCRIPTION: string =
  'What every workspace on this server may use. An empty field means no limit.'

export const DASHBOARD_SERVER_LIMIT_PLACEHOLDER: string = 'No limit'

export const DASHBOARD_SERVER_LIMIT_HINTS: Record<string, string> = {
  transactional:
    'Emails a workspace sends in a month through the API and its automations. Sending stops at the limit.',
  marketing: 'Emails a workspace sends in a month as broadcasts. A broadcast waits at the limit.',
  contacts: 'Contacts a workspace holds. No more can be added at the limit.',
  domains: 'Domains a workspace adds.',
  members: 'People in a workspace, waiting invitations included.',
}

export const DASHBOARD_SERVER_LIMITS_SAVE: string = 'Save limits'

export const DASHBOARD_SERVER_LIMITS_FAILED: string = 'Limits not saved'

export const DASHBOARD_SERVER_LIMITS_SAVED_TITLE: string = 'Limits saved'

export const DASHBOARD_SERVER_LIMITS_SAVED_DESCRIPTION: string =
  'Every workspace on this server has them now, the ones that exist already included.'

export const DASHBOARD_SERVER_NOT_DIGIT: RegExp = /\D/g

export const DASHBOARD_SERVER_LIMIT_DIGITS: number = 15

export const dashboardServerLimitLabel = (label: string): string => `${label}: limit`

export const dashboardServerLimitValue = (limit: number | null): string =>
  limit === null ? '' : String(limit)

export const DASHBOARD_SERVER_SENDING_TITLE: string = 'How this server sends'

export const DASHBOARD_SERVER_SENDING_DESCRIPTION: string = `Through ${APP_NAME} with a key, or with the engine on this server.`

export const DASHBOARD_SERVER_SENDING_CHOICES: DashboardServerSendingChoice[] = [
  {
    value: DASHBOARD_SERVER_SENDINGS.PLATFORM,
    label: APP_NAME,
    description: `${APP_NAME} delivers the mail. This server holds one of its API keys.`,
  },
  {
    value: DASHBOARD_SERVER_SENDINGS.ENGINE,
    label: `${APP_NAME} Engine`,
    description:
      'This server delivers the mail itself. It needs port 25 open both ways and DNS records of its own.',
  },
]

export const DASHBOARD_SERVER_SENDING_RUNNING: Record<DashboardServerSending, string> = {
  [DASHBOARD_SERVER_SENDINGS.PLATFORM]: `Set to send through ${APP_NAME}.`,
  [DASHBOARD_SERVER_SENDINGS.ENGINE]: 'The engine is running on this server.',
}

export const DASHBOARD_SERVER_SENDING_OFF: string =
  'This server cannot send yet. Choose how it sends, then add a domain.'

export const DASHBOARD_SERVER_SENDING_FROM_FILE: string =
  'This comes from the settings the server started with. A choice saved here replaces it.'

export const DASHBOARD_SERVER_SENDING_NO_ENGINE: string = 'The engine is not installed on this server.'

export const dashboardServerSendingLocked = (domains: number): string =>
  domains === 1
    ? 'This server has 1 domain, registered with the way it sends now. Remove it to change the way.'
    : `This server has ${domains} domains, registered with the way it sends now. Remove them to change the way.`

export const DASHBOARD_SERVER_SENDING_KEY_LABEL: string = `${APP_NAME} API key`

export const DASHBOARD_SERVER_SENDING_KEY_NEW: string = 'Kept sealed on this server.'

export const DASHBOARD_SERVER_SENDING_KEY_SAVED: string = 'A key is saved. Type another to replace it.'

export const DASHBOARD_SERVER_SENDING_KEY_MISSING: string = 'Enter the API key.'

export const DASHBOARD_SERVER_SENDING_KEY_REFUSED: string = `${APP_NAME} did not accept this key. Check that it is whole and still active.`

export const DASHBOARD_SERVER_SENDING_SAVE: string = 'Save'

export const DASHBOARD_SERVER_SENDING_FAILED: string = 'Sending not saved'

export const DASHBOARD_SERVER_SENDING_SAVED_TITLE: string = 'Sending saved'

export const DASHBOARD_SERVER_SENDING_SAVED_DESCRIPTION: string =
  'The server sends this way from now on. Add a domain to start sending.'

export const DASHBOARD_SERVER_SENDING_ERROR_TITLE: string = 'How the server sends did not load'

export const DASHBOARD_SERVER_SMTP_TITLE: string = 'SMTP'

export const DASHBOARD_SERVER_SMTP_DESCRIPTION: string = 'For programs that send over SMTP.'

export const DASHBOARD_SERVER_SMTP_BODY_CLASS: string = 'flex flex-col gap-4 px-5 py-4'

export const DASHBOARD_SERVER_SMTP_OFF: string =
  'SMTP is off on this server. Set SERVER_SMTP_PORT, with its certificate and key, then restart it.'

export const DASHBOARD_SERVER_SMTP_NOTE: string =
  'The port with TLS speaks it from the first byte: STARTTLS is not offered. The port without TLS takes a sign-in only from this machine or a trusted proxy.'

export const DASHBOARD_SERVER_SMTP_HOST: string = 'Server'

export const DASHBOARD_SERVER_SMTP_PORT: string = 'Port with TLS'

export const DASHBOARD_SERVER_SMTP_PLAIN: string = 'Port without TLS'

export const DASHBOARD_SERVER_SMTP_USER: string = 'User name'

export const DASHBOARD_SERVER_SMTP_PASSWORD: string = 'Password'

export const DASHBOARD_SERVER_SMTP_PASSWORD_VALUE: string = 'An API key of the workspace'

export const DASHBOARD_SERVER_SMTP_COLUMNS: number = 2

export const dashboardServerSmtpAddress = (host: string, port: number): string => `${host}:${port}`
