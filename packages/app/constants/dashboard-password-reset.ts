import type { DashboardPasswordResetStages } from '@/types/interfaces/dashboard-password-reset'
import { DASHBOARD_RESET_MINUTES } from '@repo/api/constants/dashboard-host'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_PASSWORD_RESET_STAGES: DashboardPasswordResetStages = {
  ASK: 'ask',
  ASKED: 'asked',
  CHOOSE: 'choose',
  DONE: 'done',
  GONE: 'gone',
}

export const DASHBOARD_PASSWORD_RESET_TITLE = (): string => m['dashboard.passwordReset.title']()

export const DASHBOARD_PASSWORD_RESET_HEADING = (): string => m['dashboard.passwordReset.heading']()

export const DASHBOARD_PASSWORD_RESET_DESCRIPTION = (): string =>
  m['dashboard.passwordReset.description']()

export const DASHBOARD_PASSWORD_RESET_EMAIL_LABEL = (): string =>
  m['dashboard.passwordReset.emailLabel']()

export const DASHBOARD_PASSWORD_RESET_ASK = (): string => m['dashboard.passwordReset.ask']()

export const DASHBOARD_PASSWORD_RESET_ASKED_HEADING = (): string =>
  m['dashboard.passwordReset.askedHeading']()

export const DASHBOARD_PASSWORD_RESET_ASKED_DESCRIPTION = (): string =>
  m['dashboard.passwordReset.askedDescription']({ resetMinutes: DASHBOARD_RESET_MINUTES })

export const dashboardPasswordResetAsked = (email: string): string =>
  m['dashboard.passwordReset.asked']({ email })

export const DASHBOARD_PASSWORD_RESET_CHOOSE_HEADING = (): string =>
  m['dashboard.passwordReset.chooseHeading']()

export const dashboardPasswordResetFor = (email: string): string =>
  m['dashboard.passwordReset.for']({ email })

export const DASHBOARD_PASSWORD_RESET_PASSWORD_LABEL = (): string =>
  m['dashboard.passwordReset.passwordLabel']()

export const DASHBOARD_PASSWORD_RESET_CHOOSE = (): string => m['dashboard.passwordReset.choose']()

export const DASHBOARD_PASSWORD_RESET_DONE_HEADING = (): string =>
  m['dashboard.passwordReset.doneHeading']()

export const DASHBOARD_PASSWORD_RESET_DONE_DESCRIPTION = (): string =>
  m['dashboard.passwordReset.doneDescription']()

export const DASHBOARD_PASSWORD_RESET_DONE_NOTE = (): string =>
  m['dashboard.passwordReset.doneNote']()

export const DASHBOARD_PASSWORD_RESET_GONE_HEADING = (): string =>
  m['dashboard.passwordReset.goneHeading']()

export const DASHBOARD_PASSWORD_RESET_GONE_DESCRIPTION = (): string =>
  m['dashboard.passwordReset.goneDescription']()

export const DASHBOARD_PASSWORD_RESET_GONE_NOTE = (): string =>
  m['dashboard.passwordReset.goneNote']({ resetMinutes: DASHBOARD_RESET_MINUTES })

export const DASHBOARD_PASSWORD_RESET_AGAIN = (): string => m['dashboard.passwordReset.again']()

export const DASHBOARD_PASSWORD_RESET_SIGN_IN = (): string => m['dashboard.passwordReset.signIn']()

export const DASHBOARD_PASSWORD_RESET_LOADING_HEADING = (): string =>
  m['dashboard.passwordReset.loadingHeading']()

export const DASHBOARD_PASSWORD_RESET_LOADING_DESCRIPTION = (): string =>
  m['dashboard.passwordReset.loadingDescription']()

export const DASHBOARD_PASSWORD_RESET_BAD_EMAIL = (): string =>
  m['dashboard.passwordReset.badEmail']()

export const DASHBOARD_PASSWORD_RESET_WEAK = (): string => m['dashboard.passwordReset.weak']()

export const DASHBOARD_PASSWORD_RESET_FAILED = (): string => m['dashboard.passwordReset.failed']()

export const DASHBOARD_PASSWORD_RESET_GONE_REFUSAL: string = 'reset_gone'

export const DASHBOARD_PASSWORD_RESET_REFUSALS: Record<string, () => string> = {
  reset_off: () => m['dashboard.passwordReset.refusals.resetOff'](),
  too_many_attempts: () => m['dashboard.passwordReset.refusals.tooManyAttempts'](),
  password_weak: DASHBOARD_PASSWORD_RESET_WEAK,
}

export const DASHBOARD_PASSWORD_RESET_FORGOT = (): string => m['dashboard.passwordReset.forgot']()
