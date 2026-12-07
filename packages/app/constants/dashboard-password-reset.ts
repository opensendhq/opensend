import type { DashboardPasswordResetStages } from '@/types/interfaces/dashboard-password-reset'
import { DASHBOARD_RESET_MINUTES } from '@repo/api/constants/dashboard-host'

export const DASHBOARD_PASSWORD_RESET_STAGES: DashboardPasswordResetStages = {
  ASK: 'ask',
  ASKED: 'asked',
  CHOOSE: 'choose',
  DONE: 'done',
  GONE: 'gone',
}

export const DASHBOARD_PASSWORD_RESET_TITLE: string = 'New password'

export const DASHBOARD_PASSWORD_RESET_HEADING: string = 'Forgot your password?'

export const DASHBOARD_PASSWORD_RESET_DESCRIPTION: string = 'We email you a link.'

export const DASHBOARD_PASSWORD_RESET_EMAIL_LABEL: string = 'Email'

export const DASHBOARD_PASSWORD_RESET_ASK: string = 'Email me a link'

export const DASHBOARD_PASSWORD_RESET_ASKED_HEADING: string = 'Check your email'

export const DASHBOARD_PASSWORD_RESET_ASKED_DESCRIPTION: string = `The link works for ${DASHBOARD_RESET_MINUTES} minutes.`

export const dashboardPasswordResetAsked = (email: string): string =>
  `If ${email} has an account here, a link to choose a new password is on its way. Nothing arrives for an address without one.`

export const DASHBOARD_PASSWORD_RESET_CHOOSE_HEADING: string = 'Choose a new password'

export const dashboardPasswordResetFor = (email: string): string => `For ${email}.`

export const DASHBOARD_PASSWORD_RESET_PASSWORD_LABEL: string = 'New password'

export const DASHBOARD_PASSWORD_RESET_CHOOSE: string = 'Save the password'

export const DASHBOARD_PASSWORD_RESET_DONE_HEADING: string = 'Your password is changed'

export const DASHBOARD_PASSWORD_RESET_DONE_DESCRIPTION: string = 'Sign in with the new one.'

export const DASHBOARD_PASSWORD_RESET_DONE_NOTE: string =
  'Every session of your account was signed out, on every device.'

export const DASHBOARD_PASSWORD_RESET_GONE_HEADING: string = 'This link no longer works'

export const DASHBOARD_PASSWORD_RESET_GONE_DESCRIPTION: string = 'Ask for a new one.'

export const DASHBOARD_PASSWORD_RESET_GONE_NOTE: string = `A link works once and for ${DASHBOARD_RESET_MINUTES} minutes, and a newer password ends every earlier link.`

export const DASHBOARD_PASSWORD_RESET_AGAIN: string = 'Ask for a new link'

export const DASHBOARD_PASSWORD_RESET_SIGN_IN: string = 'Go to sign in'

export const DASHBOARD_PASSWORD_RESET_LOADING_HEADING: string = 'Opening your link'

export const DASHBOARD_PASSWORD_RESET_LOADING_DESCRIPTION: string = 'One moment.'

export const DASHBOARD_PASSWORD_RESET_BAD_EMAIL: string =
  'Enter an email address, like you@example.com.'

export const DASHBOARD_PASSWORD_RESET_WEAK: string = 'That password does not meet every rule below.'

export const DASHBOARD_PASSWORD_RESET_FAILED: string =
  'That did not work. Try again in a moment.'

export const DASHBOARD_PASSWORD_RESET_GONE_REFUSAL: string = 'reset_gone'

export const DASHBOARD_PASSWORD_RESET_REFUSALS: Record<string, string> = {
  reset_off:
    'This server cannot email a link yet. Ask its owner: the password command on the server sets a new password.',
  too_many_attempts: 'Too many links were asked for. Wait a few minutes and try again.',
  password_weak: DASHBOARD_PASSWORD_RESET_WEAK,
}

export const DASHBOARD_PASSWORD_RESET_FORGOT: string = 'Forgot your password?'
