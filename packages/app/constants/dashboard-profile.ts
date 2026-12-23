import { DASHBOARD_TWO_FACTOR_FRESH_MINUTES } from '@repo/api/constants/dashboard-two-factor'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_PROFILE_TITLE = (): string => m['dashboard.profile.title']()

export const DASHBOARD_PROFILE_DESCRIPTION = (): string => m['dashboard.profile.description']()

export const DASHBOARD_PROFILE_SAVED = (): string => m['dashboard.profile.saved']()

export const DASHBOARD_PROFILE_THEME_HINT = (): string => m['dashboard.profile.themeHint']()

export const DASHBOARD_PROFILE_ANIMATIONS_HINT = (): string =>
  m['dashboard.profile.animationsHint']()

export const DASHBOARD_PROFILE_ANIMATIONS_SYSTEM_HINT = (): string =>
  m['dashboard.profile.animationsSystemHint']()

export const DASHBOARD_PROFILE_KEYSTROKES_HINT = (): string =>
  m['dashboard.profile.keystrokesHint']()

export const DASHBOARD_PROFILE_PASSWORD_TITLE = (): string => m['dashboard.profile.passwordTitle']()

export const DASHBOARD_PROFILE_PASSWORD_NONE = (): string => m['dashboard.profile.passwordNone']()

export const DASHBOARD_PROFILE_PASSWORD_LABEL = (): string => m['dashboard.profile.passwordLabel']()

export const DASHBOARD_PROFILE_PASSWORD_HINT = (): string => m['dashboard.profile.passwordHint']()

export const DASHBOARD_PROFILE_PASSWORD_CURRENT = (): string =>
  m['dashboard.profile.passwordCurrent']()

export const DASHBOARD_PROFILE_PASSWORD_NEW = (): string => m['dashboard.profile.passwordNew']()

export const DASHBOARD_PROFILE_PASSWORD_ACTION = (): string =>
  m['dashboard.profile.passwordAction']()

export const DASHBOARD_PROFILE_PASSWORD_CHANGED_TITLE = (): string =>
  m['dashboard.profile.passwordChangedTitle']()

export const DASHBOARD_PROFILE_PASSWORD_CHANGED_DESCRIPTION = (): string =>
  m['dashboard.profile.passwordChangedDescription']()

export const DASHBOARD_PROFILE_PASSWORD_MISSING = (): string =>
  m['dashboard.profile.passwordMissing']()

export const DASHBOARD_PROFILE_PASSWORD_WRONG = (): string => m['dashboard.profile.passwordWrong']()

export const DASHBOARD_PROFILE_PASSWORD_WEAK = (): string => m['dashboard.profile.passwordWeak']()

export const DASHBOARD_PROFILE_PASSWORD_SAME = (): string => m['dashboard.profile.passwordSame']()

export const DASHBOARD_PROFILE_PASSWORD_TOO_MANY = (): string =>
  m['dashboard.profile.passwordTooMany']()

export const DASHBOARD_PROFILE_PASSWORD_FAILED = (): string =>
  m['dashboard.profile.passwordFailed']()

export const DASHBOARD_PROFILE_PASSWORD_WEAK_CODE: string = 'password_weak'

export const DASHBOARD_PROFILE_PASSWORD_WRONG_CODE: string = 'INVALID_PASSWORD'

export const DASHBOARD_PROFILE_PASSWORD_TOO_MANY_STATUS: number = 429

export const DASHBOARD_PROFILE_ACCOUNT_TITLE = (): string => m['dashboard.profile.accountTitle']()

export const DASHBOARD_PROFILE_PICTURE_HINT = (): string => m['dashboard.profile.pictureHint']()

export const DASHBOARD_PROFILE_PICTURE_SAVED_LINE = (): string =>
  m['dashboard.profile.pictureSavedLine']()

export const DASHBOARD_PROFILE_PICTURE_REMOVED_LINE = (): string =>
  m['dashboard.profile.pictureRemovedLine']()

export const DASHBOARD_PROFILE_NAME_LABEL = (): string => m['dashboard.profile.nameLabel']()

export const DASHBOARD_PROFILE_NAME_HINT = (): string => m['dashboard.profile.nameHint']()

export const DASHBOARD_PROFILE_NAME_FIELD = (): string => m['dashboard.profile.nameField']()

