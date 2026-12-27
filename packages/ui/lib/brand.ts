import { BRAND_DIM_BELOW } from '#ui/constants/docs'
import type { BrandSource } from '#ui/types/interfaces/docs'
import type { Brand } from '#ui/types/types/docs'

const channelOf = (hex: string, at: number): number => {
  const value = Number.parseInt(hex.slice(at, at + 2), 16) / 255
  return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

const luminanceOf = (hex: string): number =>
  0.2126 * channelOf(hex, 0) + 0.7152 * channelOf(hex, 2) + 0.0722 * channelOf(hex, 4)

export const brandOf = (icon: BrandSource, hex: string = icon.hex): Brand => ({
  path: icon.path,
  title: icon.title,
  hex: `#${hex}`,
  dim: luminanceOf(hex) < BRAND_DIM_BELOW,
})
