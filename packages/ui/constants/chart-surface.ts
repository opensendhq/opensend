import type { ChartSurfaces } from '#ui/types/interfaces/chart-surface'

export const CHART_SURFACES: ChartSurfaces = {
  DITHER: 'dither',
  PLAIN: 'plain',
}

export const PLAIN_CHART_ID_UNSAFE: RegExp = /[^a-zA-Z0-9_-]/g

export const PLAIN_CHART_DIM: number = 0.25

export const PLAIN_CHART_MARK_DIM: number = 0.45

export const PLAIN_CHART_BAR_RADIUS: number = 3

export const PLAIN_CHART_STACK_GAP: number = 1.5

export const PLAIN_CHART_BAR_STAGGER_S: number = 0.012

export const PLAIN_CHART_BAR_GROW_S: number = 0.45

export const PLAIN_CHART_REVEAL_PAD: number = 8
