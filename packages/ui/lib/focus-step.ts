import { FOCUS_KEY_STEPS } from '#ui/constants/focus'
import type { KeyboardEvent } from 'react'

export const stepFocus = (event: KeyboardEvent<HTMLElement>, selector: string): void => {
  const step = FOCUS_KEY_STEPS[event.key]
  if (!step || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return
  const target = event.target
  if (!(target instanceof HTMLElement) || !target.matches(selector)) return
  const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(selector))
  const index = items.indexOf(target)
  const next = items[Math.min(items.length - 1, Math.max(0, index + step))]
  if (!next || next === target) return
  event.preventDefault()
  next.focus()
}
