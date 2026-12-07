import type {
  DashboardSignInProviderEntry,
  DashboardSignInSteps,
} from '@/types/interfaces/dashboard-sign-in'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DASHBOARD_AUTH_PROVIDER_IDS } from '@repo/api/constants/dashboard-sets'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import type { DashboardInvitationDetails } from '@repo/api/types/interfaces/dashboard'

export const DASHBOARD_SIGN_IN_STEPS: DashboardSignInSteps = {
  EMAIL: 'email',
  CODE: 'code',
  SECOND: 'second',
}

export const DASHBOARD_SIGN_IN_TITLE: string = 'Sign in or sign up'

export const DASHBOARD_SIGN_IN_HEADING: string = 'Sign in or create an account'

export const DASHBOARD_SIGN_IN_PASSWORD_HEADING: string = `Sign in to ${PRODUCT_NAME}`

export const DASHBOARD_SIGN_IN_DESCRIPTION: string =
  'Use Google, GitHub or your email. A new address gets a workspace of its own.'

export const DASHBOARD_SIGN_IN_CODE_TITLE: string = 'Enter the code'

export const DASHBOARD_SIGN_IN_SECOND_TITLE: string = 'Two-factor authentication'

export const dashboardSignInSecondDescription = (account: string): string =>
  account
    ? `Enter the code from your authenticator app for ${account}.`
    : 'Enter the code from your authenticator app.'

export const dashboardSignInBackupDescription = (account: string): string =>
  account ? `Enter one of the backup codes of ${account}.` : 'Enter one of your backup codes.'

export const DASHBOARD_SIGN_IN_SECOND_LABEL: string = 'Code from your authenticator app'

export const DASHBOARD_SIGN_IN_BACKUP_LABEL: string = 'Backup code'

export const DASHBOARD_SIGN_IN_BACKUP_PLACEHOLDER: string = 'xxxxx-xxxxx'

export const DASHBOARD_SIGN_IN_USE_BACKUP: string = 'Use a backup code'

export const DASHBOARD_SIGN_IN_USE_APP: string = 'Use the app instead'

export const DASHBOARD_SIGN_IN_ANOTHER_ACCOUNT: string = 'Another account'

export const DASHBOARD_SIGN_IN_SECOND_EXPIRED: string = 'That sign-in took too long. Start again.'

export const DASHBOARD_SIGN_IN_EXPIRED_REFUSALS: string[] = ['two_factor_expired', '401']

export const DASHBOARD_SIGN_IN_LOST: string =
  'No app and no backup code left? Only support can turn two-factor authentication off for you.'

export const DASHBOARD_SIGN_IN_CHECKING_TITLE: string = 'One moment'

export const DASHBOARD_SIGN_IN_CHECKING_DESCRIPTION: string = 'Checking where your sign-in stands.'

export const DASHBOARD_SIGN_IN_PROVIDERS: DashboardSignInProviderEntry[] = [
  {
    id: DASHBOARD_AUTH_PROVIDER_IDS.GOOGLE,
    label: 'Continue with Google',
    off: 'Google sign-in is not connected yet.',
  },
  {
    id: DASHBOARD_AUTH_PROVIDER_IDS.GITHUB,
    label: 'Continue with GitHub',
    off: 'GitHub sign-in is not connected yet.',
  },
]

export const DASHBOARD_SIGN_IN_ENTER_KEY: string = 'enter'

export const DASHBOARD_SIGN_IN_NEXT_PARAM: string = 'next'

export const DASHBOARD_SIGN_IN_ERROR_PARAM: string = 'error'

export const DASHBOARD_SIGN_IN_RESEND_SECONDS: number = 30

export const DASHBOARD_SIGN_IN_SECOND_MS: number = 1000

export const DASHBOARD_SIGN_IN_STATUS_RETRIES: number = 2

export const DASHBOARD_SIGN_IN_CODE_LENGTH: number = 6

export const DASHBOARD_SIGN_IN_INTERNAL: RegExp = /^\/dashboard(\/|\?|$)/

export const DASHBOARD_SIGN_IN_HOME: string = APP_PATHS.DASHBOARD

export const DASHBOARD_SIGN_IN_ERRORS: Record<string, string> = {
  state_mismatch: 'That sign-in was started in another window or has expired. Start again here.',
  please_restart_the_process: 'That sign-in took too long. Start again.',
  account_not_linked:
    'That account has no verified email address, so it cannot be used to sign in.',
  email_unverified:
    'That account has no verified email address, so it cannot be used to sign in.',
  access_denied: 'You did not allow the sign-in. Nothing was changed.',
}

export const DASHBOARD_SIGN_IN_FAILED: string = 'Signing in did not work. Try again.'

export const DASHBOARD_SIGN_IN_BAD_EMAIL: string =
  'Enter a full email address, like name@example.com.'

