const listeners = new Set<() => void>()


export const announce = () => {
  for (const listener of listeners) listener()
}

export const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const noHolder = () => null
