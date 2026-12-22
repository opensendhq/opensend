import {
  PIXEL_CLOUD_COLS,
  PIXEL_CLOUD_CUT,
  PIXEL_CLOUD_ROWS,
  PIXEL_EDGE_CLOUD,
  PIXEL_EDGE_POWER,
  PIXEL_EDGE_REACH,
  PIXEL_EDGE_SWING,
  PIXEL_FRAME_DEPTH,
  PIXEL_PATTERNS,
  PIXEL_PROGRESS_FADE,
  PIXEL_PROGRESS_REACH,
  PIXEL_PROGRESS_REACH_SHARE,
  PIXEL_PROGRESS_SALT,
  PIXEL_SCATTER_AMOUNT,
  PIXEL_SCATTER_SHARE,
  PIXEL_STRIP_AMOUNT,
} from '#ui/constants/pixel'
import { pixelHeroAmount } from '#ui/lib/pixel-hero'
import { clampUnit, pixelCloud, pixelHash } from '#ui/lib/pixel-noise'
import type { PixelGrid } from '#ui/types/interfaces/pixel'
import type { PixelPattern } from '#ui/types/types/pixel'

const crumbled = (
  depth: number,
  col: number,
  row: number,
  grid: PixelGrid,
  seed: number,
): number => {
  const reach = Math.min(grid.cols, PIXEL_EDGE_REACH / grid.pitch)
  const near = clampUnit((depth + 0.5) / reach)
  const cloud = pixelCloud(col / PIXEL_EDGE_CLOUD, row / PIXEL_EDGE_CLOUD, seed) - 0.5
  return clampUnit(near ** PIXEL_EDGE_POWER + cloud * PIXEL_EDGE_SWING * near * (1 - near))
}

export const pixelProgressReach = (grid: PixelGrid): number =>
  Math.min(PIXEL_PROGRESS_REACH / grid.pitch, grid.cols * PIXEL_PROGRESS_REACH_SHARE)

export const pixelAmount = (
  pattern: PixelPattern,
  col: number,
  row: number,
  grid: PixelGrid,
  seed: number,
  time: number,
): number => {
  const u = (col + 0.5) / grid.cols
  const v = (row + 0.5) / grid.rows

  switch (pattern) {
    case PIXEL_PATTERNS.HERO:
      return pixelHeroAmount(col, row, grid, seed, time)
    case PIXEL_PATTERNS.STRIP:
      return PIXEL_STRIP_AMOUNT
    case PIXEL_PATTERNS.FRAME: {
      const depth = Math.min(col, row, grid.cols - 1 - col, grid.rows - 1 - row)
      return clampUnit(1 - depth / PIXEL_FRAME_DEPTH)
    }
    case PIXEL_PATTERNS.EDGE_LEFT:
      return crumbled(col, col, row, grid, seed)
    case PIXEL_PATTERNS.EDGE_RIGHT:
      return crumbled(grid.cols - 1 - col, col, row, grid, seed)
    case PIXEL_PATTERNS.RISE:
      return v ** PIXEL_EDGE_POWER
    case PIXEL_PATTERNS.FALL:
      return (1 - v) ** PIXEL_EDGE_POWER
    case PIXEL_PATTERNS.SCATTER:
      return pixelHash(col, row, seed + 1) < PIXEL_SCATTER_SHARE ? PIXEL_SCATTER_AMOUNT : 0
    case PIXEL_PATTERNS.CLOUD: {
      const cloud = pixelCloud(u * PIXEL_CLOUD_COLS, v * PIXEL_CLOUD_ROWS, seed)
      return clampUnit((cloud - PIXEL_CLOUD_CUT) / (1 - PIXEL_CLOUD_CUT))
    }
    case PIXEL_PATTERNS.PROGRESS: {
      const near = clampUnit((grid.front - col) / pixelProgressReach(grid))
      if (pixelHash(col, row, seed + PIXEL_PROGRESS_SALT) >= near) return 0
      return 1 - PIXEL_PROGRESS_FADE * (row / grid.rows)
    }
    default:
      return 0
  }
}
