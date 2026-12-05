import { DESIGN_SYSTEM_ATTRIBUTE } from '#ui/constants/design-system'
import {
  DIALOG_CLOSE_SELECTOR,
  DIALOG_DEFAULT_ACTION_SELECTOR,
  DIALOG_ENTER_CONTROL_SELECTOR,
  DIALOG_ENTER_OWNER_SELECTOR,
  DIALOG_FIRST_FIELD_SELECTOR,
} from '#ui/constants/ui'
import { IME_PROCESS_KEY_CODE } from '#ui/constants/search'
import type { KeyboardEvent } from 'react'

const defaultActionIn = (content: HTMLElement): HTMLButtonElement | undefined => {
  const actions = content.querySelectorAll<HTMLButtonElement>(DIALOG_DEFAULT_ACTION_SELECTOR)
  return actions[actions.length - 1]
}

const ownsEnter = (target: Element): boolean =>
  (target instanceof HTMLElement && target.isContentEditable) ||
  Boolean(target.closest(DIALOG_ENTER_OWNER_SELECTOR))

const plainEnterReaches = (
  target: Element,
  action: HTMLButtonElement,
  closeRunsAction: boolean,
): boolean => {
  if (action.contains(target)) return true
  if (target.closest(DIALOG_CLOSE_SELECTOR)) return closeRunsAction
  if (ownsEnter(target) || target.closest(DIALOG_ENTER_CONTROL_SELECTOR)) return false
  return !target.closest('form') || Boolean(action.form?.contains(target))
}

const actionIsIdle = (action: HTMLButtonElement): boolean =>
  !action.disabled &&
  action.getAttribute('aria-disabled') !== 'true' &&
  action.getAttribute('aria-busy') !== 'true'

export const tabbedInside = (event: KeyboardEvent<HTMLElement>): boolean =>
  event.key === 'Tab' && event.target instanceof Node && event.currentTarget.contains(event.target)

export const focusDialogField = (event: Event): void => {
  const content = event.currentTarget
  if (event.defaultPrevented || !(content instanceof HTMLElement)) return
  if (!document.documentElement.hasAttribute(DESIGN_SYSTEM_ATTRIBUTE)) return
  if (content.contains(document.activeElement)) return
  const field = content.querySelector<HTMLElement>(DIALOG_FIRST_FIELD_SELECTOR)
  if (!field) return
  event.preventDefault()
  field.focus({ preventScroll: true })
}

export const holdDialogFocus = (event: Event): void => {
  const content = event.currentTarget
  if (!event.defaultPrevented || !(content instanceof HTMLElement)) return
  if (content.contains(document.activeElement)) return
  content.focus({ preventScroll: true })
}

export const pressDialogDefaultAction = (
  event: KeyboardEvent<HTMLElement>,
  closeRunsAction: boolean,
): void => {
  if (event.key !== 'Enter') return
  event.stopPropagation()
  if (event.defaultPrevented || event.altKey || event.shiftKey) return
  if (event.nativeEvent.isComposing || event.keyCode === IME_PROCESS_KEY_CODE) return
  const content = event.currentTarget
  const target = event.target
  if (!(target instanceof Element) || !content.contains(target)) return
  const action = defaultActionIn(content)
  if (!action) return
  const chord = event.metaKey || event.ctrlKey
  if (!chord && !plainEnterReaches(target, action, closeRunsAction)) return
  event.preventDefault()
  if (event.repeat || !actionIsIdle(action)) return
  action.click()
}
