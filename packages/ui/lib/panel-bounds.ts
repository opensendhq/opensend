const toPercent = (px: number, total: number) => (px / total) * 100

export const pixelPanelBounds = (
  groupWidth: number,
  minSize?: number,
  maxSize?: number,
  minPx?: number,
  maxPx?: number,
) => {
  if (!groupWidth) return { min: minPx ? undefined : minSize, max: maxPx ? undefined : maxSize }
  const floor = minPx ? toPercent(minPx, groupWidth) : undefined
  const ceiling = maxPx ? toPercent(maxPx, groupWidth) : undefined
  const min = floor === undefined ? minSize : Math.min(minSize ?? floor, floor)
  const max = ceiling === undefined ? maxSize : Math.min(maxSize ?? ceiling, ceiling)
  return { min, max: min !== undefined && max !== undefined ? Math.max(min, max) : max }
}

export const clampPanelSize = (size: number | undefined, min?: number, max?: number) =>
  size === undefined ? undefined : Math.min(max ?? 100, Math.max(min ?? 0, size))
