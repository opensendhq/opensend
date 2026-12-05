import { HOMEPAGE_PROMPT_CLOSE_MS, HOMEPAGE_PROMPT_POINTER } from '@/constants/homepage-agents'
import type { HomepagePrompt } from '@/types/interfaces/homepage-agents'
import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'

export function useHomepagePrompt(): HomepagePrompt {
  const [open, setOpen] = useState<string | null>(null)
  const [pinned, setPinned] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const hold = () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }

  const close = () => {
    hold()
    setPinned(false)
    setOpen(null)
  }

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )

  return {
    open,
    pinned,
    hold,
    close,
    hover: (id: string, event: PointerEvent) => {
      if (event.pointerType !== HOMEPAGE_PROMPT_POINTER) return
      hold()
      setOpen(id)
    },
    leave: (event: PointerEvent) => {
      if (pinned || event.pointerType !== HOMEPAGE_PROMPT_POINTER) return
      hold()
      timer.current = setTimeout(() => setOpen(null), HOMEPAGE_PROMPT_CLOSE_MS)
    },
    toggle: (id: string) => {
      hold()
      if (open === id && pinned) {
        setPinned(false)
        setOpen(null)
        return
      }
      setPinned(true)
      setOpen(id)
    },
  }
}
