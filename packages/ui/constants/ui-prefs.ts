import type { UiPrefKeys, UiPrefWriteModes } from '#ui/types/interfaces/ui-prefs'

export const UI_PREFS_STORAGE_KEY: string = 'app:ui-prefs'

export const UI_PREF_KEYS: UiPrefKeys = {
  SIDEBAR_OPEN: 'sidebar.open',
}

export const UI_PREF_PANEL_PREFIX: string = 'panels.'

export const UI_PREFS_PANEL_DRAG_WINDOW_MS: number = 2000

export const UI_PREF_WRITE_MODES: UiPrefWriteModes = {
  SYNC: 'sync',
  LOCAL: 'local',
}
