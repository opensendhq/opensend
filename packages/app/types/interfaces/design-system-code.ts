import type { Language } from '@repo/ui/types/types/docs'

export interface DesignSystemCodeTab {
  value: string
  label: string
  mark: string
  language: Language
  code: string
}

export interface DesignSystemCodeFile {
  name: string
  icon: boolean
  language?: Language
  code: string
}

export interface DesignSystemCodeMark {
  mark: string
  label: string
}
