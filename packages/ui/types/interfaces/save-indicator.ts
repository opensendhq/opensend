import type { SaveIndicatorState } from '#ui/types/types/save-indicator'

export interface SaveIndicatorStates {
  SAVED: 'saved'
  SAVING: 'saving'
  UNSAVED: 'unsaved'
  FAILED: 'failed'
}

export interface SaveIndicatorProps {
  state: SaveIndicatorState
  hint: string
  onRetry?: () => void
  className?: string
}
