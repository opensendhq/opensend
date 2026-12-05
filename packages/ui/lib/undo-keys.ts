import {
  NATIVE_UNDO_SELECTOR,
  UNDO_ANY_LETTER_PATTERN,
  UNDO_DIRECTIONS,
  UNDO_KEY_CODE_LETTERS,
  UNDO_LATIN_LETTER_PATTERN,
  UNDO_LETTER_PATTERN,
  UNDO_SCOPE_SELECTOR,
  UNDO_TYPING_SELECTOR,
} from '#ui/constants/hooks'
import type { UndoDirection } from '#ui/types/types/hooks'
import { isMac } from '#ui/lib/platform'

const isNonLatinLetter = (key: string): boolean =>
  UNDO_ANY_LETTER_PATTERN.test(key) && !UNDO_LATIN_LETTER_PATTERN.test(key)

const letterOf = (event: KeyboardEvent): string => {
  if (UNDO_LETTER_PATTERN.test(event.key)) return event.key.toLowerCase()
  if (isNonLatinLetter(event.key)) return UNDO_KEY_CODE_LETTERS[event.code] ?? ''
  return ''
}

export const undoDirectionOf = (event: KeyboardEvent): UndoDirection | null => {
  const mod = isMac ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey
  if (!mod || event.altKey) return null
  const letter = letterOf(event)
  if (letter === 'z') return event.shiftKey ? UNDO_DIRECTIONS.REDO : UNDO_DIRECTIONS.UNDO
  if (letter === 'y' && !isMac && !event.shiftKey) return UNDO_DIRECTIONS.REDO
  return null
}

export const reachesUndoScope = (event: KeyboardEvent, scope: HTMLElement): boolean => {
  const origin = event.composedPath()[0]
  if (origin instanceof HTMLElement && origin.isContentEditable) return false
  if (origin instanceof Element && origin.closest(NATIVE_UNDO_SELECTOR)) return false
  const target = event.target
  if (target === document.body || target === document.documentElement) return true
  if (!(target instanceof Element)) return false
  if (target.closest(UNDO_SCOPE_SELECTOR)) return true
  return scope.contains(target) && !target.matches(UNDO_TYPING_SELECTOR)
}
