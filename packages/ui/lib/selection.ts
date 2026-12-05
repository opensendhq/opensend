import { OVERLAY_SELECTOR, ROW_CONTROL_SELECTOR, ROW_LINK_SELECTOR } from '#ui/constants/ui'
import type { RowSelection } from '#ui/types/interfaces/hooks'
import type { RowPicks } from '#ui/types/interfaces/lib'
import type { MouseEvent } from 'react'

const toggleSelected = (selected: readonly string[], id: string): string[] =>
  selected.includes(id) ? selected.filter((value) => value !== id) : [...selected, id]

const nearestPicked = (
  selected: readonly string[],
  ids: readonly string[],
  index: number,
): number => {
  const picked = new Set(selected)
  return ids.reduce(
    (nearest, value, at) =>
      picked.has(value) && (nearest === -1 || Math.abs(at - index) < Math.abs(nearest - index))
        ? at
        : nearest,
    -1,
  )
}

const pivotIndex = (
  picks: RowPicks,
  ids: readonly string[],
  index: number,
  start: string | null,
): number => {
  const listed = new Set(ids)
  const selecting = picks.selected.some((value) => listed.has(value))
  const pivot = selecting ? picks.anchor : start
  const at = pivot === null ? -1 : ids.indexOf(pivot)
  if (at !== -1) return at
  return selecting ? nearestPicked(picks.selected, ids, index) : index
}

export const noPicks = (): RowPicks => ({ selected: [], anchor: null, span: [] })

export const allPicks = (ids: readonly string[]): RowPicks => ({
  selected: [...ids],
  anchor: null,
  span: [],
})

export const onlyPicks = (chosen: readonly string[], ids: readonly string[]): RowPicks =>
  allPicks(keepListed(chosen, ids))

export const togglePick = (picks: RowPicks, id: string): RowPicks => ({
  selected: toggleSelected(picks.selected, id),
  anchor: id,
  span: [],
})

export const rangePick = (
  picks: RowPicks,
  ids: readonly string[],
  id: string,
  start: string | null = null,
): RowPicks => {
  const index = ids.indexOf(id)
  if (index === -1) return picks

  const from = pivotIndex(picks, ids, index, start)
  const anchor = ids.at(from) ?? id
  const range = [...new Set(ids.slice(Math.min(from, index), Math.max(from, index) + 1))]
  const spanned = new Set(anchor === picks.anchor ? picks.span : [])
  const kept = picks.selected.filter((value) => !spanned.has(value))
  const held = new Set(kept)
  const added = range.filter((value) => !held.has(value))

  return { selected: [...kept, ...added], anchor, span: added }
}

export const keepListed = (selected: readonly string[], ids: readonly string[]): string[] => {
  const listed = new Set(ids)
  return selected.filter((id) => listed.has(id))
}

export const everySelected = (selected: readonly string[], ids: readonly string[]): boolean =>
  ids.length > 0 && ids.every((id) => selected.includes(id))

export const isSelectionEscape = (event: KeyboardEvent): boolean => {
  if (event.key !== 'Escape' || event.defaultPrevented) return false
  const target = event.target
  if (!(target instanceof Element)) return true
  if (target.closest(OVERLAY_SELECTOR)) return false
  return !target.closest('input,textarea,select,[contenteditable="true"]')
}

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
