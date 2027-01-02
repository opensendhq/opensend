import type { ScrollEdges } from '#ui/types/interfaces/hooks'
import { SCROLL_EDGE_TOLERANCE_PX } from '#ui/constants/ui'
import { useEffect, useState } from 'react'

export const useScrollEdges = (): ScrollEdges => {
  const [node, setNode] = useState<HTMLElement | null>(null)
  const [above, setAbove] = useState(false)
  const [below, setBelow] = useState(false)
  const [left, setLeft] = useState(false)
  const [right, setRight] = useState(false)

  useEffect(() => {
    if (!node) return
    let frame = 0

    const measure = () => {
      frame = 0
      const hidden = node.scrollHeight - node.clientHeight - node.scrollTop
      const hiddenRight = node.scrollWidth - node.clientWidth - node.scrollLeft
      setAbove(node.scrollTop > SCROLL_EDGE_TOLERANCE_PX)
      setBelow(hidden > SCROLL_EDGE_TOLERANCE_PX)
      setLeft(Math.abs(node.scrollLeft) > SCROLL_EDGE_TOLERANCE_PX)
      setRight(hiddenRight > SCROLL_EDGE_TOLERANCE_PX)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }

    const sizes = new ResizeObserver(schedule)
    const watchChildren = () => {
      sizes.disconnect()
      sizes.observe(node)
      for (const child of node.children) sizes.observe(child)
      schedule()
    }
    const changes = new MutationObserver(watchChildren)

    watchChildren()
    changes.observe(node, { childList: true })
    node.addEventListener('scroll', schedule, { passive: true })
    document.fonts?.addEventListener('loadingdone', schedule)

    return () => {
      if (frame) cancelAnimationFrame(frame)
      sizes.disconnect()
      changes.disconnect()
      node.removeEventListener('scroll', schedule)
      document.fonts?.removeEventListener('loadingdone', schedule)
    }
  }, [node])

  return { ref: setNode, above, below, left, right }
}
