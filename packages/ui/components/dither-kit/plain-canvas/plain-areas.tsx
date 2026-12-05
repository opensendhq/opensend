import { rgb } from '#ui/components/dither-kit/palette'
import {
  PLAIN_CHART_DIM,
  PLAIN_CHART_ID_UNSAFE,
  PLAIN_CHART_REVEAL_PAD,
} from '#ui/constants/chart-surface'
import { STACK_TYPES } from '#ui/constants/dither-kit'
import { useChart } from '#ui/hooks/use-chart'
import { prefersStillMotion } from '#ui/lib/motion-preference'
import { plainAreaPath, plainLinePath } from '#ui/lib/plain-chart'
import type { PlainSeries } from '#ui/types/interfaces/chart-surface'
import { motion } from 'motion/react'
import { useEffect, useId } from 'react'

export function PlainAreas() {
  const ctx = useChart()
  const id = useId().replace(PLAIN_CHART_ID_UNSAFE, '')
  const { width, height } = ctx.plot
  const { animate, revision, markEntranceDone } = ctx
  const still = !animate || prefersStillMotion()
  const stacked = ctx.stackType !== STACK_TYPES.DEFAULT
  const emphasis = ctx.selectedDataKey ?? ctx.focusDataKey
  const marker = ctx.hoverIndex ?? ctx.markerIndex
  const series = ctx.configKeys.flatMap<PlainSeries>((key) => {
    const band = ctx.bands[key]
    if (!band) return []
    return [
      {
        key,
        color: rgb(ctx.seedOf(key).fill),
        top: band.map((entry, index) => ({ x: ctx.xCenter(index), y: ctx.y(entry[1]) })),
        floor: band.map((entry, index) => ({ x: ctx.xCenter(index), y: ctx.y(entry[0]) })),
      },
    ]
  })

  useEffect(() => {
    if (still) markEntranceDone()
  }, [still, revision, markEntranceDone])

  return (
    <>
      <defs>
        <clipPath id={`${id}-reveal`}>
          <motion.rect
            key={revision}
            x={-PLAIN_CHART_REVEAL_PAD}
            y={-PLAIN_CHART_REVEAL_PAD}
            height={height + PLAIN_CHART_REVEAL_PAD * 2}
            initial={{ width: still ? width + PLAIN_CHART_REVEAL_PAD * 2 : 0 }}
            animate={{ width: width + PLAIN_CHART_REVEAL_PAD * 2 }}
            transition={{ duration: still ? 0 : ctx.animationDuration / 1000, ease: 'easeInOut' }}
            onAnimationComplete={markEntranceDone}
          />
        </clipPath>
        {series.map((entry, index) => (
          <linearGradient key={entry.key} id={`${id}-fill-${index}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={entry.color} stopOpacity={stacked ? 0.55 : 0.28} />
            <stop offset="100%" stopColor={entry.color} stopOpacity={stacked ? 0.3 : 0.02} />
          </linearGradient>
        ))}
      </defs>
      <g clipPath={`url(#${id}-reveal)`}>
        {series.map((entry, index) => (
          <g
            key={entry.key}
            className="transition-hover"
            opacity={emphasis !== null && emphasis !== entry.key ? PLAIN_CHART_DIM : 1}
          >
            <path d={plainAreaPath(entry.top, entry.floor)} fill={`url(#${id}-fill-${index})`} />
            <path
              d={plainLinePath(entry.top)}
              fill="none"
              stroke={entry.color}
              strokeWidth={1.75}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </g>
        ))}
      </g>
      {marker === null
        ? null
        : series.map((entry) => {
            const point = entry.top[marker]
            if (!point) return null
            return (
              <g key={entry.key}>
                <line
                  x1={point.x}
                  x2={point.x}
                  y1={point.y}
                  y2={height}
                  stroke={entry.color}
                  strokeOpacity={0.35}
                  strokeWidth={1}
                />
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={3.5}
                  fill={entry.color}
                  className="stroke-background"
                  strokeWidth={2}
                />
              </g>
            )
          })}
    </>
  )
}
