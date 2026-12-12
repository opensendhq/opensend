import { SITE_LEGAL_IN_FORCE, SITE_PRIVACY_IN_FORCE } from '@/constants/site-legal'
import type { DashboardSettingsDocumentGroup } from '@/types/interfaces/dashboard-settings-pages'
import { Lock, Scales, ShieldCheck } from '@phosphor-icons/react'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { openApiPath } from '@repo/api/constants/paths'
import { HTTP_SCHEME_PREFIX } from '@repo/api/constants/urls'
import { m } from '@repo/messages/paraglide/messages'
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
    title: () => m['dashboard.settingsPages.settingsDocumentGroups.legal.title'](),
    description: () => m['dashboard.settingsPages.settingsDocumentGroups.legal.description'](),
    pages: [
      {
        id: 'terms',
        path: APP_PATHS.TERMS,
        name: () => m['dashboard.settingsPages.settingsDocumentGroups.legal.pages.terms.name'](),
        lede: () => m['dashboard.settingsPages.settingsDocumentGroups.legal.pages.terms.lede'](),
        icon: Scales,
        since: SITE_LEGAL_IN_FORCE,
      },
      {
        id: 'privacy',
        path: APP_PATHS.PRIVACY,
        name: () => m['dashboard.settingsPages.settingsDocumentGroups.legal.pages.privacy.name'](),
        lede: () => m['dashboard.settingsPages.settingsDocumentGroups.legal.pages.privacy.lede'](),
        icon: Lock,
        since: SITE_PRIVACY_IN_FORCE,
      },
    ],
  },
  {
    id: 'security',
    title: () => m['dashboard.settingsPages.settingsDocumentGroups.security.title'](),
    description: () => m['dashboard.settingsPages.settingsDocumentGroups.security.description'](),
    pages: [
      {
        id: 'security',
        path: APP_PATHS.SECURITY,
        name: () =>
          m['dashboard.settingsPages.settingsDocumentGroups.security.pages.security.name'](),
        lede: () =>
          m['dashboard.settingsPages.settingsDocumentGroups.security.pages.security.lede'](),
        icon: ShieldCheck,
        since: null,
      },
    ],
  },
]

export const DASHBOARD_SETTINGS_DOCUMENT_OPEN = (): string =>
  m['dashboard.settingsPages.settingsDocumentOpen']()

export const DASHBOARD_SETTINGS_DOCUMENT_MARKDOWN = (): string =>
  m['dashboard.settingsPages.settingsDocumentMarkdown']()

export const dashboardSettingsDocumentOpenLabel = (name: string): string =>
  m['dashboard.settingsPages.settingsDocumentOpenLabel']({ name: name.toLowerCase() })

export const dashboardSettingsDocumentMarkdownLabel = (name: string): string =>
  m['dashboard.settingsPages.settingsDocumentMarkdownLabel']({ name: name.toLowerCase() })
