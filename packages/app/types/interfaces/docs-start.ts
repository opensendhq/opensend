import type { HomepageIcon } from '@/types/types/homepage'
import type { FeatureTone } from '@repo/ui/types/types/tones'
import type { ReactNode } from 'react'

export interface DocsStartLink {
  id: string
  to: string
  icon: HomepageIcon
  tone: FeatureTone
  title: () => string
  line: () => string
}

export interface DocsStartHeroProps {
  title: string
  lede: string
  children?: ReactNode
}
