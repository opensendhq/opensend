import { DASHBOARD_RESET_LINK_SLOT, DASHBOARD_RESET_MINUTES } from '#api/constants/dashboard-host'
import { DASHBOARD_CODE_MINUTES } from '#api/constants/dashboard-auth'
import {
  DASHBOARD_EMAIL_CODE_MINUTES,
  DASHBOARD_EMAIL_CODE_SLOT,
  DASHBOARD_EMAIL_NEW_SLOT,
} from '#api/constants/dashboard-account'
import { DASHBOARD_NOTICE_LETTER_SAMPLES } from '#api/constants/dashboard-notices'
import {
  DASHBOARD_DATABASE_MAX_BYTES,
  DASHBOARD_DATABASE_SHARE_SLOT,
} from '#api/constants/dashboard-text'
import { APP_PATHS } from '#api/constants/app-paths'
import { DASHBOARD_DESIGN_ALIGNS } from '#api/constants/dashboard-design'
import { fillPath } from '#api/constants/paths'
import { PRODUCT_NAME, PRODUCT_SITE_URL } from '#api/constants/product-config'
import type {
  DashboardInvitationSlots,
  DashboardSystemBrand,
  DashboardSystemLetter,
  DashboardSystemLetterSample,
  DashboardSystemShades,
} from '#api/types/interfaces/dashboard-system-mail'
import type { DashboardDesignStyle } from '#api/types/types/dashboard-design'

export const DASHBOARD_SYSTEM_LIGHT: DashboardSystemShades = {
  page: '#fafafa',
  card: '#ffffff',
  edge: '#1c2024',
  ink: '#1c2024',
  muted: '#52565e',
  rule: '#e0e1e6',
  well: '#f9f9fb',
  button: '#0a0a0b',
  buttonInk: '#ffffff',
}

export const DASHBOARD_SYSTEM_DARK: DashboardSystemShades = {
  page: '#000000',
  card: '#0a0a0b',
  edge: '#696e77',
  ink: '#edeef0',
  muted: '#b0b4ba',
  rule: '#2e3135',
  well: '#18191b',
  button: '#ffffff',
  buttonInk: '#000000',
}

export const DASHBOARD_SYSTEM_FACT_STYLE: DashboardDesignStyle = {
  margin: '0',
  color: DASHBOARD_SYSTEM_LIGHT.ink,
  fontSize: '13px',
  lineHeight: '20px',
  fontWeight: '600',
  textAlign: DASHBOARD_DESIGN_ALIGNS.RIGHT,
}

export const DASHBOARD_SYSTEM_FONT: string = 'Geist'

export const DASHBOARD_SYSTEM_FONT_FALLBACK: string =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"

export const DASHBOARD_SYSTEM_SANS: string = `${DASHBOARD_SYSTEM_FONT}, ${DASHBOARD_SYSTEM_FONT_FALLBACK}`

export const DASHBOARD_SYSTEM_MONO_FONT: string = 'Geist Mono'

export const DASHBOARD_SYSTEM_MONO_FALLBACK: string =
  "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace"

export const DASHBOARD_SYSTEM_MONO: string = `'${DASHBOARD_SYSTEM_MONO_FONT}', ${DASHBOARD_SYSTEM_MONO_FALLBACK}`

export const DASHBOARD_SYSTEM_MONO_WEIGHT: number = 600

export const DASHBOARD_SYSTEM_FONT_WEIGHTS: number[] = [400, 600]

export const DASHBOARD_SYSTEM_WIDTH: string = '520px'

export const DASHBOARD_SYSTEM_GUTTER: string = '28px'

export const DASHBOARD_SYSTEM_LOGO_WIDTH: number = 132

export const DASHBOARD_SYSTEM_LOGO_HEIGHT: number = 28

export const DASHBOARD_SYSTEM_DOTS_WIDTH: number = 520

export const DASHBOARD_SYSTEM_DOTS_HEIGHT: number = 48

export const DASHBOARD_SYSTEM_LOGO_CLASS: string = 'system-logo'

export const DASHBOARD_SYSTEM_DOTS_CLASS: string = 'system-dots'

export const DASHBOARD_SYSTEM_OUTLOOK_DARK: string = '[data-ogsc]'

export const DASHBOARD_SYSTEM_PASTE: string = 'Or paste this link into your browser:'

export const DASHBOARD_SYSTEM_TEXT_RULE: string = '--'

export const DASHBOARD_SYSTEM_TEXT_JOIN: string = ' · '

export const DASHBOARD_CODE_SLOT: string = 'code'

