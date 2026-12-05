import type { EmailThumbLayout } from '#ui/types/types/email-thumb'

export interface EmailThumbLayouts {
  START: 'start'
  CENTER: 'center'
  SPLIT: 'split'
}

export interface EmailThumbBar {
  id: string
  className: string
}

export interface EmailThumbProps {
  layout?: EmailThumbLayout
  html?: string
  title?: string
  className?: string
}
