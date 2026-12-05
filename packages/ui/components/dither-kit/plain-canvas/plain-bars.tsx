import { rgb } from '#ui/components/dither-kit/palette'
import {
  PLAIN_CHART_BAR_GROW_S,
  PLAIN_CHART_BAR_RADIUS,
  PLAIN_CHART_BAR_STAGGER_S,
  PLAIN_CHART_DIM,
  PLAIN_CHART_MARK_DIM,
  PLAIN_CHART_STACK_GAP,
} from '#ui/constants/chart-surface'
import { STACK_TYPES } from '#ui/constants/dither-kit'
import { useChart } from '#ui/hooks/use-chart'
import { prefersStillMotion } from '#ui/lib/motion-preference'
import { motion } from 'motion/react'
import { useEffect } from 'react'

export function PlainBars() {
  const ctx = useChart()
  const { animate, animationDuration, revision, markEntranceDone } = ctx
  const still = !animate || prefersStillMotion()
  const stacked = ctx.stackType !== STACK_TYPES.DEFAULT
  const emphasis = ctx.selectedDataKey ?? ctx.focusDataKey
  const marker = ctx.hoverIndex ?? ctx.markerIndex
  const keys = ctx.configKeys

  useEffect(() => {
    if (still) {
      markEntranceDone()
      return
    }
    const timer = setTimeout(markEntranceDone, animationDuration)
    return () => clearTimeout(timer)
  }, [still, revision, animationDuration, markEntranceDone])

  return (
    <>
      {keys.map((key, seriesIndex) => {
        const band = ctx.bands[key]
        if (!band) return null
        return (
          <g
            key={key}
            fill={rgb(ctx.seedOf(key).fill)}
            className="transition-hover"
            opacity={emphasis !== null && emphasis !== key ? PLAIN_CHART_DIM : 1}
          >
            {band.map((entry, index) => {
              const slot = ctx.barSlot(index, seriesIndex, keys.length)
              const top = Math.min(ctx.y(entry[1]), ctx.y(entry[0]))
              const bottom = Math.max(ctx.y(entry[1]), ctx.y(entry[0]))
              const gap = stacked && seriesIndex > 0 ? PLAIN_CHART_STACK_GAP : 0
              const tall = bottom - top - gap
              if (tall <= 0 || slot.width <= 0) return null
              return (
                <motion.rect
                  key={`${revision}:${slot.x}`}
                  x={slot.x}
                  width={slot.width}
                  rx={Math.min(PLAIN_CHART_BAR_RADIUS, slot.width / 2, tall / 2)}
                  initial={still ? false : { y: bottom - gap, height: 0 }}
                  animate={{ y: top, height: tall }}
                  transition={{
                    duration: PLAIN_CHART_BAR_GROW_S,
                    delay: index * PLAIN_CHART_BAR_STAGGER_S,
                    ease: 'easeOut',
                  }}
                  className="transition-hover"
                  opacity={marker !== null && marker !== index ? PLAIN_CHART_MARK_DIM : 1}
                />
              )
            })}
          </g>
        )
      })}
    </>
  )
}
