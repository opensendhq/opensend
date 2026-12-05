import type { SaveIndicatorStates } from '#ui/types/interfaces/save-indicator'

export const SAVE_INDICATOR_STATES: SaveIndicatorStates = {
  SAVED: 'saved',
  SAVING: 'saving',
  UNSAVED: 'unsaved',
  FAILED: 'failed',
}

export const SAVE_INDICATOR_CLASS: string =
  'text-muted-foreground flex shrink-0 items-center gap-1.5 text-caption'

export const SAVE_INDICATOR_ICON_CLASS: string =
  'focus-visible:ring-ring flex size-6 items-center justify-center rounded-md outline-none focus-visible:ring-2'
