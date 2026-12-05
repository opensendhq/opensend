import { PANEL_PRESENCE_MS, PRESENCE_STATES } from '#ui/constants/hooks'
import { useAnimations } from '#ui/hooks/use-animations'
import { useEffect, useState } from 'react'

export function usePresence(open: boolean, durationMs = PANEL_PRESENCE_MS) {
  const animations = useAnimations()
  const [exited, setExited] = useState(!open)
  const [still, setStill] = useState(open)
  const [wasOpen, setWasOpen] = useState(open)

  if (open !== wasOpen) {
    setWasOpen(open)
    setStill(open && !exited)
  }

  if (open && exited) setExited(false)

  const duration = animations ? durationMs : 0

  useEffect(() => {
    if (open) return
    const timer = setTimeout(() => setExited(true), duration)
    return () => clearTimeout(timer)
  }, [open, duration])

  return {
    present: open || (!exited && duration > 0),
    state: still ? PRESENCE_STATES.STILL : open ? PRESENCE_STATES.OPEN : PRESENCE_STATES.CLOSED,
  }
}
