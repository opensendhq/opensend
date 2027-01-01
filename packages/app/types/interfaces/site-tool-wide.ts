import type { Language } from '@repo/ui/types/types/docs'
import type { ReactNode } from 'react'

export interface SiteToolWideProps {
  title: string
  line?: ReactNode
  actions?: ReactNode
  children: ReactNode
}

export interface SiteToolCodeProps {
  name: string
  code: string
  language?: Language
}
