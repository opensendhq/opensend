import {
  BRAND_BLANK,
  BRAND_ICON_SCALE,
  BRAND_ICON_SCALES,
  BRAND_ICON_WEIGHTS,
  BRAND_VIEW_BOX,
} from '#ui/constants/docs'
import type { BrandShape } from '#ui/types/interfaces/docs'
import { IconBase } from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'
import { createElement, forwardRef } from 'react'

const fitted = (viewBox: string, scale: number): string => {
  const [left = 0, top = 0, width = 0, height = 0] = viewBox.split(' ').map(Number)
  const side = Math.max(width, height) / scale
  return [left + (width - side) / 2, top + (height - side) / 2, side, side].join(' ')
}

export const shapeIcon = (
  { path, viewBox = BRAND_VIEW_BOX, evenOdd = false, stroke }: BrandShape,
  scale: number = BRAND_ICON_SCALE,
): Icon => {
  const box = fitted(viewBox, scale)

  return forwardRef((props, ref) =>
    createElement(
      IconBase,
      { viewBox: box, overflow: 'visible', weights: BRAND_ICON_WEIGHTS, ...props, ref },
      createElement('path', {
        d: path,
        fillRule: evenOdd ? 'evenodd' : undefined,
        stroke: stroke ? 'currentColor' : undefined,
        strokeWidth: stroke,
      }),
    ),
  )
}

export const brandIcon = (brands: Record<string, BrandShape>, name: string): Icon =>
  shapeIcon(brands[name] ?? BRAND_BLANK, BRAND_ICON_SCALES[name])
