import { clampUnit } from '#ui/lib/pixel-noise'

export const readShareOf = (node: HTMLElement | null, top: number): number => {
  if (!node || top <= 0) return 0
  const end = top + node.getBoundingClientRect().bottom - window.innerHeight
  return end > 0 ? clampUnit(top / end) : 1
}