export const DASHBOARD_SIGN_IN_BAD_PASSWORD: string =
  'That address and password do not match.'

export const DASHBOARD_SIGN_IN_NO_PASSWORD: string = 'Enter your password.'

export const DASHBOARD_SIGN_IN_PASSWORD_LABEL: string = 'Password'

export const DASHBOARD_SIGN_IN_PASSWORD_DESCRIPTION: string = 'Use your email and password.'

export const DASHBOARD_SIGN_IN_PASSWORD_ACTION: string = 'Sign in'

export const DASHBOARD_SIGN_IN_CODE_INSTEAD: string = 'Email me a code instead'

export const DASHBOARD_SIGN_IN_BAD_CODE: string =
  'That code is not right, or it has expired. Check it, or ask for a new one.'

export const DASHBOARD_SIGN_IN_TOO_MANY: string =
  'Too many tries. Wait a few minutes, then ask for a new code.'

export const DASHBOARD_SIGN_IN_NOT_SENT: string =
  'The code could not be sent. Try again in a moment.'

export const DASHBOARD_SIGN_IN_BOT_SLOW: string =
  'The check that you are a person is taking long. Try again in a moment.'

export const DASHBOARD_SIGN_IN_BOT_WAIT_MS: number = 12_000

export const DASHBOARD_SIGN_IN_UNREACHABLE: string =
  'The server did not answer. Check that it is running, then try again.'

export const DASHBOARD_SIGN_IN_OFF: string =
  'Signing in is not set up on this server yet.'

export const dashboardSignInLocalNote = (code: string): string =>
  `Local development: no email is sent. Your code is ${code}.`

export const DASHBOARD_SIGN_IN_TOO_MANY_STATUS: number = 429

export const DASHBOARD_SIGN_IN_PAGE_CLASS: string =
  'bg-background text-foreground grid min-h-dvh w-full text-sm lg:grid-cols-2'

export const DASHBOARD_SIGN_IN_FORM_SIDE_CLASS: string = 'flex min-h-dvh flex-col px-6 py-6 md:px-8'

export const DASHBOARD_SIGN_IN_ART_SIDE_CLASS: string = 'hidden p-3 lg:flex'

export const DASHBOARD_SIGN_IN_ART_PANEL_CLASS: string =
  'rounded-surface flex flex-1 items-center justify-center p-10'

export const DASHBOARD_SIGN_IN_RULE_CLASS: string = 'bg-border h-px flex-1'

export const DASHBOARD_INVITATION_TITLE: string = 'Invitation'

export const DASHBOARD_INVITATION_LOADING_TITLE: string = 'Opening your invitation'

export const DASHBOARD_INVITATION_LOADING_DESCRIPTION: string = 'One moment.'

export const DASHBOARD_INVITATION_UNUSABLE_TITLE: string = 'This invitation cannot be used'

export const DASHBOARD_INVITATION_UNUSABLE_DESCRIPTION: string =
  'Ask whoever invited you for a new link.'

export const DASHBOARD_INVITATION_REFUSALS: Record<string, string> = {
  invitation_gone:
    'This link no longer works. It was used already, withdrawn, or replaced by a newer one.',
  invitation_expired: 'This invitation has expired. Ask for it to be sent again.',
  account_exists: 'This address already has an account here. Sign in to join the workspace.',
  password_weak: 'That password does not meet every rule below.',
}

export const DASHBOARD_INVITATION_FAILED: string =
  'The invitation could not be accepted. Try again in a moment.'

export const DASHBOARD_INVITATION_GONE_REFUSALS: string[] = [
  'invitation_gone',
  'invitation_expired',
  'account_exists',
]

export const DASHBOARD_INVITATION_SIGN_IN: string = 'Go to sign in'

export const DASHBOARD_INVITATION_KNOWN: string =
  'You already have an account here. Sign in, and the workspace is added to it.'

export const DASHBOARD_INVITATION_KNOWN_ACTION: string = 'Sign in to join'

export const DASHBOARD_INVITATION_NAME_LABEL: string = 'Your name'

export const DASHBOARD_INVITATION_NAME_HINT: string = 'Shown to the people you work with.'

export const DASHBOARD_INVITATION_PASSWORD_LABEL: string = 'Choose a password'

export const DASHBOARD_INVITATION_WEAK: string = 'That password does not meet every rule below.'

export const DASHBOARD_INVITATION_ACTION: string = 'Join'

export const DASHBOARD_PASSWORD_RULE_MET: string = 'met'

export const DASHBOARD_PASSWORD_RULE_UNMET: string = 'not met yet'

export const dashboardInvitationHeading = (workspace: string): string => `Join ${workspace}`

export const dashboardInvitationIntro = (
  details: DashboardInvitationDetails,
  role: string,
): string =>
  details.invitedBy
    ? `${details.invitedBy} invited ${details.email}, with the ${role} role.`
    : `${details.email} was invited, with the ${role} role.`