export const DASHBOARD_INVITATION_SLOTS: DashboardInvitationSlots = {
  WORKSPACE: 'workspace',
  INVITER: 'inviter',
  LINK: 'link',
}

export const DASHBOARD_CODE_LETTER: DashboardSystemLetter = {
  id: 'sign-in-code',
  subject: `{{code}} is your ${PRODUCT_NAME} sign-in code`,
  preview: `It works for ${DASHBOARD_CODE_MINUTES} minutes and only once.`,
  eyebrow: 'Sign in',
  title: 'Your sign-in code',
  lines: [`Enter this code to sign in to ${PRODUCT_NAME}.`],
  code: '{{code}}',
  notes: [
    `It works for ${DASHBOARD_CODE_MINUTES} minutes and only once.`,
    'If you did not ask for it, you can ignore this email. Nobody can sign in without the code.',
  ],
}

export const DASHBOARD_INVITATION_LETTER: DashboardSystemLetter = {
  id: 'invitation',
  subject: 'You were invited to {{workspace}}',
  preview: '{{inviter}} invited you to {{workspace}}.',
  eyebrow: 'Invitation',
  title: 'Join {{workspace}}',
  lines: [
    `{{inviter}} invited you to {{workspace}} on ${PRODUCT_NAME}.`,
    'Sign in with this address, then choose whether to join. Nothing happens until you do.',
  ],
  action: { label: 'See the invitation', href: '{{link}}' },
  notes: ['If you do not know {{inviter}}, you can ignore this email.'],
}

export const DASHBOARD_PASSWORD_RESET_LETTER: DashboardSystemLetter = {
  id: 'password-reset',
  subject: `Choose a new password for ${PRODUCT_NAME}`,
  preview: `The link works once, for ${DASHBOARD_RESET_MINUTES} minutes.`,
  eyebrow: 'Password',
  title: 'Choose a new password',
  lines: [
    `Someone asked for a new password for your ${PRODUCT_NAME} account.`,
    'Open the link to choose one. Every session of the account is signed out when you do.',
  ],
  action: { label: 'Choose a new password', href: '{{link}}' },
  notes: [
    `The link works once, for ${DASHBOARD_RESET_MINUTES} minutes.`,
    'If you did not ask for it, you can ignore this email. Your password stays as it is.',
  ],
}

export const DASHBOARD_BACKUP_CODES_LEFT_SLOT: string = 'left'

export const DASHBOARD_TWO_FACTOR_ON_LETTER: DashboardSystemLetter = {
  id: 'two-factor-on',
  subject: `Two-factor authentication is on for your ${PRODUCT_NAME} account`,
  preview: 'Signing in now also asks for a code from your authenticator app.',
  eyebrow: 'Security',
  title: 'Two-factor authentication is on',
  lines: [
    `From now on, signing in to ${PRODUCT_NAME} also asks for a code from your authenticator app.`,
    'Keep your backup codes somewhere safe. Each one signs you in once when you cannot reach the app.',
  ],
  notes: ['If you did not turn it on, reply to this email right away.'],
}

export const DASHBOARD_TWO_FACTOR_OFF_LETTER: DashboardSystemLetter = {
  id: 'two-factor-off',
  subject: `Two-factor authentication is off for your ${PRODUCT_NAME} account`,
  preview: 'Signing in no longer asks for a code from your authenticator app.',
  eyebrow: 'Security',
  title: 'Two-factor authentication is off',
  lines: [
    `Signing in to ${PRODUCT_NAME} no longer asks for a code from your authenticator app.`,
    'Every other session of your account was signed out.',
  ],
  notes: ['If you did not turn it off, reply to this email right away.'],
}

export const DASHBOARD_BACKUP_CODE_LETTER: DashboardSystemLetter = {
  id: 'backup-code-used',
  subject: `A backup code was used on your ${PRODUCT_NAME} account`,
  preview: 'Backup codes left: {{left}}.',
  eyebrow: 'Security',
  title: 'A backup code was used',
  lines: [
    'One of your backup codes was entered in place of a code from your authenticator app. Each backup code works once.',
    'Backup codes left: {{left}}. You can make a new set on your profile page.',
  ],
  notes: ['If this was not you, reply to this email right away.'],
}

