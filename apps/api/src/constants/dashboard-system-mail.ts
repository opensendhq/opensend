import { DASHBOARD_CODE_MINUTES } from '#api/constants/dashboard-auth'
import { APP_PATHS } from '#api/constants/app-paths'
import { fillPath } from '#api/constants/paths'
import { PRODUCT_NAME, PRODUCT_SITE_URL } from '#api/constants/product-config'
import type {
  DashboardInvitationSlots,
  DashboardSystemBrand,
  DashboardSystemLetter,
  DashboardSystemLetterSample,
  DashboardSystemShades,
} from '#api/types/interfaces/dashboard-system-mail'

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

export const DASHBOARD_SYSTEM_CACHE_JOIN: string = '\n'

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
    'Sign in with this address to join.',
  ],
  action: { label: 'Sign in to join', href: '{{link}}' },
  notes: ['If you do not know {{inviter}}, you can ignore this email.'],
}

export const DASHBOARD_SYSTEM_LETTER_SAMPLES: DashboardSystemLetterSample[] = [
  { letter: DASHBOARD_CODE_LETTER, values: { code: '481516' } },
  {
    letter: DASHBOARD_INVITATION_LETTER,
    values: {
      workspace: 'Acme',
      inviter: 'Ada Lovelace',
      link: `https://example.com${APP_PATHS.DASHBOARD_SIGN_IN}`,
    },
  },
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
