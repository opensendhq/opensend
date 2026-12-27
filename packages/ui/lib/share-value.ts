import type { ShareValue } from '#ui/types/interfaces/pixel'

export const createShareValue = (start = 0): ShareValue => {
  const watching = new Set<(value: number) => void>()
  let value = start

  return {
    get: () => value,
    set: (next) => {
      if (next === value) return
      value = next
      for (const heard of watching) heard(next)
    },
    watch: (heard) => {
      watching.add(heard)
      return () => {
        watching.delete(heard)
      }
    },
  }
}
