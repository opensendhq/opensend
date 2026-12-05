import {
  EMAIL_PREVIEW_BOARD_FIT_WIDTH,
  EMAIL_PREVIEW_BOARD_MIN_ZOOM,
  EMAIL_PREVIEW_BOARD_PEEK_PX,
  EMAIL_PREVIEW_BOARD_SETTLE_MS,
  EMAIL_PREVIEW_BOARD_VIEW_SELECTOR,
  EMAIL_PREVIEW_BOARD_ZOOM_VARIABLE,
} from '#ui/constants/mail'
import { useLatestCallback } from '#ui/hooks/use-latest-callback'
import { prefersStillMotion } from '#ui/lib/motion-preference'
import type { RefObject } from 'react'
import { useEffect, useRef, useState } from 'react'

const viewOffsets = (row: HTMLElement): number[] => {
  const marks = Array.from(row.querySelectorAll(EMAIL_PREVIEW_BOARD_VIEW_SELECTOR))
  const start = marks[0]?.getBoundingClientRect().left ?? 0
  return marks.map((mark) => mark.getBoundingClientRect().left - start)
}

const nearestView = (row: HTMLElement): number => {
  const gaps = viewOffsets(row).map((offset) => Math.abs(offset - row.scrollLeft))
  return gaps.indexOf(Math.min(...gaps))
}

const fitViews = (row: HTMLElement): void => {
  const first = row.querySelector(EMAIL_PREVIEW_BOARD_VIEW_SELECTOR)
  if (!first) return
  const edge = first.getBoundingClientRect().left - row.getBoundingClientRect().left
  const room = row.clientWidth - (edge + row.scrollLeft) * 2 - EMAIL_PREVIEW_BOARD_PEEK_PX
  const fitted = Math.max(EMAIL_PREVIEW_BOARD_MIN_ZOOM, room / EMAIL_PREVIEW_BOARD_FIT_WIDTH)
  row.style.setProperty(EMAIL_PREVIEW_BOARD_ZOOM_VARIABLE, String(Math.min(1, fitted)))
}

const holdWhileSettling = (settling: RefObject<number>): void => {
  window.clearTimeout(settling.current)
  settling.current = window.setTimeout(() => {
    settling.current = 0
  }, EMAIL_PREVIEW_BOARD_SETTLE_MS)
}

export const useEmailPreviewBoard = (active: number, onActive: (index: number) => void) => {
  const [row, setRow] = useState<HTMLDivElement | null>(null)
  const shown = useRef(0)
  const settling = useRef(0)
  const report = useLatestCallback(onActive)

  useEffect(() => {
    if (!row) return
    let frame = 0
    shown.current = 0

    const follow = () => {
      frame = 0
      const nearest = nearestView(row)
      if (nearest < 0 || nearest === shown.current) return
      shown.current = nearest
      report(nearest)
    }
    const onScroll = () => {
      if (settling.current) return holdWhileSettling(settling)
      if (!frame) frame = requestAnimationFrame(follow)
    }
    const sizes = new ResizeObserver(() => {
      holdWhileSettling(settling)
      fitViews(row)
    })

    sizes.observe(row)
    row.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.clearTimeout(settling.current)
      settling.current = 0
      sizes.disconnect()
      row.removeEventListener('scroll', onScroll)
    }
  }, [row, report])

  useEffect(() => {
    if (!row || active === shown.current) return
    const left = viewOffsets(row)[active]
    if (left === undefined) return
    shown.current = active
    holdWhileSettling(settling)
    row.scrollTo({ left, behavior: prefersStillMotion() ? 'auto' : 'smooth' })
  }, [row, active])

  return setRow
}
