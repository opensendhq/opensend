import {
  MENU_ITEM_SELECTOR,
  MENU_SHORTCUT_MARK_SELECTOR,
  SHORTCUT_MODIFIER_ALIASES,
  SHORTCUT_MODIFIER_ORDER,
} from '#ui/constants/ui'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { keepKeysInLayer } from '#ui/lib/layer-stack'

const canonical = (tokens: readonly string[]): string => {
  const modifiers = new Set<string>()
  const keys: string[] = []
  for (const token of tokens) {
    const lower = token.trim().toLowerCase()
    if (!lower) continue
    const modifier = SHORTCUT_MODIFIER_ALIASES[lower]
    if (modifier) modifiers.add(modifier)
    else keys.push(lower)
  }
  if (keys.length !== 1) return ''
  return [...SHORTCUT_MODIFIER_ORDER.filter((one) => modifiers.has(one)), ...keys].join('+')
}

export const shortcutOf = (keys: string | readonly string[]): string =>
  canonical(typeof keys === 'string' ? keys.split('+') : keys)

const pressedShortcut = (event: KeyboardEvent): string => {
  const tokens: string[] = []
  if (event.metaKey || event.ctrlKey) tokens.push('mod')
  if (event.altKey) tokens.push('alt')
  if (event.shiftKey) tokens.push('shift')
  tokens.push(event.key)
  return canonical(tokens)
}

const menuItemForShortcut = (content: HTMLElement, shortcut: string): HTMLElement | null => {
  if (!shortcut) return null
  for (const mark of content.querySelectorAll<HTMLElement>(MENU_SHORTCUT_MARK_SELECTOR)) {
    if (mark.dataset.menuShortcut !== shortcut) continue
    const item = mark.closest<HTMLElement>(MENU_ITEM_SELECTOR)
    if (item && !item.hasAttribute('data-disabled')) return item
  }
  return null
}

const isEditable = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  (target.isContentEditable || target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')

export const runMenuShortcut = (event: ReactKeyboardEvent<HTMLElement>): void => {
  keepKeysInLayer(event)
  if (event.defaultPrevented || isEditable(event.target)) return
  const item = menuItemForShortcut(event.currentTarget, pressedShortcut(event.nativeEvent))
  if (!item) return
  event.preventDefault()
  item.click()
}
