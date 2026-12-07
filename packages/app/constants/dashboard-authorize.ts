import type {
  DashboardAuthorizeChoice,
  DashboardAuthorizeOutcomes,
} from '@/types/interfaces/dashboard-authorize'
import { DASHBOARD_KEY_ACCESS } from '@repo/api/constants/dashboard-sets'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'

export const DASHBOARD_AUTHORIZE_OUTCOMES: DashboardAuthorizeOutcomes = {
  ALLOWED: 'allowed',
  DENIED: 'denied',
}

export const DASHBOARD_AUTHORIZE_TITLE: string = 'Allow access'

export const DASHBOARD_AUTHORIZE_LOADING_TITLE: string = 'Checking the request'

export const DASHBOARD_AUTHORIZE_LOADING_DESCRIPTION: string = 'One moment.'

export const DASHBOARD_AUTHORIZE_BROKEN_TITLE: string = 'This request cannot be used'

export const DASHBOARD_AUTHORIZE_BROKEN_DESCRIPTION: string =
  'It is not valid, or it waited too long. Start again from the app that sent you here.'

export const DASHBOARD_AUTHORIZE_FRAMED: string =
  'For your safety this page only works in a tab of its own. Open it directly, not inside another site.'

export const DASHBOARD_AUTHORIZE_WORKSPACE_LABEL: string = 'Workspace'

export const DASHBOARD_AUTHORIZE_ACCESS_LABEL: string = 'What it may do'

export const DASHBOARD_AUTHORIZE_CHOICES: DashboardAuthorizeChoice[] = [
  {
    value: DASHBOARD_KEY_ACCESS.FULL,
    label: 'Everything',
    description: 'Send, read and change anything in this workspace.',
  },
  {
    value: DASHBOARD_KEY_ACCESS.SENDING,
    label: 'Send email only',
    description: 'Send email, and nothing else.',
  },
]

export const DASHBOARD_AUTHORIZE_ALLOW: string = 'Allow'

export const DASHBOARD_AUTHORIZE_DENY: string = 'Deny'

export const DASHBOARD_AUTHORIZE_NOT_ALLOWED: string =
  'Your role in this workspace cannot create API keys. Choose another workspace, or ask its owner.'

export const DASHBOARD_AUTHORIZE_FAILED: string = 'That did not go through. Try again.'

export const DASHBOARD_AUTHORIZE_DONE_TITLE: string = 'Access allowed'

export const DASHBOARD_AUTHORIZE_DENIED_TITLE: string = 'Access denied'

export const DASHBOARD_AUTHORIZE_FORBIDDEN_STATUS: number = 403

export const DASHBOARD_AUTHORIZE_CODE_STATUS: number = 422

export const DASHBOARD_AUTHORIZE_BUSY_STATUS: number = 429

export const DASHBOARD_AUTHORIZE_CODE_LABEL: string = 'Code from your authenticator app'

export const DASHBOARD_AUTHORIZE_CODE_PLACEHOLDER: string = '6 digits, or a backup code'

export const DASHBOARD_AUTHORIZE_CODE_HINT: string =
  'Your account asks for a code before a program can act. Its access lasts one hour.'

export const DASHBOARD_AUTHORIZE_CODE_NEEDED: string =
  'Enter a code from your authenticator app, or a backup code.'

export const DASHBOARD_AUTHORIZE_CODE_WRONG: string =
  'That code is not right. Check the app and try the next one.'

export const DASHBOARD_AUTHORIZE_CODE_BUSY: string =
  'Too many wrong codes. Wait a few minutes, then try again.'

export const dashboardAuthorizeHeading = (client: string): string =>
  `${client} wants to use ${PRODUCT_NAME}`

export const dashboardAuthorizeIntro = (host: string, local: boolean): string =>
  `${local ? 'It runs on this computer' : `It sends you back to ${host}`}. It gets an API key of its own, which you can revoke on the API keys page.`

export const dashboardAuthorizeNamed = (client: string, host: string): string =>
  `It calls itself ${client}, a name the program chose for itself. Allow it only if you trust ${host}.`

export const dashboardAuthorizeDone = (client: string): string =>
  `You can close this tab and go back to ${client}.`

export const dashboardAuthorizeDenied = (client: string): string =>
  `${client} gets no access. You can close this tab.`
