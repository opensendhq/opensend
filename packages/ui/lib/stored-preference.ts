import { PREFERENCE_STORAGE_EVENT } from '#ui/constants/generals'

const listeners = new Set<() => void>()

const unsaved = new Map<string, boolean>()

export const preferenceOff = (key: string, off: string): boolean => {
  const kept = unsaved.get(key)
  if (kept !== undefined) return kept
  try {
    return localStorage.getItem(key) === off
  } catch {
    return false
  }
}

export const storePreference = (key: string, off: string, on: boolean) => {
  try {
    if (on) localStorage.removeItem(key)
    else localStorage.setItem(key, off)
    unsaved.delete(key)
  } catch {
    unsaved.set(key, !on)
  }
  listeners.forEach((listener) => listener())
}

export const subscribePreferences = (onChange: () => void) => {
  listeners.add(onChange)
  window.addEventListener(PREFERENCE_STORAGE_EVENT, onChange)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener(PREFERENCE_STORAGE_EVENT, onChange)
  }
}