export const DASHBOARD_PROFILE_NAME_SAVE = (): string => m['common.actions.save']()

export const DASHBOARD_PROFILE_NAME_SAVED_TITLE = (): string =>
  m['dashboard.profile.nameSavedTitle']()

export const dashboardProfileNameSavedLine = (name: string): string =>
  m['dashboard.profile.nameSavedLine']({ name })

export const DASHBOARD_PROFILE_NAME_NOT_SAVED = (): string => m['dashboard.profile.nameNotSaved']()

export const DASHBOARD_PROFILE_EMAIL_LABEL = (): string => m['dashboard.profile.emailLabel']()

export const DASHBOARD_PROFILE_EMAIL_HINT = (): string => m['dashboard.profile.emailHint']()

export const DASHBOARD_PROFILE_EMAIL_COPY = (): string => m['dashboard.profile.emailCopy']()

export const DASHBOARD_PROFILE_EMAIL_CHANGE = (): string => m['dashboard.profile.emailChange']()

export const DASHBOARD_PROFILE_EMAIL_FRAME = (): string => m['dashboard.profile.emailFrame']()

export const DASHBOARD_PROFILE_EMAIL_TITLE = (): string => m['dashboard.profile.emailTitle']()

export const DASHBOARD_PROFILE_EMAIL_DESCRIPTION = (): string =>
  m['dashboard.profile.emailDescription']()

export const DASHBOARD_PROFILE_EMAIL_LINKED = (): string => m['dashboard.profile.emailLinked']()

export const DASHBOARD_PROFILE_EMAIL_NEW = (): string => m['dashboard.profile.emailNew']()

export const DASHBOARD_PROFILE_EMAIL_SECOND_STEP = (): string =>
  m['dashboard.profile.emailSecondStep']()

export const DASHBOARD_PROFILE_EMAIL_SECOND_STEP_HINT = (): string =>
  m['dashboard.profile.emailSecondStepHint']()

export const DASHBOARD_PROFILE_EMAIL_SEND = (): string => m['dashboard.profile.emailSend']()

export const DASHBOARD_PROFILE_EMAIL_CODE = (): string => m['dashboard.profile.emailCode']()

export const DASHBOARD_PROFILE_EMAIL_CONFIRM = (): string => m['dashboard.profile.emailConfirm']()

export const DASHBOARD_PROFILE_EMAIL_OTHER = (): string => m['dashboard.profile.emailOther']()

export const DASHBOARD_PROFILE_EMAIL_CHANGED_TITLE = (): string =>
  m['dashboard.profile.emailChangedTitle']()

export const DASHBOARD_PROFILE_EMAIL_FAILED = (): string => m['dashboard.profile.emailFailed']()

export const DASHBOARD_PROFILE_EMAIL_MISSING = (): string => m['dashboard.profile.emailMissing']()

export const DASHBOARD_PROFILE_EMAIL_CODE_MISSING = (): string =>
  m['dashboard.profile.emailCodeMissing']()

export const DASHBOARD_PROFILE_EMAIL_STALE_KEY: string = 'errors.dashboard.signInStale'

export const DASHBOARD_PROFILE_EMAIL_STALE_DESCRIPTION = (): string =>
  m['dashboard.profile.emailStaleDescription']({ minutes: DASHBOARD_TWO_FACTOR_FRESH_MINUTES })

export const DASHBOARD_PROFILE_SESSIONS_TITLE = (): string => m['dashboard.profile.sessionsTitle']()

export const DASHBOARD_PROFILE_SESSIONS_LABEL = (): string => m['dashboard.profile.sessionsLabel']()

export const DASHBOARD_PROFILE_SESSIONS_HINT = (): string => m['dashboard.profile.sessionsHint']()

export const DASHBOARD_PROFILE_SESSIONS_ACTION = (): string =>
  m['dashboard.profile.sessionsAction']()

export const DASHBOARD_PROFILE_SESSIONS_CONFIRM_TITLE = (): string =>
  m['dashboard.profile.sessionsConfirmTitle']()

export const DASHBOARD_PROFILE_SESSIONS_CONFIRM_LINE = (): string =>
  m['dashboard.profile.sessionsConfirmLine']()

