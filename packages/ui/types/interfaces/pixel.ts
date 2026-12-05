import type { PixelMode, PixelPattern } from '#ui/types/types/pixel'
import type { CSSProperties } from 'react'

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
}

export interface PixelModes {
  MOSAIC: 'mosaic'
  DITHER: 'dither'
}

export interface PixelLook {
  mode: PixelMode
  spread: number
  ceiling: number
}

export interface PixelGrid {
  cols: number
  rows: number
}

export interface PixelFieldOptions {
  pattern: PixelPattern
  cell: number
  gap: number
  seed: number
  staged: boolean
}

export interface PixelFieldHandle {
  play: () => () => void
  settle: () => void
  dispose: () => void
}

export interface PixelFieldProps {
  pattern?: PixelPattern
  cell?: number
  gap?: number
  seed?: number
  alive?: boolean
  className?: string
  style?: CSSProperties
}

export interface PixelCornerCell {
  x: number
  y: number
  alpha: number
}

export interface PixelStripProps {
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
