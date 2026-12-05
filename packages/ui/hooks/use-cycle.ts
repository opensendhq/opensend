import { useEffect, useState } from 'react'

export function useCycle(length: number, ms: number, enabled: boolean) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (!enabled || length < 2) return
    const id = setInterval(() => setI((n) => (n + 1) % length), ms)
    return () => clearInterval(id)
  }, [length, ms, enabled])
  return enabled ? i : 0
}
