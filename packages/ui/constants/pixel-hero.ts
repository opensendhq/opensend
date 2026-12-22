import type { PixelHeroCell, PixelHeroStop } from '#ui/types/interfaces/pixel'

export const PIXEL_HERO_COLUMN: number = 1200

export const PIXEL_HERO_CELLS: PixelHeroCell[] = [
  { from: 0, cell: 8 },
  { from: 1024, cell: 10 },
  { from: 1920, cell: 12 },
]

export const PIXEL_HERO_WIDE: PixelHeroStop[] = [
  { at: -0.6, amount: 0.56, swing: 0.44 },
  { at: -0.14, amount: 0.4, swing: 0.36 },
  { at: -0.02, amount: 0.18, swing: 0.16 },
  { at: 0.07, amount: 0.045, swing: 0.045 },
  { at: 0.56, amount: 0.055, swing: 0.055 },
  { at: 0.72, amount: 0.2, swing: 0.14 },
  { at: 0.84, amount: 0.52, swing: 0.3 },
  { at: 0.94, amount: 0.76, swing: 0.36 },
  { at: 1.1, amount: 0.8, swing: 0.44 },
  { at: 1.6, amount: 0.74, swing: 0.56 },
]

export const PIXEL_HERO_NARROW: PixelHeroStop[] = [
  { at: 0, amount: 0.06, swing: 0.06 },
  { at: 0.5, amount: 0.12, swing: 0.1 },
  { at: 0.8, amount: 0.5, swing: 0.3 },
  { at: 1, amount: 0.8, swing: 0.3 },
]

export const PIXEL_HERO_NARROW_FROM: number = 640

export const PIXEL_HERO_NARROW_UNTIL: number = 1024

export const PIXEL_HERO_NARROW_HEAD: number = 40

export const PIXEL_HERO_NARROW_FOOT: number = 260

export const PIXEL_HERO_CLOUD: number = 320

export const PIXEL_HERO_DETAIL: number = 110

export const PIXEL_HERO_DETAIL_SHARE: number = 0.36

export const PIXEL_HERO_DETAIL_SALT: number = 31

export const PIXEL_HERO_WARP: number = 240

export const PIXEL_HERO_WARP_REACH: number = 150

export const PIXEL_HERO_WARP_SALT: number = 17

export const PIXEL_HERO_COAST: number = 210

export const PIXEL_HERO_COAST_REACH: number = 190

export const PIXEL_HERO_COAST_SALT: number = 5.5

export const PIXEL_HERO_CLOUD_DRIFT: number = 0.03

export const PIXEL_HERO_DETAIL_DRIFT: number = 0.05

export const PIXEL_HERO_FALL: number = 170

export const PIXEL_HERO_FALL_SHARE: number = 0.3

export const PIXEL_HERO_FALL_SWING: number = 0.5
