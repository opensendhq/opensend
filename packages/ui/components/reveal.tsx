import {
  REVEAL_AMOUNTS,
  REVEAL_ATTRIBUTE,
  REVEAL_DEFAULT_FROM,
  REVEAL_DEFAULT_TAG,
  REVEAL_DEFAULT_WHEN,
  REVEAL_DISTANCE,
  REVEAL_DURATION,
  REVEAL_LENGTH_UNIT,
  REVEAL_MARGIN,
  REVEAL_STAGGER,
  REVEAL_STAGGER_CAP,
  REVEAL_STATES,
  REVEAL_UNIT,
  REVEAL_WHENS,
  TAGS,
  TRAVEL,
} from '#ui/constants/ui'
import { prefersStillMotion } from '#ui/lib/motion-preference'
import { isBelowScreen, watchSeen } from '#ui/lib/reveal'
import type { RevealProps } from '#ui/types/types/ui'
import type { CSSProperties } from 'react'
import { useEffect, useRef } from 'react'

export function Reveal({
  as = REVEAL_DEFAULT_TAG,
  from = REVEAL_DEFAULT_FROM,
  when = REVEAL_DEFAULT_WHEN,
  enabled = true,
  delay = 0,
  index = 0,
  stagger = REVEAL_STAGGER,
  distance = REVEAL_DISTANCE,
  duration = REVEAL_DURATION,
  once = true,
  amount,
  margin = REVEAL_MARGIN,
  style,
  children,
  ...props
}: RevealProps) {
  const node = useRef<HTMLDivElement>(null)
  const Component = TAGS[as] as 'div'
  const threshold = amount === REVEAL_AMOUNTS.ALL ? 1 : typeof amount === 'number' ? amount : 0
  const waits = enabled && when === REVEAL_WHENS.SEEN

  useEffect(() => {
    const element = node.current
    if (!waits || !element || prefersStillMotion()) return
    const below = isBelowScreen(element)
    if (!below && once) return
    if (below) element.setAttribute(REVEAL_ATTRIBUTE, REVEAL_STATES.WAIT)

    const stop = watchSeen(element, margin, threshold, (seen) => {
      if (seen) {
        element.setAttribute(REVEAL_ATTRIBUTE, REVEAL_STATES.SHOW)
        if (once) stop()
        return
      }
      if (!once) element.setAttribute(REVEAL_ATTRIBUTE, REVEAL_STATES.WAIT)
    })

    return stop
  }, [waits, once, margin, threshold])

  if (!enabled) {
    return (
      <Component style={style} {...props}>
        {children}
      </Component>
    )
  }

  const travel = TRAVEL[from]
  const wait = delay + Math.min(index, REVEAL_STAGGER_CAP) * stagger
  const moved = {
    '--reveal-x': `${travel.x * distance}${REVEAL_LENGTH_UNIT}`,
    '--reveal-y': `${travel.y * distance}${REVEAL_LENGTH_UNIT}`,
    '--reveal-delay': `${wait}${REVEAL_UNIT}`,
    '--reveal-duration': `${duration}${REVEAL_UNIT}`,
    ...style,
  } as CSSProperties

  return (
    <Component
      ref={node}
      data-reveal={when === REVEAL_WHENS.LOAD ? REVEAL_STATES.LOAD : REVEAL_STATES.REST}
      style={moved}
      {...props}
    >
      {children}
    </Component>
  )
}
