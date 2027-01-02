import { getLocale } from '@repo/messages/paraglide/runtime'
import { useCommonChart } from '#ui/hooks/use-common-chart'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { cn } from '#ui/lib/utils'
import { rgb } from '#ui/components/dither-kit/palette'
import type { ChartTooltipProps } from '#ui/types/interfaces/dither-kit'
import { CHART_LAYERS, TOOLTIP_VARIANT, TOOLTIP_VARIANTS } from '#ui/constants/dither-kit'

export function Tooltip({
  labelKey,
  valueFormatter,
  variant = TOOLTIP_VARIANTS.DEFAULT,
  renderContent,
}: ChartTooltipProps) {
  const chart = useCommonChart()
  const show = chart.ready && chart.hoverIndex != null

  const [lastIndex, setLastIndex] = useState(0)
  if (chart.hoverIndex != null && chart.hoverIndex !== lastIndex) {
    setLastIndex(chart.hoverIndex)
  }
  const index = chart.hoverIndex ?? lastIndex

  const heading = chart.heading(index, labelKey)
  const items = chart.itemsAt(index)

  return (
    <AnimatePresence>
      {show && items.length > 0 && (
        <motion.div
          key="dither-tooltip"
          initial={{
            opacity: 0,
            x: '-50%',
            y: '-115%',
            top: chart.tooltipTop,
            left: chart.tooltipLeft,
          }}
          animate={{
            opacity: 1,
            x: '-50%',
            y: '-115%',
            top: chart.tooltipTop,
            left: chart.tooltipLeft,
          }}
          exit={{ opacity: 0 }}
          transition={{
            type: 'spring',
            stiffness: 520,
            damping: 38,
            mass: 0.6,
          }}
          className={cn(
            'pointer-events-none absolute z-10 max-w-64 rounded-md border px-2 py-1 shadow-sm',
            TOOLTIP_VARIANT[variant],
          )}
        >
          {renderContent ? (
            renderContent({ index, heading, items })
          ) : (
            <>
              {heading && (
                <div className="text-muted-foreground mb-0.5 font-mono text-[11px]">{heading}</div>
              )}
              <div className="flex flex-col gap-0.5">
                {items.map((item) => (
                  <div
                    key={item.name}
                    className="text-popover-foreground flex items-center gap-1.5 font-mono text-[11px] tabular-nums"
                    style={{ opacity: item.dimmed ? 0.4 : 1 }}
                  >
                    <span
                      className="size-2 shrink-0 rounded-[1px]"
                      style={{ backgroundColor: rgb(item.seed.fill) }}
                    />
                    <span className="text-muted-foreground min-w-0 truncate">{item.label}</span>
                    <span className="text-foreground ml-auto shrink-0 pl-2">
                      {valueFormatter
                        ? valueFormatter(item.value, item.name)
                        : item.value.toLocaleString(getLocale())}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

Tooltip.chartLayer = CHART_LAYERS.DOM
