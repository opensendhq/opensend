import { ChartContext } from '#ui/components/dither-kit/chart-context'
import { CommonChartContext } from '#ui/components/dither-kit/common-chart-context'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '#ui/lib/utils'
import type { CartesianRow } from '#ui/types/types/dither-kit'
import type { CartesianRootProps } from '#ui/types/interfaces/dither-kit'
import { cartesianLayersOf } from '#ui/lib/cartesian-root'
import { useCartesianRoot } from '#ui/hooks/use-cartesian-root'

export function CartesianRoot<TData extends CartesianRow>(props: CartesianRootProps<TData>) {
  const { Canvas, children, className, interactive = true, onHoverChange } = props
  const { ref, size, margins, ctx, onMove } = useCartesianRoot(props)
  const {
    back: backChildren,
    svg: svgChildren,
    dom: domChildren,
  } = cartesianLayersOf(children)

  return (
    <ChartContext value={ctx}>
      <CommonChartContext value={ctx.common}>
        <div
          ref={ref}
          className={cn('relative h-full w-full', className)}
          onPointerEnter={() => ctx.setMouseInChart(true)}
          onPointerMove={interactive ? (e) => onMove(e.clientX) : undefined}
          onPointerLeave={() => {
            ctx.setMouseInChart(false)
            ctx.setHoverIndex(null)
            onHoverChange?.(null)
          }}
        >
          {ctx.ready && backChildren.length > 0 && (
            <svg
              width={size.width}
              height={size.height}
              className="absolute inset-0 overflow-visible"
              aria-hidden
              role="presentation"
            >
              <g transform={`translate(${margins.left},${margins.top})`}>{backChildren}</g>
            </svg>
          )}
          <Canvas />
          {ctx.ready && (
            <svg
              width={size.width}
              height={size.height}
              className="absolute inset-0 overflow-visible"
              role="img"
              aria-label={m['app.cartesianRoot.chartLabel']()}
            >
              <g transform={`translate(${margins.left},${margins.top})`}>{svgChildren}</g>
            </svg>
          )}
          {domChildren}
        </div>
      </CommonChartContext>
    </ChartContext>
  )
}
