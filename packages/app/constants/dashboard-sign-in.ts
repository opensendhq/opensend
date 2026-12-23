import type {
  DashboardSignInProviderEntry,
  DashboardSignInSteps,
} from '@/types/interfaces/dashboard-sign-in'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DASHBOARD_AUTH_PROVIDER_IDS } from '@repo/api/constants/dashboard-sets'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import type { DashboardInvitationDetails } from '@repo/api/types/interfaces/dashboard'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_SIGN_IN_STEPS: DashboardSignInSteps = {
  EMAIL: 'email',
  PASSWORD: 'password',
  CODE: 'code',
  SECOND: 'second',
}

export const DASHBOARD_SIGN_IN_TITLE = (): string => m['dashboard.signIn.title']()

export const DASHBOARD_SIGN_IN_HEADING = (): string => m['dashboard.signIn.heading']()

export const DASHBOARD_SIGN_IN_PASSWORD_HEADING = (): string =>
  m['dashboard.signIn.passwordHeading']({ product: PRODUCT_NAME })

export const DASHBOARD_SIGN_IN_DESCRIPTION = (): string => m['dashboard.signIn.description']()

export const DASHBOARD_SIGN_IN_CODE_TITLE = (): string => m['dashboard.signIn.codeTitle']()

export const DASHBOARD_SIGN_IN_PASSWORD_TITLE = (): string => m['dashboard.signIn.passwordTitle']()

export const DASHBOARD_SIGN_IN_SECOND_TITLE = (): string => m['dashboard.signIn.secondTitle']()

export const dashboardSignInCodeDescription = (email: string, invitedOnly: boolean): string =>
  invitedOnly
    ? m['dashboard.signIn.sentIfInvited']({ email })
    : m['dashboard.signIn.weSentItTo']({ email })

export const dashboardSignInPasswordDescription = (email: string): string =>
  m['dashboard.signIn.passwordOf']({ email })

export const dashboardSignInSecondDescription = (account: string): string =>
  account
    ? m['dashboard.signIn.secondDescription']({ account })
    : m['dashboard.signIn.secondDescription2']()

export const dashboardSignInBackupDescription = (account: string): string =>
  account
    ? m['dashboard.signIn.backupDescription']({ account })
    : m['dashboard.signIn.backupDescription2']()

export const DASHBOARD_SIGN_IN_SECOND_LABEL = (): string => m['dashboard.signIn.secondLabel']()

export const DASHBOARD_SIGN_IN_BACKUP_LABEL = (): string => m['dashboard.signIn.backupLabel']()

export const DASHBOARD_SIGN_IN_BACKUP_PLACEHOLDER: string = 'xxxxx-xxxxx'

export const DASHBOARD_SIGN_IN_USE_BACKUP = (): string => m['dashboard.signIn.useBackup']()

export const DASHBOARD_SIGN_IN_USE_APP = (): string => m['dashboard.signIn.useApp']()

export const DASHBOARD_SIGN_IN_ANOTHER_ACCOUNT = (): string =>
  m['dashboard.signIn.anotherAccount']()

export const DASHBOARD_SIGN_IN_ANOTHER_ADDRESS = (): string =>
  m['dashboard.signIn.anotherAddress']()

export const DASHBOARD_SIGN_IN_SECOND_EXPIRED = (): string => m['dashboard.signIn.secondExpired']()

export const DASHBOARD_SIGN_IN_EXPIRED_REFUSALS: string[] = ['two_factor_expired', '401']

export const DASHBOARD_SIGN_IN_LOST = (): string => m['dashboard.signIn.lost']()

export const DASHBOARD_SIGN_IN_CHECKING_TITLE = (): string => m['dashboard.signIn.checkingTitle']()

export const DASHBOARD_SIGN_IN_CHECKING_DESCRIPTION = (): string =>
  m['dashboard.signIn.checkingDescription']()

