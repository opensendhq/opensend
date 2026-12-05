import { useState } from 'react'

export function useRetained<T>(value: T | null | undefined) {
  const [held, setHeld] = useState<T | null>(value ?? null)

  if (value !== null && value !== undefined && value !== held) setHeld(value)

  return held
}
