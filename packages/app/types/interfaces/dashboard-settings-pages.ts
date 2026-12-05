export interface DesignSystemSettingsDocument {
  id: string
  name: string
  file: string
  detail: string
  updated: string
  onRequest?: boolean
}

export interface DesignSystemSettingsDocumentGroup {
  id: string
  title: string
  description: string
  documents: DesignSystemSettingsDocument[]
}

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
}

export interface DesignSystemSettingsDocumentRowProps {
  document: DesignSystemSettingsDocument
}
