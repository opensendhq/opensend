import {
  PIXEL_HERO_CLOUD,
  PIXEL_HERO_CLOUD_DRIFT,
  PIXEL_HERO_COAST,
  PIXEL_HERO_COAST_REACH,
  PIXEL_HERO_COAST_SALT,
  PIXEL_HERO_DETAIL,
  PIXEL_HERO_DETAIL_DRIFT,
  PIXEL_HERO_DETAIL_SALT,
  PIXEL_HERO_DETAIL_SHARE,
  PIXEL_HERO_FALL,
  PIXEL_HERO_FALL_SHARE,
  PIXEL_HERO_FALL_SWING,
  PIXEL_HERO_NARROW,
  PIXEL_HERO_NARROW_FOOT,
  PIXEL_HERO_NARROW_FROM,
  PIXEL_HERO_NARROW_HEAD,
  PIXEL_HERO_NARROW_UNTIL,
  PIXEL_HERO_WARP,
  PIXEL_HERO_WARP_REACH,
  PIXEL_HERO_WARP_SALT,
  PIXEL_HERO_WIDE,
} from '#ui/constants/pixel-hero'
import { clampUnit, easeUnit, pixelCloud } from '#ui/lib/pixel-noise'
import type { PixelGrid, PixelHeroStop } from '#ui/types/interfaces/pixel'

const stopAt = (stops: PixelHeroStop[], along: number): PixelHeroStop => {
  const after = stops.findIndex((stop) => stop.at > along)
  const last = stops[stops.length - 1] as PixelHeroStop
  if (after === -1) return last
  const next = stops[after] as PixelHeroStop
  if (after === 0) return next
  const previous = stops[after - 1] as PixelHeroStop
  const share = easeUnit((along - previous.at) / (next.at - previous.at))
  return {
    at: along,
    amount: previous.amount + (next.amount - previous.amount) * share,
    swing: previous.swing + (next.swing - previous.swing) * share,
  }
}

const cloudAt = (x: number, y: number, seed: number, time: number): number => {
  const bend =
    (pixelCloud(x / PIXEL_HERO_WARP, y / PIXEL_HERO_WARP, seed + PIXEL_HERO_WARP_SALT) - 0.5) *
    PIXEL_HERO_WARP_REACH
  const broad = pixelCloud(
    (x + bend) / PIXEL_HERO_CLOUD + time * PIXEL_HERO_CLOUD_DRIFT,
    (y - bend) / PIXEL_HERO_CLOUD,
    seed,
  )
  const fine = pixelCloud(
    (x - bend) / PIXEL_HERO_DETAIL - time * PIXEL_HERO_DETAIL_DRIFT,
    (y + bend) / PIXEL_HERO_DETAIL + time * PIXEL_HERO_DETAIL_DRIFT,
    seed + PIXEL_HERO_DETAIL_SALT,
  )
  return broad * (1 - PIXEL_HERO_DETAIL_SHARE) + fine * PIXEL_HERO_DETAIL_SHARE
}

const mixed = (from: number, to: number, share: number): number => from + (to - from) * share

const openAmount = (along: number, cloud: number): number => {
  const stop = stopAt(PIXEL_HERO_WIDE, along)
  return stop.amount + stop.swing * cloud
}

const narrowAmount = (along: number, y: number, cloud: number): number => {
  const calm = stopAt(PIXEL_HERO_NARROW, 0)
  const stop = stopAt(PIXEL_HERO_NARROW, along)
  const below = (y - PIXEL_HERO_NARROW_HEAD) / (PIXEL_HERO_NARROW_FOOT - PIXEL_HERO_NARROW_HEAD)
  const strength = 1 - easeUnit(clampUnit(below))
  return mixed(calm.amount, stop.amount, strength) + mixed(calm.swing, stop.swing, strength) * cloud
}

const footStrength = (y: number, grid: PixelGrid, cloud: number): number => {
  const height = grid.rows * grid.pitch
  const above = (height - y) / Math.min(PIXEL_HERO_FALL, height * PIXEL_HERO_FALL_SHARE)
  if (above >= 1) return 1
  return easeUnit(clampUnit(above + cloud * PIXEL_HERO_FALL_SWING * (1 - above)))
}

export const pixelHeroAmount = (
  col: number,
  row: number,
  grid: PixelGrid,
  seed: number,
  time: number,
): number => {
  const x = (col + 0.5) * grid.pitch - grid.left
  const y = (row + 0.5) * grid.pitch
  const cloud = (cloudAt(x, y, seed, time) - 0.5) * 2
  const coast =
    (pixelCloud(PIXEL_HERO_COAST_SALT, y / PIXEL_HERO_COAST, seed) - 0.5) * PIXEL_HERO_COAST_REACH
  const along = (x + coast) / grid.column
  const width = clampUnit(
    (grid.column - PIXEL_HERO_NARROW_FROM) / (PIXEL_HERO_NARROW_UNTIL - PIXEL_HERO_NARROW_FROM),
  )
  const open = width > 0 ? openAmount(along, cloud) : 0
  const narrow = width < 1 ? narrowAmount(along, y, cloud) : 0
  return clampUnit(mixed(narrow, open, width)) * footStrength(y, grid, cloud)
}
