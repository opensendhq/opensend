import type { SelectCustom, SelectParts } from '#ui/types/interfaces/select'
import type { CSSProperties } from 'react'

export const SELECT_PARTS: SelectParts = {
  CONTENT: 'content',
  GROUP: 'group',
  ITEM: 'item',
  LABEL: 'label',
  SEPARATOR: 'separator',
}

export const SELECT_SEARCH_FROM: number = 8

export const SELECT_CUSTOM_KEY: string = 'custom'

export const SELECT_CURRENT_KEY: string = 'current'

export const SELECT_ANY_TEXT: SelectCustom = {}

export const SELECT_MENU_CLASS: string =
  'flex max-h-[min(24rem,var(--radix-popover-content-available-height))] w-auto min-w-[max(var(--radix-popover-trigger-width),14rem)] max-w-[min(26rem,calc(100vw-1rem))] flex-col overflow-hidden p-0'

export const SELECT_MENU_FIELD_WRAP_CLASS: string = 'p-1.5 pb-1'

export const SELECT_MENU_LIST_CLASS: string =
  'max-h-none min-h-0 flex-1 px-1 pb-1 [&_[role=group]+[role=group]]:mt-1 [&_[role=group]+[role=group]]:border-t [&_[role=group]+[role=group]]:pt-1'

export const SELECT_MENU_OPTION_CLASS: string =
  'text-sm data-[active=true]:bg-[var(--glass-fill)] has-[[data-chosen]]:bg-[var(--accent-wash)]/55 has-[[data-chosen]]:data-[active=true]:bg-[var(--accent-wash)]'

export const SELECT_MENU_VARS: CSSProperties = {
  '--radix-select-trigger-width': 'var(--radix-popover-trigger-width)',
  '--radix-select-trigger-height': 'var(--radix-popover-trigger-height)',
  '--radix-select-content-available-width': 'var(--radix-popover-content-available-width)',
  '--radix-select-content-available-height': 'var(--radix-popover-content-available-height)',
  '--radix-select-content-transform-origin': 'var(--radix-popover-content-transform-origin)',
} as CSSProperties
