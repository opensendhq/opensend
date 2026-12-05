export const DASHBOARD_SERVER_TAB_LABEL: string = 'Server'

export const DASHBOARD_SERVER_NOT_OWNER: string =
  'Only the owner of this server changes these settings.'

export const DASHBOARD_SERVER_ERROR_TITLE: string = 'Server settings did not load'

export const DASHBOARD_SERVER_ERROR_DESCRIPTION: string = 'Check the connection, then try again.'

export const DASHBOARD_SERVER_RETRY: string = 'Try again'

export const DASHBOARD_SERVER_SIGN_UPS_TITLE: string = 'Who gets in'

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
