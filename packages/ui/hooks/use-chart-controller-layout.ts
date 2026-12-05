import type { UseChartControllerLayoutOptions } from '#ui/types/interfaces/dither-kit'
import { useCallback, useMemo, useState } from 'react'

export function useChartControllerLayout({
  margins,
  dimensions,
  revision,
  animate,
}: UseChartControllerLayoutOptions) {
  const { top: mTop, right: mRight, bottom: mBottom, left: mLeft } = margins
  const stableMargins = useMemo(
    () => ({ top: mTop, right: mRight, bottom: mBottom, left: mLeft }),
    [mTop, mRight, mBottom, mLeft],
  )

  const plotWidth = Math.max(0, dimensions.width - mLeft - mRight)
  const plotHeight = Math.max(0, dimensions.height - mTop - mBottom)
  const ready = plotWidth > 0 && plotHeight > 0

  const [entrance, setEntrance] = useState({ revision, done: !animate })
  if (entrance.revision !== revision) {
    setEntrance({ revision, done: !animate })
  }
  const entranceDone = entrance.revision === revision ? entrance.done : !animate
  const markEntranceDone = useCallback(() => setEntrance({ revision, done: true }), [revision])

  return {
    mTop,
    mLeft,
    stableMargins,
    plotWidth,
    plotHeight,
    ready,
    entranceDone,
    markEntranceDone,
  }
}
