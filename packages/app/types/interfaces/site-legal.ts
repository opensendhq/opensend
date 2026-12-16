import type { DocsSection } from '@/types/interfaces/docs'

export interface SiteLegalLink {
  id: string
  label: string
  to?: string
  href?: string
}

export interface SiteLegalSection extends DocsSection {
  links?: SiteLegalLink[]
}

export interface SiteLegalProps {
  lead: string
  rest: string
  since: string
  sinceLabel?: (date: string) => string
  sections: SiteLegalSection[]
}
