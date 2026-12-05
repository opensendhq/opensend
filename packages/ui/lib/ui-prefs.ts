import {
  UI_PREF_KEYS,
  UI_PREF_PANEL_PREFIX,
  UI_PREFS_PANEL_DRAG_WINDOW_MS,
  UI_PREFS_STORAGE_KEY,
  UI_PREF_WRITE_MODES,
} from '#ui/constants/ui-prefs'
import { mergeUiPrefs, uiPrefsRecordSchema } from '@repo/api/schemas'
import { SIDEBAR_COOKIE_NAME } from '#ui/constants/sidebar'
import type { UiPrefWriteMode } from '#ui/types/types/lib'
import { getCookie } from '#ui/lib/utils'
import type { UiPrefs, UiPrefValue } from '@repo/api/types/types/schemas'

let cache: UiPrefs | null = null
let newest = 0
let lastPanelDrag = 0
let watching = false
const listeners = new Set<() => void>()

const legacyPrefs = (): UiPrefs => {
  const legacy: UiPrefs = {}
  const open = getCookie(SIDEBAR_COOKIE_NAME)
  if (open === 'true' || open === 'false') {
    legacy[UI_PREF_KEYS.SIDEBAR_OPEN] = { value: open === 'true', updatedAt: 0 }
  }
  return legacy
}

const readStored = (): UiPrefs => {
  try {
    const parsed = uiPrefsRecordSchema.safeParse(
      JSON.parse(localStorage.getItem(UI_PREFS_STORAGE_KEY) ?? '{}'),
    )
    return parsed.success ? parsed.data : {}
  } catch {
    return {}
  }
}

const noteNewest = (prefs: UiPrefs) => {
  for (const entry of Object.values(prefs)) newest = Math.max(newest, entry.updatedAt)
}

const load = (): UiPrefs => {
  if (cache) return cache
  cache = typeof window === 'undefined' ? {} : mergeUiPrefs(legacyPrefs(), readStored())
  noteNewest(cache)
  return cache
}

const stamp = () => {
  newest = Math.max(Date.now(), newest + 1)
  return newest
}

const sameValue = (a: UiPrefValue | undefined, b: UiPrefValue) => {
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, index) => item === b[index])
  }
  return a === b
}

const notify = () => {
  for (const listener of listeners) listener()
}

const persist = (next: UiPrefs) => {
  cache = next
  try {
    localStorage.setItem(UI_PREFS_STORAGE_KEY, JSON.stringify(next))
  } catch {
    void 0
  }
  notify()
}

const watchWindow = () => {
  if (watching || typeof window === 'undefined') return
  watching = true
  window.addEventListener('storage', (event) => {
    if (event.key !== UI_PREFS_STORAGE_KEY) return
    const stored = readStored()
    noteNewest(stored)
    cache = mergeUiPrefs(load(), stored)
    notify()
  })
}

export const subscribeUiPrefs = (listener: () => void) => {
  watchWindow()
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const readUiPref = (key: string): UiPrefValue | undefined => load()[key]?.value

export const writeUiPref = (
  key: string,
  value: UiPrefValue,
  mode: UiPrefWriteMode = UI_PREF_WRITE_MODES.SYNC,
) => {
  const current = load()[key]
  if (sameValue(current?.value, value)) return
  if (mode === UI_PREF_WRITE_MODES.LOCAL) {
    persist({ ...load(), [key]: { value, updatedAt: current?.updatedAt ?? 0 } })
    return
  }
  persist({ ...load(), [key]: { value, updatedAt: stamp() } })
}

export const notePanelDrag = () => {
  lastPanelDrag = Date.now()
}

export const uiPrefsPanelStorage = {
  getItem: (name: string): string | null => {
    const stored = readUiPref(`${UI_PREF_PANEL_PREFIX}${name}`)
    if (typeof stored === 'string') return stored
    try {
      return localStorage.getItem(name)
    } catch {
      return null
    }
  },
  setItem: (name: string, value: string) => {
    const dragged = Date.now() - lastPanelDrag < UI_PREFS_PANEL_DRAG_WINDOW_MS
    writeUiPref(
      `${UI_PREF_PANEL_PREFIX}${name}`,
      value,
      dragged ? UI_PREF_WRITE_MODES.SYNC : UI_PREF_WRITE_MODES.LOCAL,
    )
    try {
      localStorage.removeItem(name)
    } catch {
      void 0
    }
  },
}
