import type { InView } from '#ui/types/interfaces/hooks'
import { useEffect, useState } from 'react'

export function useInView(): InView {
  const [node, setNode] = useState<Element | null>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    if (!node || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver((entries) => {
      const last = entries[entries.length - 1]
      if (last) setInView(last.isIntersecting)
    })
    observer.observe(node)
    return () => {
      observer.disconnect()
      setInView(false)
    }
  }, [node])

  return { ref: setNode, inView }
}
