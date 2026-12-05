import { DOCS_SPY_EDGE, DOCS_SPY_JOINER, DOCS_SPY_OFFSET } from '@/constants/docs'
import { useEffect, useState } from 'react'

export function useDocsSpy(ids: string[]): string | null {
  const [active, setActive] = useState<string | null>(null)
  const key = ids.join(DOCS_SPY_JOINER)

  useEffect(() => {
    const list = key ? key.split(DOCS_SPY_JOINER) : []
    let frame = 0
    const read = () => {
      frame = 0
      const root = document.documentElement
      const atEnd = window.innerHeight + window.scrollY >= root.scrollHeight - DOCS_SPY_EDGE
      const passed = list.filter((id) => {
        const heading = document.getElementById(id)
        return heading ? heading.getBoundingClientRect().top <= DOCS_SPY_OFFSET : false
      })
      const last = list[list.length - 1] ?? null
      setActive(atEnd && window.scrollY > 0 ? last : (passed[passed.length - 1] ?? list[0] ?? null))
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
    }
  }, [key])

  return active
}
