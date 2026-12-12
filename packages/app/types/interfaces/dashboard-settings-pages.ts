import type { Icon } from '@phosphor-icons/react'

export interface DesignSystemUnsubscribePage {
  title: string
  message: string
  button: string
  accent: string
  askReason: boolean
  showLogo: boolean
}

export interface DesignSystemUnsubscribePreviewProps {
  page: DesignSystemUnsubscribePage
  name: string
  image: string | null
}

export interface DashboardSettingsDocumentPage {
  id: string
  path: string
  name: () => string
  lede: () => string
  icon: Icon
  since: string | null
}

export interface DashboardSettingsDocumentGroup {
  id: string
  title: () => string
  description: () => string
  pages: DashboardSettingsDocumentPage[]
}

export interface DashboardSettingsDocument {
  id: string
  name: string
  lede: string
  icon: Icon
  href: string
  twin: string
  updated: string | null
}

export interface DashboardSettingsDocumentRowProps {
  document: DashboardSettingsDocument
}
