import type {
  FeatureTone,
  StepListSize,
  StickerSize,
  StickerTilt,
  ToneTagSize,
} from '#ui/types/types/tones'
import type { SegmentedTabItem } from '#ui/types/types/ui'
import type { IconWeight } from '@phosphor-icons/react'
import type { ComponentType, ReactNode } from 'react'

export interface FeatureTones {
  NEUTRAL: 'neutral'
  BLUE: 'blue'
  VIOLET: 'violet'
  GREEN: 'green'
  AMBER: 'amber'
  CLOUDFLARE: 'cloudflare'
  AMAZON_SES: 'amazon-ses'
  PLATFORM: 'platform'
}

export interface ToneIconProps {
  className?: string
  weight?: IconWeight
}

export interface ToneTagSizes {
  SM: 'sm'
  MD: 'md'
  AUTO: 'auto'
}

export interface StickerSizes {
  MD: 'md'
  LG: 'lg'
}

export interface StepListSizes {
  DEFAULT: 'default'
  COMPACT: 'compact'
}

export interface StickerTilts {
  NONE: 'none'
  LEFT: 'left'
  RIGHT: 'right'
}

export interface ToneTagProps {
  icon?: ComponentType<ToneIconProps>
  mark?: ReactNode
  plain?: boolean
  tone?: FeatureTone
  size?: ToneTagSize
  tilted?: boolean
  className?: string
  children: ReactNode
}

export interface StickerProps {
  icon?: ComponentType<ToneIconProps>
  label?: ReactNode
  tone?: FeatureTone
  size?: StickerSize
  tilt?: StickerTilt
  className?: string
  children: ReactNode
}

export interface FigureStageProps {
  tone?: FeatureTone
  dotted?: boolean
  className?: string
  plateClassName?: string
  children: ReactNode
}

export interface StepListItem {
  id: string
  icon: ComponentType<ToneIconProps>
  title: ReactNode
  description?: ReactNode
}

export interface StepListProps {
  items: StepListItem[]
  value: string
  onValueChange: (value: string) => void
  label: string
  playing?: boolean
  duration?: number
  tone?: FeatureTone
  size?: StepListSize
  className?: string
}

export interface StripCardProps {
  label: ReactNode
  mark?: ReactNode
  figure?: ReactNode
  title?: ReactNode
  tone?: FeatureTone
  ticks?: boolean
  className?: string
  figureClassName?: string
  children?: ReactNode
}

export interface ToneBandProps {
  tone?: FeatureTone
  edges?: boolean
  className?: string
  children: ReactNode
}

export interface FigureTabsProps<T extends string = string> {
  items: readonly SegmentedTabItem<T>[]
  value: T
  onValueChange: (value: T) => void
  tone?: FeatureTone
  turn?: number
  rail?: boolean
  className?: string
  'aria-label': string
}

export interface FigureLinkItem {
  value: string
  label: ReactNode
  href: string
  icon: ComponentType<ToneIconProps>
  meta?: ReactNode
}

export interface FigureLinksProps {
  items: FigureLinkItem[]
  value: string
  tone?: FeatureTone
  keepLabels?: boolean
  wrapped?: boolean
  className?: string
  'aria-label': string
}

export interface ToneTileProps {
  icon: ComponentType<ToneIconProps>
  tone?: FeatureTone
  lively?: boolean
  className?: string
}
