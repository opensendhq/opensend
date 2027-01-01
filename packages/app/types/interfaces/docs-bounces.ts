import type { BounceSource } from '@/types/interfaces/bounce-codes'
import type { DocsPageHead, DocsSection } from '@/types/interfaces/docs'
import type { DocsBlock } from '@/types/types/docs'
import type { DocsBounceGroup } from '@/types/types/docs-bounces'

export interface DocsBounceGroups {
  GMAIL: 'gmail'
  MICROSOFT: 'microsoft'
  YAHOO: 'yahoo'
  ANY: 'any'
}

export interface DocsBounceHead extends DocsPageHead {
  label: string
  group: DocsBounceGroup
}

export interface DocsBounceParts {
  message: string
  means: DocsBlock[]
  cause: DocsBlock[]
  fixes: DocsSection[]
  again: string
  alike: string[][]
  decoder: string
  sources: BounceSource[]
  links?: Record<string, string>
}
