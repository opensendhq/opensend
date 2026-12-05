import { DATA_CELL_KINDS, INTERACTIVE } from '#ui/constants/ui'
import type { DataCellKind } from '#ui/types/types/ui'

export function isRaised(kind: DataCellKind) {
  return INTERACTIVE.has(kind) || kind === DATA_CELL_KINDS.MONO
}
