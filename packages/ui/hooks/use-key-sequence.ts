import { KEY_SEQUENCE_TIMEOUT_MS } from '#ui/constants/focus'
import { isTypingTarget } from '#ui/lib/shortcuts'
import { useCallback, useEffect, useRef } from 'react'

export function useKeySequence(lead: string, onFollow: (key: string) => boolean) {
  const follow = useRef(onFollow)
  const armed = useRef(false)

  useEffect(() => {
    follow.current = onFollow
  })

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined

    const disarm = () => {
      armed.current = false
      clearTimeout(timer)
    }

    const press = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || isTypingTarget(event.target)) {
        disarm()
        return
      }
      const key = event.key.toLowerCase()
      if (armed.current) {
        disarm()
        if (follow.current(key)) event.preventDefault()
        return
      }
      if (key !== lead) return
      armed.current = true
      timer = setTimeout(disarm, KEY_SEQUENCE_TIMEOUT_MS)
    }

    document.addEventListener('keydown', press)
    return () => {
      disarm()
      document.removeEventListener('keydown', press)
    }
  }, [lead])

  return useCallback(() => armed.current, [])
}
