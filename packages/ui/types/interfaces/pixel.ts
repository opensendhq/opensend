import type { PixelMode, PixelPattern } from '#ui/types/types/pixel'
import type { CSSProperties, ReactNode } from 'react'

export interface PixelPatterns {
  HERO: 'hero'
  STRIP: 'strip'
  FRAME: 'frame'
  EDGE_LEFT: 'edge-left'
  EDGE_RIGHT: 'edge-right'
  RISE: 'rise'
  FALL: 'fall'
  SCATTER: 'scatter'
  CLOUD: 'cloud'
  PROGRESS: 'progress'
}

export interface PixelModes {
  MOSAIC: 'mosaic'
  DITHER: 'dither'
  STEPPED: 'stepped'
}

export interface PixelLook {
  mode: PixelMode
  spread: number
  ceiling: number
  gap: number
  alphas: number[]
  deep: boolean
}

export interface PixelGrid {
  cols: number
  rows: number
  pitch: number
  left: number
  column: number
  front: number
}

export interface PixelHeroCell {
  from: number
  cell: number
}

export interface PixelHeroStop {
  at: number
  amount: number
  swing: number
}

export interface PixelFieldOptions {
  pattern: PixelPattern
  cell?: number
  gap?: number
  seed: number
  staged: boolean
  share?: number
}

export interface PixelFieldHandle {
  play: () => () => void
  settle: () => void
  fill: (share: number) => void
  dispose: () => void
}

export interface PixelEarlyOptions {
  pattern: PixelPattern
  cell?: number
  gap?: number
  seed: number
}

export interface PixelEarly {
  field: PixelFieldHandle
  release: () => void
}

export interface PixelSurface extends HTMLCanvasElement {
  pixelEarly?: PixelEarly
}

export interface ShareValue {
  get: () => number
  set: (value: number) => void
  watch: (heard: (value: number) => void) => () => void
}

export interface PixelFieldProps {
  pattern?: PixelPattern
  cell?: number
  gap?: number
  seed?: number
  alive?: boolean
  early?: boolean
  share?: ShareValue
  className?: string
  style?: CSSProperties
}

export interface PixelGroundProps {
  className?: string
}

export interface PixelProgressProps {
  share: ShareValue
  className?: string
}

export interface PixelTallyRow {
  id: string
  label: string
  value: string
  count: number
  total?: number
}

export interface PixelTallyGroup {
  id: string
  label?: string
  rows: PixelTallyRow[]
}

export interface PixelTallySquaresProps {
  count: number
  total?: number
  lines?: number
  className?: string
}

export interface PixelTallyProps {
  caption: string
  unit: string
  groups: PixelTallyGroup[]
  total?: number
  lines?: number
  code?: boolean
  rowLabel?: (label: string) => ReactNode
  className?: string
}

export interface PixelCornerCell {
  x: number
  y: number
  alpha: number
}

export interface PixelStripProps {
  wide?: boolean
  className?: string
}

export interface PixelCornerProps {
  flipped?: boolean
  className?: string
}

export interface PixelLoaderProps extends React.HTMLAttributes<HTMLSpanElement> {
  className?: string
}

export interface PixelGlyphsProps {
  text: string
  label?: string
  live?: boolean
  className?: string
}

export interface PixelGlyphCell {
  x: number
  y: number
  alpha: number
  live: boolean
}