export const DASHBOARD_TWO_FACTOR_ATTEMPTS_LETTER: DashboardSystemLetter = {
  id: 'two-factor-attempts',
  subject: `Wrong two-factor codes were entered for your ${PRODUCT_NAME} account`,
  preview: 'Wrong codes were entered for your account today.',
  eyebrow: 'Security',
  title: 'Wrong codes were entered',
  lines: [
    'A wrong two-factor code was entered several times today for your account. After too many, codes from your authenticator app are paused for a while, and backup codes still work.',
    'If it happened while signing in, whoever tried had already passed the first step: they can read your email, or they know your password.',
  ],
  notes: [
    'If it was you, wait a few minutes and try again, or use a backup code.',
    'If it was not you, secure your mailbox, then reply to this email.',
  ],
}

export const DASHBOARD_EMAIL_CODE_LETTER: DashboardSystemLetter = {
  id: 'email-change-code',
  subject: `{{${DASHBOARD_EMAIL_CODE_SLOT}}} is your code to sign in to ${PRODUCT_NAME} with this address`,
  preview: `It works for ${DASHBOARD_EMAIL_CODE_MINUTES} minutes.`,
  eyebrow: 'Security',
  title: 'Prove this address',
  lines: [
    `Someone signed in to ${PRODUCT_NAME} asked to sign in with this address from now on. Enter this code where they asked.`,
  ],
  code: `{{${DASHBOARD_EMAIL_CODE_SLOT}}}`,
  notes: [
    `It works for ${DASHBOARD_EMAIL_CODE_MINUTES} minutes.`,
    'If you did not ask for it, you can ignore this email. Nothing changes without the code.',
  ],
}

export const DASHBOARD_EMAIL_CHANGED_LETTER: DashboardSystemLetter = {
  id: 'email-changed',
  subject: `Your ${PRODUCT_NAME} account signs in with another address`,
  preview: `From now on it signs in with {{${DASHBOARD_EMAIL_NEW_SLOT}}}.`,
  eyebrow: 'Security',
  title: 'Your sign-in address changed',
  lines: [
    `Your ${PRODUCT_NAME} account signs in with {{${DASHBOARD_EMAIL_NEW_SLOT}}} from now on, and no longer with this address.`,
    'The new address was proved with a code sent to it.',
  ],
  notes: ['If you did not change it, reply to this email right away.'],
}

export const DASHBOARD_EMAIL_MOVED_LETTER: DashboardSystemLetter = {
  id: 'email-moved',
  subject: `Your ${PRODUCT_NAME} account signs in with another address`,
  preview: `Our team moved it to {{${DASHBOARD_EMAIL_NEW_SLOT}}}.`,
  eyebrow: 'Security',
  title: 'Your sign-in address changed',
  lines: [
    `Our team moved your ${PRODUCT_NAME} account to {{${DASHBOARD_EMAIL_NEW_SLOT}}}. It signs in with that address from now on, and no longer with this one.`,
  ],
  notes: ['If you did not ask us for this, reply to this email right away.'],
}

export const DASHBOARD_TWO_FACTOR_RESET_LETTER: DashboardSystemLetter = {
  id: 'two-factor-reset',
  subject: `Two-factor authentication is off for your ${PRODUCT_NAME} account`,
  preview: 'Our team turned it off at your request.',
  eyebrow: 'Security',
  title: 'Two-factor authentication is off',
  lines: [
    `At your request, our team turned off two-factor authentication for your ${PRODUCT_NAME} account. Signing in no longer asks for a code from an authenticator app.`,
    'Every session of your account was signed out. Turn it on again from your profile once you are back in.',
  ],
  notes: ['If you did not ask us for this, reply to this email right away.'],
}

export const DASHBOARD_ACCOUNT_DELETED_LETTER: DashboardSystemLetter = {
  id: 'account-deleted',
  subject: `Your ${PRODUCT_NAME} account was deleted`,
  preview: 'The account, and the workspaces only you were in, are gone.',
  eyebrow: 'Account',
  title: 'Your account was deleted',
  lines: [
    `Your ${PRODUCT_NAME} account was deleted, with the workspaces only you were in. You left every other workspace.`,
    'Signing in with this address again starts a new, empty account.',
  ],
  notes: ['If you did not delete it, reply to this email right away.'],
}

export const DASHBOARD_DATABASE_LETTER: DashboardSystemLetter = {
  id: 'database-crowded',
  subject: `The ${PRODUCT_NAME} database is {{${DASHBOARD_DATABASE_SHARE_SLOT}}} percent full`,
  preview: 'Workspaces on the free plan can write nothing new until there is room.',
  eyebrow: 'Service',
  title: 'The database is filling up',
  lines: [
    `The database that every workspace shares is {{${DASHBOARD_DATABASE_SHARE_SLOT}}} percent full. It can hold ${DASHBOARD_DATABASE_MAX_BYTES / 1_000_000_000} GB, and once it is full nobody can send, receive or sign in.`,
    'Until there is room again, workspaces on the free plan can read and delete but write nothing new. Paid workspaces go on as before.',
  ],
  notes: ['This comes once a day for as long as the database is that full.'],
}

