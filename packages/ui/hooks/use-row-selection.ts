import {
  allPicks,
  everySelected,
  isSelectionEscape,
  keepListed,
  noPicks,
  onlyPicks,
  rangePick,
  togglePick,
} from '#ui/lib/selection'
import type { RowSelection, RowToggleOptions } from '#ui/types/interfaces/hooks'
import type { RowPicks } from '#ui/types/interfaces/lib'
import { useEffect, useState } from 'react'

export function useRowSelection(ids: readonly string[]): RowSelection {
  const [picks, setPicks] = useState<RowPicks>(noPicks)
  const scope = ids.join('\n')
  const [seenScope, setSeenScope] = useState(scope)

  if (seenScope !== scope) {
    setSeenScope(scope)
    setPicks((previous) => ({ ...previous, selected: keepListed(previous.selected, ids) }))
  }

  const selected = keepListed(picks.selected, ids)
  const count = selected.length
  const allSelected = everySelected(selected, ids)

  const clear = () => setPicks(noPicks())

  useEffect(() => {
    if (count === 0) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (isSelectionEscape(event)) setPicks(noPicks())
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [count])

  const toggle = (id: string, options: RowToggleOptions = {}) =>
    setPicks((previous) =>
      options.range ? rangePick(previous, ids, id) : togglePick(previous, id),
    )

  const selectAll = () => setPicks(allPicks(ids))

  const selectOnly = (chosen: readonly string[]) => setPicks(onlyPicks(chosen, ids))

  return {
    selected,
    count,
    total: ids.length,
    allSelected,
    someSelected: count > 0 && !allSelected,
    isSelected: (id) => selected.includes(id),
    toggle,
    toggleAll: () => (allSelected ? clear() : selectAll()),
    selectAll,
    selectOnly,
    clear,
  }
}
