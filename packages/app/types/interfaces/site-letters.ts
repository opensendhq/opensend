import type { ReactNode } from 'react'

export interface SiteLetter {
  id: string
  title: () => string
  line: () => string
}

export interface SiteLettersProps {
  letters: SiteLetter[]
  children?: ReactNode
}
