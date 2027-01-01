import type {
  EmailFrameImages,
  EmailFrameScheme,
  EmailPreviewDevice,
} from '#ui/types/types/mail'
import type { Icon } from '@phosphor-icons/react'
import type { ReactEventHandler, RefCallback } from 'react'

export interface FileIconNames {
  FIGMA_LOGO: 'FigmaLogo'
  FILE_DOC: 'FileDoc'
  FILE_IMAGE: 'FileImage'
  FILE_PDF: 'FilePdf'
  FILE_TEXT: 'FileText'
}

export interface EmailFrameSchemes {
  LIGHT: 'light'
  DARK: 'dark'
}

export interface EmailBodyFrameProps {
  html: string
  title: string
  scheme?: EmailFrameScheme
  minHeight?: number
  className?: string
  inlineImages?: EmailFrameImages
  ownImages?: string
}

export interface EmailFrameHeight {
  ref: RefCallback<HTMLIFrameElement>
  height: number
  drawn: boolean
  onLoad: ReactEventHandler<HTMLIFrameElement>
}

export interface EmailPreviewDevices {
  DESKTOP: 'desktop'
  PHONE: 'phone'
}

export interface EmailPreviewProps {
  subject: string
  from?: string
  html?: string | null
  text?: string | null
  device?: EmailPreviewDevice
  title: string
  subjectFallback: string
  emptyLabel: string
  className?: string
}

export interface EmailPreviewBoardOption<T extends string> {
  value: T
  label: string
  icon: Icon
}

export interface EmailPreviewBoardView {
  device: EmailPreviewDevice
  scheme: EmailFrameScheme
}

export interface EmailPreviewBoardProps {
  subject: string
  from?: string
  html?: string | null
  text?: string | null
  title: string
  subjectFallback: string
  emptyLabel: string
  devices: EmailPreviewBoardOption<EmailPreviewDevice>[]
  schemes: EmailPreviewBoardOption<EmailFrameScheme>[]
  view: EmailPreviewBoardView
  onViewChange: (view: EmailPreviewBoardView) => void
  note?: string
  className?: string
}

export interface EmailPreviewBoardLabelProps {
  device: EmailPreviewBoardOption<EmailPreviewDevice>
  scheme: EmailPreviewBoardOption<EmailFrameScheme>
  active: boolean
}

export interface EmailPreviewBoardSheetProps {
  device: EmailPreviewDevice
  scheme: EmailFrameScheme
  subject: string
  from?: string
  html?: string | null
  text?: string | null
  title: string
  subjectFallback: string
}
