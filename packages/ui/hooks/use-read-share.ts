import type { ShareValue } from '#ui/types/interfaces/pixel'
import { type RefObject, useEffect, useState } from 'react'
import { createShareValue } from '#ui/lib/share-value'
import { readShareOf } from '#ui/lib/read-share'

export function useReadShare(target: RefObject<HTMLElement | null>): ShareValue {
  const [share] = useState(() => createShareValue())

  useEffect(() => {
    let frame = 0
    const read = () => {
      frame = 0
      share.set(readShareOf(target.current, window.scrollY))
    }
    const readSoon = () => {
      frame ||= window.requestAnimationFrame(read)
    }

    readSoon()
    window.addEventListener('scroll', readSoon, { passive: true })
    window.addEventListener('resize', readSoon, { passive: true })

    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', readSoon)
      window.removeEventListener('resize', readSoon)
    }
  }, [share, target])

  return share
}
