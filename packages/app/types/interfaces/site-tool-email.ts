import type { EmailFrameScheme, EmailPreviewDevice } from '@repo/ui/types/types/mail'
import type { SiteToolExample } from '@/types/interfaces/site-tools'
import type { EmailPictures } from '@/types/types/site-tool-email'
import type { ReactNode, RefObject } from 'react'

export interface SiteToolEmailSourceProps {
  title: string
  hint: string
  choose: string
  accept: string
  label: string
  placeholder: string
  note: string
  value: string
  examples: SiteToolExample[]
  fieldRef?: RefObject<HTMLTextAreaElement | null>
  children?: ReactNode
  onText: (text: string) => void
  onFiles: (files: File[]) => void
  onExample: (id: string) => void
}

export interface SiteToolEmailFrameProps {
  html: string
  pictures?: EmailPictures
  scheme: EmailFrameScheme
  device: EmailPreviewDevice
}

export interface SiteToolEmailViewProps {
  html: string
  pictures?: EmailPictures
  blocked: number
}

export interface SiteToolEmailTextProps {
  text: string
  label: string
  note?: string
  copy?: string
  save: string
  onSave: () => void
}
