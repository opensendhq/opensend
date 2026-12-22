import type { Icon } from '@phosphor-icons/react'
import type { PixelPattern } from '@repo/ui/types/types/pixel'
import type { FeatureTone, StickerSize, StickerTilt, ToneTagSize } from '@repo/ui/types/types/tones'
import type { SegmentedTabItem } from '@repo/ui/types/types/ui'

export interface DesignSystemTonesRow {
  tone: FeatureTone
  usage: string
  icon: Icon
  tag: string
  stickerLabel: string
  sticker: string
}

export interface DesignSystemTonesSwatch {
  id: string
  name: string
  className: string
  utilities: string[]
}

export interface DesignSystemTonesTag {
  id: string
  size: ToneTagSize
  tilted: boolean
  brand?: string
  text: string
}

export interface DesignSystemTonesSticker {
  id: string
  size?: StickerSize
  tilt: StickerTilt
  icon?: Icon
  label?: string
  text: string
}

export interface DesignSystemTonesPattern {
  pattern: PixelPattern
  detail: string
}

export interface DesignSystemTonesStrip {
  id: string
  className?: string
  caption: string
}

export interface DesignSystemTonesStage {
  tone: FeatureTone
  dotted: boolean
  icon: Icon
  title: string
  detail: string
  caption: string
}

export interface DesignSystemTonesView extends SegmentedTabItem {
  detail: string
}

export interface DesignSystemTonesStripFigure {
  icon: Icon
  label: string
  text: string
}

export interface DesignSystemTonesStripCard {
  id: string
  label: string
  mark?: Icon
  figure?: DesignSystemTonesStripFigure
  title?: string
  tone?: FeatureTone
  text: string
  ticks: boolean
}

export interface DesignSystemTonesBand {
  tone: FeatureTone
  title: string
  text: string
}
