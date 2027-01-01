import type { DocsTableBlock } from '@/types/interfaces/docs'
import type { HomepageIcon } from '@/types/types/homepage'
import type { ReactNode } from 'react'

export interface DocsService {
  icon?: HomepageIcon
  brand?: string
}

export interface DocsServiceMarkProps {
  name: string
}

export interface DocsServiceHeadProps {
  title: string
}

export interface DocsServiceRowProps {
  name: string
  children: ReactNode
}

export interface DocsTableProps {
  block: DocsTableBlock
  links?: Record<string, string>
}
