import { Popover } from '#ui/components/popover'
import { selectOptionOf } from '#ui/lib/select'
import { SelectContext } from '#ui/lib/select-context'
import type { SelectSearchableProps } from '#ui/types/interfaces/select'
import { useState } from 'react'

export function SelectSearchable({
  sections,
  custom,
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen,
  onOpenChange,
  disabled = false,
  children,
}: SelectSearchableProps) {
  const [ownValue, setOwnValue] = useState(defaultValue ?? '')
  const [ownOpen, setOwnOpen] = useState(defaultOpen ?? false)
  const current = value ?? ownValue
  const shown = open ?? ownOpen

  const setOpen = (next: boolean) => {
    setOwnOpen(next)
    onOpenChange?.(next)
  }

  const choose = (next: string) => {
    setOpen(false)
    if (next === current) return
    setOwnValue(next)
    onValueChange?.(next)
  }

  return (
    <SelectContext
      value={{
        value: current,
        selected: selectOptionOf(sections, current),
        sections,
        custom,
        open: shown,
        disabled,
        setOpen,
        choose,
      }}
    >
      <Popover open={shown} onOpenChange={setOpen}>
        {children}
      </Popover>
    </SelectContext>
  )
}
