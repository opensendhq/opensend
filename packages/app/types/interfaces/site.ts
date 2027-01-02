import type { HomepageFact } from '@/types/interfaces/homepage'
import type { BlogTagId } from '@/types/types/blog'
import type { HomepageIcon, HomepageLinkNote } from '@/types/types/homepage'
import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'
import type { ToneIconProps } from '@repo/ui/types/interfaces/tones'
import type { Language } from '@repo/ui/types/types/docs'
import type { FeatureTone } from '@repo/ui/types/types/tones'
import type { ComponentType, ReactElement, ReactNode, RefObject } from 'react'

export interface SitePageProps {
  tone: FeatureTone
  related?: boolean
  closing?: boolean
  children: ReactNode
}

export interface SiteProgressProps {
  target: RefObject<HTMLElement | null>
}

export interface SiteHeroTag {
  icon?: ComponentType<ToneIconProps>
  brand?: string
  plain?: boolean
  label: string
  to?: string
}

export interface SiteHeroProps {
  lead: string
  rest: string
  docs?: string
  docsLabel?: string
  note?: HomepageLinkNote
  aside?: ReactNode
  wideAside?: boolean
  tag?: SiteHeroTag
  actions?: ReactNode
  ownServer?: boolean
  steady?: boolean
  swapKey?: string
  children?: ReactNode
}

export interface SiteIntroProps {
  icon: ComponentType<ToneIconProps>
  plain?: boolean
  label: string
  lead: string
  rest?: string
  className?: string
  children?: ReactNode
}

export interface SiteStep {
  id: string
  icon: ComponentType<ToneIconProps>
  title: () => string
  line: () => string
}

export interface SiteStepsProps {
  steps: SiteStep[]
  label: string
  figures: Record<string, ReactNode>
  tallest?: string | string[]
  reversed?: boolean
  cycleMs?: number
  className?: string
}

export interface SiteFigureProps {
  lead?: string
  rest?: string
  className?: string
  children: ReactNode
}

export interface SiteWindowProps {
  label: string
  title?: ReactNode
  className?: string
  children: ReactNode
}

export interface SiteTextCardProps {
  icon: ComponentType<ToneIconProps>
  title: string
  text: string
  copy: string
  className?: string
}

export interface SiteSnippetProps {
  code: string
  language?: Language
  caption: ReactNode
  copyLabel: string
  className?: string
}

export interface SiteLinkCell {
  id: string
  to: string
  title: string
  lede: string
  icon?: HomepageIcon
  mark?: string
  note?: HomepageLinkNote
}

export interface SiteLinkCellsProps {
  heading: string
  cells: SiteLinkCell[]
  children?: ReactNode
}

export interface SitePostsProps {
  tag: BlogTagId
}

export interface SiteEndStripProps {
  line: string
  children: ReactNode
}

export interface SiteStatePlainProps {
  lead: string
  rest: string
}

export interface SiteSamplesProps {
  sample: DashboardDocsSample
  answer?: boolean
  className?: string
}

export interface SiteMethodsProps {
  resources: string[]
  className?: string
}

export interface SiteBandProps {
  icon: ComponentType<ToneIconProps>
  label: string
  lead: string
  rest?: string
  tone?: FeatureTone
  facts?: HomepageFact[]
  children?: ReactNode
}

export interface SiteCardHeadProps {
  icon: ComponentType<ToneIconProps>
  children: ReactNode
}

export interface SiteMarkPairProps {
  icon?: ComponentType<ToneIconProps>
  brand?: string
}

export interface SiteRowsCardProps extends SiteMarkPairProps {
  title: string
  line: string
  items: PropertyListItem[]
  children?: ReactNode
}

export interface SiteCardProps {
  icon: ComponentType<ToneIconProps>
  title: string
  children: ReactNode
}

export interface SiteGateProps {
  prerendered?: boolean
  className?: string
  children: ReactElement
}

export interface SiteStepCellsProps {
  steps: HomepageFact[]
  className?: string
}

export interface SitePageModule {
  default: ComponentType
}

export type SitePageLoader = () => Promise<SitePageModule>

export interface SiteLoadedPageProps {
  load: SitePageLoader
}

export interface SiteStateProps {
  code: string
  icon: ComponentType<ToneIconProps>
  label: string
  lead: string
  rest: string
  tone?: FeatureTone
  children?: ReactNode
}

export interface SiteStateLink {
  id: string
  to: string
  icon: ComponentType<ToneIconProps>
  tone: FeatureTone
  title: () => string
  line: () => string
}

export interface SiteOfflineProps {
  onRetry: () => void
}
