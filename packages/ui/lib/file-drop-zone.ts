import { DRAGGED_FILES_TYPE } from '#ui/constants/templates'
import type { DragEvent } from 'react'

export const carriesFiles = (event: DragEvent<HTMLDivElement>): boolean =>
  Array.from(event.dataTransfer.types).includes(DRAGGED_FILES_TYPE)
