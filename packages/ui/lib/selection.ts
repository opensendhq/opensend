import { ROW_CONTROL_SELECTOR, ROW_LINK_SELECTOR } from '#ui/constants/ui'
import type { RowSelection } from '#ui/types/interfaces/hooks'
import type { MouseEvent } from 'react'

export const keepShiftClickFromSelectingText = (event: MouseEvent): void => {
  if (event.shiftKey) event.preventDefault()
}

export const isRowSurface = (event: MouseEvent<HTMLElement>): boolean => {
  const { target, currentTarget } = event
  if (!(target instanceof Element) || !currentTarget.contains(target)) return false
  const control = target.closest(ROW_CONTROL_SELECTOR)
  if (!control || control === currentTarget || !currentTarget.contains(control)) return true
  return control.matches(ROW_LINK_SELECTOR)
}

export const pickRowOnClick =
  (selection: RowSelection, id: string, locked: boolean) =>
  (event: MouseEvent<HTMLElement>): void => {
    if (!isRowSurface(event)) return
    event.preventDefault()
    event.stopPropagation()
    if (!locked) selection.toggle(id, { range: event.shiftKey })
  }
