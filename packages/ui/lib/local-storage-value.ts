export const listeners = new Map<string, Set<() => void>>()

export function writeLocalStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
  }
  listeners.get(key)?.forEach((listener) => listener())
}