export const DASHBOARD_SIGN_IN_PROVIDERS: DashboardSignInProviderEntry[] = [
  {
    id: DASHBOARD_AUTH_PROVIDER_IDS.GOOGLE,
    label: () => m['dashboard.signIn.providers.google.label'](),
    off: () => m['dashboard.signIn.providers.google.off'](),
  },
  {
    id: DASHBOARD_AUTH_PROVIDER_IDS.GITHUB,
    label: () => m['dashboard.signIn.providers.github.label'](),
    off: () => m['dashboard.signIn.providers.github.off'](),
  },
]

export const DASHBOARD_SIGN_IN_ENTER_KEY: string = 'enter'

export const DASHBOARD_SIGN_IN_NEXT_PARAM: string = 'next'

export const DASHBOARD_SIGN_IN_ERROR_PARAM: string = 'error'

export const DASHBOARD_SIGN_IN_RESEND_SECONDS: number = 30

export const DASHBOARD_SIGN_IN_SECOND_MS: number = 1000

export const DASHBOARD_SIGN_IN_STATUS_RETRIES: number = 2

export const DASHBOARD_SIGN_IN_CODE_LENGTH: number = 6

export const DASHBOARD_SIGN_IN_INTERNAL: RegExp = /^\/(?![/\\])(?!auth(?:[/?#]|$))\S*$/

export const DASHBOARD_SIGN_IN_HOME: string = APP_PATHS.DASHBOARD

export const DASHBOARD_SIGN_IN_ERRORS: Record<string, () => string> = {
  state_mismatch: () => m['dashboard.signIn.errors.stateMismatch'](),
  please_restart_the_process: () => m['dashboard.signIn.errors.pleaseRestartTheProcess'](),
  account_not_linked:
    () => m['dashboard.signIn.errors.accountNotLinked'](),
  email_unverified:
    () => m['dashboard.signIn.errors.emailUnverified'](),
  access_denied: () => m['dashboard.signIn.errors.accessDenied'](),
}

export const DASHBOARD_SIGN_IN_FAILED = (): string => m['dashboard.signIn.failed']()

export const DASHBOARD_SIGN_IN_BAD_EMAIL = (): string => m['dashboard.signIn.badEmail']()

export const DASHBOARD_SIGN_IN_BAD_PASSWORD = (): string => m['dashboard.signIn.badPassword']()

export const DASHBOARD_SIGN_IN_NO_PASSWORD = (): string => m['dashboard.signIn.noPassword']()

export const DASHBOARD_SIGN_IN_PASSWORD_LABEL = (): string => m['dashboard.signIn.passwordLabel']()

export const DASHBOARD_SIGN_IN_PASSWORD_DESCRIPTION = (): string =>
  m['dashboard.signIn.passwordDescription']()

export const DASHBOARD_SIGN_IN_PASSWORD_ACTION = (): string =>
  m['dashboard.signIn.passwordAction']()

export const DASHBOARD_SIGN_IN_CODE_INSTEAD = (): string => m['dashboard.signIn.codeInstead']()

export const DASHBOARD_SIGN_IN_BAD_CODE = (): string => m['dashboard.signIn.badCode']()

export const DASHBOARD_SIGN_IN_TOO_MANY = (): string => m['dashboard.signIn.tooMany']()

export const DASHBOARD_SIGN_IN_NOT_SENT = (): string => m['dashboard.signIn.notSent']()

export const DASHBOARD_SIGN_IN_BOT_SLOW = (): string => m['dashboard.signIn.botSlow']()

export const DASHBOARD_SIGN_IN_BOT_WAIT_MS: number = 12_000

export const DASHBOARD_SIGN_IN_UNREACHABLE = (): string => m['dashboard.signIn.unreachable']()

export const DASHBOARD_SIGN_IN_OFF = (): string => m['dashboard.signIn.off']()

export const dashboardSignInLocalNote = (code: string): string =>
  m['dashboard.signIn.localNote']({ code })

export const DASHBOARD_SIGN_IN_TOO_MANY_STATUS: number = 429

export const DASHBOARD_SIGN_IN_PAGE_CLASS: string =
  'bg-background text-foreground grid min-h-dvh w-full text-sm lg:grid-cols-2'

export const DASHBOARD_SIGN_IN_FORM_SIDE_CLASS: string = 'flex min-h-dvh flex-col px-6 py-6 md:px-8'

export const DASHBOARD_SIGN_IN_ART_SIDE_CLASS: string = 'hidden p-3 lg:flex'

export const DASHBOARD_SIGN_IN_ART_PANEL_CLASS: string =
  'rounded-surface flex flex-1 items-center justify-center p-10'

export const DASHBOARD_SIGN_IN_RULE_CLASS: string = 'bg-border h-px flex-1'

export const DASHBOARD_INVITATION_TITLE = (): string => m['dashboard.signIn.invitationTitle']()

export const DASHBOARD_INVITATION_LOADING_TITLE = (): string =>
  m['dashboard.signIn.invitationLoadingTitle']()

export const DASHBOARD_INVITATION_LOADING_DESCRIPTION = (): string =>
  m['dashboard.signIn.invitationLoadingDescription']()

export const DASHBOARD_INVITATION_UNUSABLE_TITLE = (): string =>
  m['dashboard.signIn.invitationUnusableTitle']()

export const DASHBOARD_INVITATION_UNUSABLE_DESCRIPTION = (): string =>
  m['dashboard.signIn.invitationUnusableDescription']()

export const DASHBOARD_INVITATION_REFUSALS: Record<string, () => string> = {
  invitation_gone: () => m['dashboard.signIn.invitationRefusals.invitationGone'](),
  invitation_expired: () => m['dashboard.signIn.invitationRefusals.invitationExpired'](),
  account_exists: () => m['dashboard.signIn.invitationRefusals.accountExists'](),
  password_weak: () => m['dashboard.signIn.invitationRefusals.passwordWeak'](),
}

export const DASHBOARD_INVITATION_FAILED = (): string => m['dashboard.signIn.invitationFailed']()

export const DASHBOARD_INVITATION_GONE_REFUSALS: string[] = [
  'invitation_gone',
  'invitation_expired',
  'account_exists',
]

export const DASHBOARD_INVITATION_SIGN_IN = (): string => m['dashboard.signIn.invitationSignIn']()

export const DASHBOARD_INVITATION_KNOWN = (): string => m['dashboard.signIn.invitationKnown']()

export const DASHBOARD_INVITATION_KNOWN_ACTION = (): string =>
  m['dashboard.signIn.invitationKnownAction']()

export const DASHBOARD_INVITATION_NAME_LABEL = (): string =>
  m['dashboard.signIn.invitationNameLabel']()

export const DASHBOARD_INVITATION_NAME_HINT = (): string =>
  m['dashboard.signIn.invitationNameHint']()

export const DASHBOARD_INVITATION_PASSWORD_LABEL = (): string =>
  m['dashboard.signIn.invitationPasswordLabel']()

export const DASHBOARD_INVITATION_WEAK = (): string => m['dashboard.signIn.invitationWeak']()

export const DASHBOARD_INVITATION_ACTION = (): string => m['dashboard.signIn.invitationAction']()

export const DASHBOARD_PASSWORD_RULE_MET = (): string => m['dashboard.signIn.passwordRuleMet']()

export const DASHBOARD_PASSWORD_RULE_UNMET = (): string => m['dashboard.signIn.passwordRuleUnmet']()

export const dashboardInvitationHeading = (workspace: string): string =>
  m['dashboard.signIn.invitationHeading']({ workspace })

export const dashboardInvitationIntro = (
  details: DashboardInvitationDetails,
  role: string,
): string =>
  details.invitedBy
    ? m['dashboard.signIn.invitationIntro']({
        invitedBy: details.invitedBy,
        email: details.email,
        role,
      })
    : m['dashboard.signIn.invitationIntro2']({ email: details.email, role })
