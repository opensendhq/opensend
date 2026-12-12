import type { DataTableSlot } from '@repo/ui/types/types/ui'

export const adminEmpty = (
  narrowed: boolean,
  blank: DataTableSlot,
  noMatch: DataTableSlot,
): DataTableSlot => (narrowed ? noMatch : blank)
