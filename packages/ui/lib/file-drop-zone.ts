import { DRAGGED_FILES_TYPE } from '#ui/constants/templates'
import type { DragEvent } from 'react'

export const carriesFiles = (event: DragEvent<HTMLDivElement>): boolean =>
  Array.from(event.dataTransfer.types).includes(DRAGGED_FILES_TYPE)

export const answersFileDrag = (event: DragEvent<HTMLDivElement>): boolean =>
  carriesFiles(event) && !event.isDefaultPrevented()

export const dropLandsInside = (event: DragEvent<HTMLDivElement>): boolean =>
  event.target instanceof Node && event.currentTarget.contains(event.target)
