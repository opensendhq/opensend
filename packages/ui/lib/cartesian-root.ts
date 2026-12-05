import { Children, isValidElement, type ReactNode } from 'react'
import type { ChartLayer } from '#ui/types/types/dither-kit'
import type { CartesianChildLayers, ChartLayeredComponent } from '#ui/types/interfaces/dither-kit'
import { CHART_LAYERS } from '#ui/constants/dither-kit'

export function layerOf(node: ReactNode): ChartLayer {
  if (!isValidElement(node) || typeof node.type === 'string') return CHART_LAYERS.SVG
  return (node.type as ChartLayeredComponent).chartLayer ?? CHART_LAYERS.SVG
}

export function cartesianLayersOf(children: ReactNode): CartesianChildLayers {
  const back: ReactNode[] = []
  const svg: ReactNode[] = []
  const dom: ReactNode[] = []
  Children.forEach(children, (child) => {
    const layer = layerOf(child)
    if (layer === CHART_LAYERS.BACK) back.push(child)
    else if (layer === CHART_LAYERS.DOM) dom.push(child)
    else svg.push(child)
  })
  return { back, svg, dom }
}
