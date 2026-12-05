import type { ChartInk, PageSize } from '#ui/types/types/lib'
import type { AvatarLoadingStatus } from '#ui/types/types/ui'
import type { ClipboardEvent, PointerEvent, RefObject, SetStateAction } from 'react'
import type { AvatarPlaceholder } from '@repo/api/types/types/schemas'

export interface AvatarFallbackInput {
  src?: string | null
  resolving?: boolean
  placeholder?: AvatarPlaceholder
}

export interface AvatarFallbackState {
  skeleton: boolean
  loaded: boolean
  onLoadingStatusChange: (status: AvatarLoadingStatus) => void
}

export interface ScrollEdges {
  ref: (node: HTMLElement | null) => void
  above: boolean
  below: boolean
  left: boolean
  right: boolean
}

export interface InView {
  ref: (node: Element | null) => void
  inView: boolean
}

export interface PageParams {
  page: number
  pageSize: PageSize
  offset: number
  onPage: (page: number) => void
  onPageSize: (pageSize: PageSize) => void
}

export interface TablePagination extends PageParams {
  total: number
  pageCount: number
  isCorrecting: boolean
}

export interface DragScrollOrigin {
  x: number
  y: number
  left: number
  pointerId: number
}

export interface AvatarStatusReport {
  src?: string | null
  status: AvatarLoadingStatus
}

export interface CachedChartInk {
  key: string
  ink: ChartInk
}

export interface PasteInlineTarget {
  within: () => HTMLElement | null
  accepts: (file: File) => boolean
  insert: (files: File[]) => void
}

export interface UsePasteFilesOptions {
  onFiles: (files: File[]) => void
  disabled?: boolean
  inline?: PasteInlineTarget
}

export interface PasteFilesHandlers {
  onPasteCapture: (event: ClipboardEvent<HTMLElement>) => void
}

export interface ViewTransitionSupport {
  startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> }
}

export interface RowToggleOptions {
  range?: boolean
}

export interface RowSelection {
  selected: string[]
  count: number
  total: number
  allSelected: boolean
  someSelected: boolean
  isSelected: (id: string) => boolean
  toggle: (id: string, options?: RowToggleOptions) => void
  toggleAll: () => void
  selectAll: () => void
  selectOnly: (ids: readonly string[]) => void
  clear: () => void
}

export interface UseScrubOptions {
  start: () => number
  onScrub: (amount: number) => void
  onTap?: () => void
  step?: number
}

export interface ScrubDrag {
  originX: number
  origin: number
  moved: boolean
}

export interface ScrubHandlers {
  onPointerDown: (event: PointerEvent<HTMLElement>) => void
  onPointerMove: (event: PointerEvent<HTMLElement>) => void
  onPointerUp: (event: PointerEvent<HTMLElement>) => void
  onPointerCancel: (event: PointerEvent<HTMLElement>) => void
}

export interface UndoDirections {
  UNDO: 'undo'
  REDO: 'redo'
}

export interface UndoHistoryState<T> {
  past: readonly T[]
  present: T
  future: readonly T[]
  mergeKey: string | null
  mergedAt: number
  revision: number
}

export interface UndoHistoryOptions<T> {
  mergeKeyOf?: (before: T, after: T) => string | null
  isSame?: (before: T, after: T) => boolean
  limit?: number
  mergeWindowMs?: number
}

export interface UndoHistory<T> {
  present: T
  previous: T | null
  next: T | null
  canUndo: boolean
  canRedo: boolean
  revision: number
  set: (update: SetStateAction<T>) => void
  replace: (update: SetStateAction<T>) => void
  reset: (next: T) => void
  rewind: (to: T) => boolean
  undo: () => void
  redo: () => void
}

export interface UndoShortcutsOptions {
  scope: RefObject<HTMLElement | null>
  enabled?: boolean
  canUndo: boolean
  canRedo: boolean
  onUndo: () => void
  onRedo: () => void
}

export interface PresenceStates {
  OPEN: 'open'
  CLOSED: 'closed'
  STILL: 'still'
}

export interface UndoRecordOptions<T> {
  mergeKeyOf?: (before: T, after: T) => string | null
  isSame?: (before: T, after: T) => boolean
  limit: number
  mergeWindowMs: number
}