export const DASHBOARD_SECRET_LETTERS: DashboardSystemLetter[] = [
  DASHBOARD_CODE_LETTER,
  DASHBOARD_EMAIL_CODE_LETTER,
  DASHBOARD_PASSWORD_RESET_LETTER,
]

export const DASHBOARD_SECRET_LETTER_TEXT_MAX: number = 10_000

export const DASHBOARD_TWO_FACTOR_LETTERS: DashboardSystemLetter[] = [
  DASHBOARD_TWO_FACTOR_ON_LETTER,
  DASHBOARD_TWO_FACTOR_OFF_LETTER,
  DASHBOARD_BACKUP_CODE_LETTER,
  DASHBOARD_TWO_FACTOR_ATTEMPTS_LETTER,
]

export const DASHBOARD_SYSTEM_LETTER_SAMPLES: DashboardSystemLetterSample[] = [
  { letter: DASHBOARD_CODE_LETTER, values: { code: '481516' } },
  {
    letter: DASHBOARD_INVITATION_LETTER,
    values: {
      workspace: 'Acme',
      inviter: 'Ada Lovelace',
      link: `https://example.com${APP_PATHS.DASHBOARD_INVITATION}`,
    },
  },
  { letter: DASHBOARD_TWO_FACTOR_ON_LETTER, values: {}, label: 'Two-factor on' },
  { letter: DASHBOARD_TWO_FACTOR_OFF_LETTER, values: {}, label: 'Two-factor off' },
  {
    letter: DASHBOARD_BACKUP_CODE_LETTER,
    values: { [DASHBOARD_BACKUP_CODES_LEFT_SLOT]: '9' },
    label: 'Backup code used',
  },
  { letter: DASHBOARD_TWO_FACTOR_ATTEMPTS_LETTER, values: {}, label: 'Wrong two-factor codes' },
  {
    letter: DASHBOARD_EMAIL_CODE_LETTER,
    values: { [DASHBOARD_EMAIL_CODE_SLOT]: '602214' },
    label: 'New address code',
  },
  {
    letter: DASHBOARD_EMAIL_CHANGED_LETTER,
    values: { [DASHBOARD_EMAIL_NEW_SLOT]: 'ada@example.org' },
    label: 'Address changed',
  },
  {
    letter: DASHBOARD_EMAIL_MOVED_LETTER,
    values: { [DASHBOARD_EMAIL_NEW_SLOT]: 'ada@example.org' },
    label: 'Address moved by the team',
  },
  { letter: DASHBOARD_TWO_FACTOR_RESET_LETTER, values: {}, label: 'Two-factor turned off by the team' },
  { letter: DASHBOARD_ACCOUNT_DELETED_LETTER, values: {}, label: 'Account deleted' },
  {
    letter: DASHBOARD_DATABASE_LETTER,
    values: { [DASHBOARD_DATABASE_SHARE_SLOT]: '81' },
    label: 'Database nearly full, to the team',
  },
  {
    letter: DASHBOARD_PASSWORD_RESET_LETTER,
    values: {
      [DASHBOARD_RESET_LINK_SLOT]: `https://example.com${APP_PATHS.DASHBOARD_PASSWORD_RESET}?token=sample`,
    },
    label: 'Password reset',
  },
  ...DASHBOARD_NOTICE_LETTER_SAMPLES,
]

export const DASHBOARD_SYSTEM_MAIL_PREVIEW_SUFFIX: string = '.html'

export const dashboardSystemMailPreviewPath = (id: string): string =>
  fillPath(APP_PATHS.BRAND_MAIL, { file: `${id}${DASHBOARD_SYSTEM_MAIL_PREVIEW_SUFFIX}` })

export const DASHBOARD_SYSTEM_MAIL_PUBLIC_DIR: string = '../../web/public'

export const DASHBOARD_SYSTEM_PREVIEW_BRAND: DashboardSystemBrand = {
  name: PRODUCT_NAME,
  home: PRODUCT_SITE_URL,
  logo: APP_PATHS.BRAND_LOGO,
  logoDark: APP_PATHS.BRAND_LOGO_DARK,
  font: APP_PATHS.BRAND_FONT,
  mono: APP_PATHS.BRAND_FONT_MONO,
  dots: APP_PATHS.BRAND_DOTS,
  dotsDark: APP_PATHS.BRAND_DOTS_DARK,
}
