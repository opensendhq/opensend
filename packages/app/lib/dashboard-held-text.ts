const holders = new Set<symbol>()
const listeners = new Set<() => void>()

const tell = (): void => {
  for (const listener of listeners) listener()
}

export const holdText = (): (() => void) => {
  const holder = Symbol()
  holders.add(holder)
  tell()
  return () => {
    holders.delete(holder)
    tell()
  }
}

export const subscribeHeldText = (listener: () => void): (() => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const holdsText = (): boolean => holders.size > 0
