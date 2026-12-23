import { SETTLED_VIEW_MS } from '#ui/constants/hooks'
import { useEffect, useState } from 'react'

export const useSettledView = (shown: boolean): boolean => {
  const [settled, setSettled] = useState(false)

  useEffect(() => {
    if (!shown) return undefined
    let timer = 0
    const wait = () => {
      window.clearTimeout(timer)
      setSettled(false)
      timer = window.setTimeout(() => setSettled(true), SETTLED_VIEW_MS)
    }
    wait()
    window.addEventListener('focus', wait)
    document.addEventListener('visibilitychange', wait)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('focus', wait)
      document.removeEventListener('visibilitychange', wait)
      setSettled(false)
    }
  }, [shown])

  return settled
}
