import type { UiPrefKeys, UiPrefWriteModes } from '#ui/types/interfaces/ui-prefs'

export const UI_PREFS_STORAGE_KEY: string = 'app:ui-prefs'

export const UI_PREF_KEYS: UiPrefKeys = {
  SIDEBAR_OPEN: 'sidebar.open',
  SIDEBAR_COLLAPSED: 'sidebar.collapsed',
  BILLING_ALERTS_DISMISSED: 'billing.alerts.dismissed',
  HIDDEN_UNREAD_DISMISSED_AT: 'mail.hiddenUnread.dismissedAt',
  PROOFREAD: 'composer.proofread',
  PROOFREAD_WORDS: 'composer.proofreadWords',
  CHATS_SEEN: 'chats.seen',
  FIRST_RUN_DISMISSED: 'onboarding.firstRun.dismissed',
  ASSISTANT_DOCK_WIDTH: 'panels.assistant-dock.width',
}

export const UI_PREF_PANEL_PREFIX: string = 'panels.'

export const UI_PREFS_PANEL_DRAG_WINDOW_MS: number = 2000

export const UI_PREF_WRITE_MODES: UiPrefWriteModes = {
  SYNC: 'sync',
  LOCAL: 'local',
}
