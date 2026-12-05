import { DATA_CELL_KINDS, DATA_COLUMN_ALIGNS, DATA_TABLE_GHOST_WIDTHS } from '#ui/constants/ui'
import type { DataTableGhostProps } from '#ui/types/interfaces/ui'
import { Skeleton } from '#ui/components/skeleton'

export function DataTableGhost({ kind, row, align }: DataTableGhostProps) {
  const end = align === DATA_COLUMN_ALIGNS.END ? 'ml-auto ' : ''
  switch (kind) {
    case DATA_CELL_KINDS.PRIMARY:
    case DATA_CELL_KINDS.TEXT:
      return (
        <Skeleton
          className="h-3.5"
          style={{ width: DATA_TABLE_GHOST_WIDTHS[row % DATA_TABLE_GHOST_WIDTHS.length] }}
        />
      )
    case DATA_CELL_KINDS.MONO:
      return <Skeleton className="h-3 w-28" />
    case DATA_CELL_KINDS.DATE:
      return <Skeleton className="h-3 w-20" />
    case DATA_CELL_KINDS.NUMBER:
      return <Skeleton className={`${end}h-3 w-8`} />
    case DATA_CELL_KINDS.BADGE:
      return <Skeleton className="h-5 w-20 rounded-full" />
    case DATA_CELL_KINDS.CONTROL:
      return <Skeleton className={`${end}h-5 w-16 rounded-full`} />
    case DATA_CELL_KINDS.ACTIONS:
      return null
    default:
      return <Skeleton className={`${end}h-7 w-16 rounded-lg`} />
  }
}
