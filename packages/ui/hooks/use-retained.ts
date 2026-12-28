import { useState } from 'react'

export function useRetained<T>(
  value: T | null | undefined,
  same: (value: T, held: T) => boolean = Object.is,
) {
  const [held, setHeld] = useState<T | null>(value ?? null)

  if (value !== null && value !== undefined && (held === null || !same(value, held))) {
    setHeld(value)
  }

  return held
}
