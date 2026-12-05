import {
  DASHBOARD_STARTER_END_KEY,
  DASHBOARD_STARTER_ENTER_KEY,
  DASHBOARD_STARTER_HOME_KEY,
  DASHBOARD_STARTER_OPTION_SELECTOR,
  DASHBOARD_STARTER_ROW_HEIGHT,
  DASHBOARD_STARTER_SEEK_FRAMES,
  DASHBOARD_STARTER_STEPS,
} from '@/constants/dashboard-starters'
import { starterColumns, starterMoved } from '@/lib/dashboard-starters'
import type { DashboardStarterKeysOptions } from '@/types/interfaces/dashboard-starters'
import { VIRTUAL_GRID_SCROLLER } from '@repo/ui/constants/ui'
import { useEffect, useRef, type KeyboardEvent } from 'react'

export function useDashboardStarterKeys({
  list,
  ids,
  picked,
  optionId,
  onPick,
  onSubmit,
}: DashboardStarterKeysOptions) {
  const sought = useRef<string | null>(null)

  useEffect(() => {
    if (!list || sought.current !== picked) return
    sought.current = null
    let frames = 0
    let frame = 0
    const reveal = () => {
      const node = document.getElementById(optionId(picked))
      if (node) {
        node.scrollIntoView({ block: 'nearest' })
        return
      }
      const viewport = list.closest<HTMLElement>(VIRTUAL_GRID_SCROLLER)
      if (viewport && frames === 0) {
        const row = list.querySelector(DASHBOARD_STARTER_OPTION_SELECTOR)?.parentElement
        const height = row?.getBoundingClientRect().height ?? DASHBOARD_STARTER_ROW_HEIGHT
        viewport.scrollTop = Math.floor(ids.indexOf(picked) / starterColumns(list)) * height
      }
      frames += 1
      if (frames < DASHBOARD_STARTER_SEEK_FRAMES) frame = requestAnimationFrame(reveal)
    }
    reveal()
    return () => cancelAnimationFrame(frame)
  }, [ids, list, optionId, picked])

  return (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return
    if (event.key === DASHBOARD_STARTER_ENTER_KEY) {
      event.preventDefault()
      onSubmit()
      return
    }
    const step = DASHBOARD_STARTER_STEPS[event.key]
    const next =
      event.key === DASHBOARD_STARTER_HOME_KEY
        ? ids[0]
        : event.key === DASHBOARD_STARTER_END_KEY
          ? ids[ids.length - 1]
          : step
            ? starterMoved(ids, picked, step, starterColumns(list))
            : undefined
    if (next === undefined) return
    event.preventDefault()
    if (next === picked) return
    sought.current = next
    onPick(next)
  }
}
