import { useLayoutEffect, useState } from 'react'
import type { RefObject } from 'react'

const naturalHeight = (node: HTMLElement): number => {
  const held = node.style.minHeight
  node.style.minHeight = ''
  const height = node.offsetHeight
  node.style.minHeight = held
  return height
}

export function useTallest(ref: RefObject<HTMLElement | null>): number {
  const [tallest, setTallest] = useState(0)

  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return

    let width = 0
    let height = 0
    const observer = new ResizeObserver(() => {
      const natural = naturalHeight(node)
      height = node.offsetWidth === width ? Math.max(height, natural) : natural
      width = node.offsetWidth
      setTallest(height)
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref])

  return tallest
}
