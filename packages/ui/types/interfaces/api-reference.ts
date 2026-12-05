import type { ReactNode } from 'react'
import type { Language } from '#ui/types/types/docs'
import type { SegmentedTabItem } from '#ui/types/types/ui'

export interface ApiReferenceSection {
  id: string
  title: string
  note?: string
  caption?: string
  code: string
  language?: Language
}

export interface ApiSectionsProps {
  sections: ApiReferenceSection[]
  copyLabel: string
  className?: string
}

export interface ApiReferenceProps<T extends string> {
  languages: SegmentedTabItem<T>[]
  language: T
  onLanguageChange: (language: T) => void
  languageLabel: string
  sections: ApiReferenceSection[]
  copyLabel: string
  lead?: ReactNode
  className?: string
}
