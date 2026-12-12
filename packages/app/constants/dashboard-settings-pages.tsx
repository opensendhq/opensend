import { SITE_LEGAL_IN_FORCE, SITE_PRIVACY_IN_FORCE } from '@/constants/site-legal'
import type { DashboardSettingsDocumentGroup } from '@/types/interfaces/dashboard-settings-pages'
import { Lock, Scales, ShieldCheck } from '@phosphor-icons/react'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { openApiPath } from '@repo/api/constants/paths'
import { HTTP_SCHEME_PREFIX } from '@repo/api/constants/urls'
import { BACKEND_URL } from '@repo/ui/constants/urls'

export const DESIGN_SYSTEM_UNSUBSCRIBE_ACCENTS: string[] = [
  '#0a0a0b',
  '#0090ff',
  '#30a46c',
  '#9e77ed',
  '#e5484d',
  '#f76b15',
]

export const DASHBOARD_UNSUBSCRIBE_PREVIEW_BUTTON_CLASS: string =
  'inline-flex h-9 items-center rounded-lg px-4 text-sm font-medium text-white'

export const dashboardUnsubscribePreviewAddress = (): string =>
  `${BACKEND_URL.replace(HTTP_SCHEME_PREFIX, '')}${openApiPath(API_PATHS.DASHBOARD_UNSUBSCRIBE)}`

export const DASHBOARD_SETTINGS_DOCUMENT_GROUPS: DashboardSettingsDocumentGroup[] = [
  {
    id: 'legal',
    title: 'Legal',
    description: 'What you agree to, and what we agree to do with your data.',
    pages: [
      {
        id: 'terms',
        path: APP_PATHS.TERMS,
        name: 'Terms of service',
        lede: 'What you agree to when you use the hosted service, and with whom.',
        icon: Scales,
        since: SITE_LEGAL_IN_FORCE,
      },
      {
        id: 'privacy',
        path: APP_PATHS.PRIVACY,
        name: 'Privacy policy',
        lede: 'What is kept about you, for how long, and who else gets it.',
        icon: Lock,
        since: SITE_PRIVACY_IN_FORCE,
      },
    ],
  },
  {
    id: 'security',
    title: 'Security',
    description: 'For your own review, or the one your customers ask you for.',
    pages: [
      {
        id: 'security',
        path: APP_PATHS.SECURITY,
        name: 'Security',
        lede: 'What the software does to keep an account and its mail safe, rule by rule.',
        icon: ShieldCheck,
        since: null,
      },
    ],
  },
]

export const DASHBOARD_SETTINGS_DOCUMENT_OPEN: string = 'Open'

export const DASHBOARD_SETTINGS_DOCUMENT_MARKDOWN: string = 'Markdown'

export const dashboardSettingsDocumentOpenLabel = (name: string): string =>
  `Open the ${name.toLowerCase()} page in a new tab`

export const dashboardSettingsDocumentMarkdownLabel = (name: string): string =>
  `Download the ${name.toLowerCase()} page as Markdown`
