import type { Icon } from '@phosphor-icons/react'

export interface SiteToolReferenceSource {
  to: string
  label: string
}

export interface SiteToolReferenceProps {
  icon: Icon
  label: string
  lead: string
  rest: string
  source?: SiteToolReferenceSource
  table: string
  head: string[]
  rows: string[][]
  code?: boolean
}