export const DASHBOARD_PROFILE_SESSIONS_CONFIRM_LINKED = (): string =>
  m['dashboard.profile.sessionsConfirmLinked']()

export const DASHBOARD_SIGN_IN_PROVIDERS_QUERY: string[] = ['dashboard', 'sign-in-providers']

export const DASHBOARD_PROFILE_SESSIONS_DONE_TITLE = (): string =>
  m['dashboard.profile.sessionsDoneTitle']()

export const DASHBOARD_PROFILE_SESSIONS_DONE_LINE = (): string =>
  m['dashboard.profile.sessionsDoneLine']()

export const DASHBOARD_PROFILE_SESSIONS_FAILED_TITLE = (): string =>
  m['dashboard.profile.sessionsFailedTitle']()

export const DASHBOARD_PROFILE_SESSIONS_FAILED_LINE = (): string =>
  m['dashboard.profile.sessionsFailedLine']()

export const dashboardProfileEmailSent = (email: string): string =>
  m['dashboard.profile.emailSent']({ email })

export const dashboardProfileEmailChanged = (email: string): string =>
  m['dashboard.profile.emailChanged']({ email })

export const DASHBOARD_PROFILE_DANGER_TITLE = (): string => m['dashboard.profile.dangerTitle']()

export const DASHBOARD_PROFILE_DELETE_LABEL = (): string => m['dashboard.profile.deleteLabel']()

export const DASHBOARD_PROFILE_DELETE_HINT = (): string => m['dashboard.profile.deleteHint']()

export const DASHBOARD_PROFILE_DELETE_ACTION = (): string => m['dashboard.profile.deleteAction']()

export const DASHBOARD_PROFILE_DELETE_TITLE = (): string => m['dashboard.profile.deleteTitle']()

export const DASHBOARD_PROFILE_DELETE_DESCRIPTION = (): string =>
  m['dashboard.profile.deleteDescription']()

export const DASHBOARD_PROFILE_DELETE_DONE_TITLE = (): string =>
  m['dashboard.profile.deleteDoneTitle']()

export const DASHBOARD_PROFILE_DELETE_DONE_LINE = (): string =>
  m['dashboard.profile.deleteDoneLine']()

export const DASHBOARD_PROFILE_DELETE_FAILED = (): string => m['dashboard.profile.deleteFailed']()

export const DASHBOARD_PROFILE_DELETE_SECOND_STEP_MISSING = (): string =>
  m['dashboard.profile.deleteSecondStepMissing']()

export const DASHBOARD_PROFILE_LETTERS_TITLE = (): string => m['dashboard.profile.lettersTitle']()

export const dashboardProfileLettersDescription = (workspace: string): string =>
  m['dashboard.profile.lettersDescription']({ workspace })

export const DASHBOARD_PROFILE_LETTERS_USAGE_LABEL = (): string =>
  m['dashboard.profile.lettersUsageLabel']()

export const DASHBOARD_PROFILE_LETTERS_USAGE_HINT = (): string =>
  m['dashboard.profile.lettersUsageHint']()

export const DASHBOARD_PROFILE_LETTERS_BILLING_LABEL = (): string =>
  m['dashboard.profile.lettersBillingLabel']()

export const DASHBOARD_PROFILE_LETTERS_BILLING_HINT = (): string =>
  m['dashboard.profile.lettersBillingHint']()

export const DASHBOARD_PROFILE_LETTERS_UNREACHABLE = (): string =>
  m['dashboard.profile.lettersUnreachable']()

export const DASHBOARD_PROFILE_LETTERS_RETRY = (): string => m['dashboard.profile.lettersRetry']()

export const DASHBOARD_PROFILE_LETTERS_ON_TITLE = (): string =>
  m['dashboard.profile.lettersOnTitle']()

export const DASHBOARD_PROFILE_LETTERS_OFF_TITLE = (): string =>
  m['dashboard.profile.lettersOffTitle']()

export const dashboardProfileLettersOn = (workspace: string): string =>
  m['dashboard.profile.lettersOn']({ workspace })

export const dashboardProfileLettersOff = (workspace: string): string =>
  m['dashboard.profile.lettersOff']({ workspace })

export const DASHBOARD_PROFILE_LETTERS_FAILED = (): string => m['dashboard.profile.lettersFailed']()
