import type { DashboardDesignAction, DashboardDesignPath } from '@/types/types/dashboard-design'
import type {
  DashboardDesignCanvasHint,
  DashboardDesignCanvasPosition,
} from '@/types/types/dashboard-design-canvas'
import type { DashboardDesignBlock } from '@repo/api/types/interfaces/dashboard-design'
import type { DashboardDesignKind } from '@repo/api/types/types/dashboard-design'
import type { EmailFrameScheme } from '@repo/ui/types/types/mail'
import type { Dispatch, DragEvent, PointerEvent, Ref, RefObject, SetStateAction } from 'react'

export interface DashboardDesignCanvasPositions {
  BEFORE: 'before'
  AFTER: 'after'
  INSIDE: 'inside'
}

export interface DashboardDesignCanvasHintBox {
  kind: DashboardDesignCanvasPosition
  top: number
  left: number
  width: number
  height: number
  label: string
}

export interface DashboardDesignCanvasView {
  body: DashboardDesignBlock[]
  selectedId: string | null
  onSelect: (id: string | null) => void
  onChange: (next: DashboardDesignBlock[], focus?: string) => void
  html: string | null
  scheme: EmailFrameScheme
  drawn: DashboardDesignBlock[]
}

export interface DashboardDesignCanvasRaw {
  text: string
  parentId: string | null
}

export interface DashboardDesignCanvasPoint {
  x: number
  y: number
}

export interface DashboardDesignCanvasPlacement {
  id: string
  top: number
  left: number
  room: number
}

export interface DashboardDesignCanvasSource {
  id: string | null
  kind: DashboardDesignKind
  block: DashboardDesignBlock | null
}

export interface DashboardDesignCanvasLanding {
  parentId: string | null
  prevId: string | null
  nextId: string | null
}

export interface DashboardDesignCanvasTarget {
  overId: string | null
  position: DashboardDesignCanvasPosition
  side: DashboardDesignCanvasPosition
  index: number
}

export interface DashboardDesignCanvasPlace {
  parentId: string | null
  index: number
}

export interface DashboardDesignCanvasDrop {
  body: DashboardDesignBlock[] | null
  landing: DashboardDesignCanvasLanding | null
  id: string | null
  refused: boolean
}

export interface DashboardDesignCanvasParsed {
  sheets: Node[]
  nodes: Node[]
  page: string | null
  name: string | null
  fonts: string[]
  scheme: EmailFrameScheme
}

export interface DashboardDesignCanvasStyles {
  scheme: EmailFrameScheme
  faces: string[]
}

export interface DashboardDesignCanvasState {
  wrapperRef: RefObject<HTMLDivElement | null>
  scrollerRef: RefObject<HTMLDivElement | null>
  hostRef: RefObject<HTMLDivElement | null>
  rootRef: RefObject<ShadowRoot | null>
  toolbarRef: RefObject<HTMLDivElement | null>
  paintedRef: RefObject<string | null>
  view: RefObject<DashboardDesignCanvasView>
  editingRef: RefObject<string | null>
  quietRef: RefObject<boolean>
  editing: boolean
  setEditing: (editing: boolean) => void
  dragging: boolean
  setDragging: (dragging: boolean) => void
  hoveredId: string | null
  setHoveredId: (id: string | null) => void
  menuId: string | null
  setMenuId: (id: string | null) => void
  dragId: string | null
  setDragId: (id: string | null) => void
  painted: number
  setPainted: Dispatch<SetStateAction<number>>
  placement: DashboardDesignCanvasPlacement | null
  setPlacement: Dispatch<SetStateAction<DashboardDesignCanvasPlacement | null>>
  hint: DashboardDesignCanvasHint
  setHint: (hint: DashboardDesignCanvasHint) => void
}

export interface DashboardDesignCanvasContext {
  wrapper: HTMLDivElement
  scroller: HTMLDivElement
  root: ShadowRoot
  view: RefObject<DashboardDesignCanvasView>
  editingRef: RefObject<string | null>
  quietRef: RefObject<boolean>
  paintedRef: RefObject<string | null>
  toolbarRef: RefObject<HTMLDivElement | null>
  setEditing: (editing: boolean) => void
  setPainted: Dispatch<SetStateAction<number>>
  setHint: (hint: DashboardDesignCanvasHint) => void
  setDragging: (dragging: boolean) => void
  setDragId: (id: string | null) => void
  setHoveredId: (id: string | null) => void
}

export interface DashboardDesignCanvasActionContext {
  body: DashboardDesignBlock[]
  onChange: (next: DashboardDesignBlock[], focus?: string) => void
  onSelect: (id: string | null) => void
}

export interface DashboardDesignCanvasPaintOptions {
  canvas: DashboardDesignCanvasState
  html: string | null
  revision: number
  body: DashboardDesignBlock[]
  selectedId: string | null
  scheme: EmailFrameScheme
  drawn: DashboardDesignBlock[]
}

export interface DashboardDesignCanvasPlacementOptions {
  canvas: DashboardDesignCanvasState
  targetId: string | null
  html: string | null
  revision: number
}

export interface DashboardDesignCanvasToolbarOptions {
  canvas: DashboardDesignCanvasState
  body: DashboardDesignBlock[]
  selectedId: string | null
  onSelect: (id: string | null) => void
  onChange: (next: DashboardDesignBlock[], focus?: string) => void
  html: string | null
  revision: number
}

export interface DashboardDesignCanvasToolbarState {
  targetId: string | null
  targetPath: DashboardDesignPath | null
  targetBlock: DashboardDesignBlock | null
  targetIndex: number
  targetSiblings: number
  onToolbarAction: (action: DashboardDesignAction) => void
  onToolbarSelect: () => void
  onHandleDragStart: (event: DragEvent<HTMLButtonElement>) => void
  onToolbarPointerLeave: (event: PointerEvent<HTMLDivElement>) => void
  onMenuCloseAutoFocus: (event: Event) => void
}

export interface DashboardDesignCanvasToolbarProps {
  canvas: DashboardDesignCanvasState
  toolbar: DashboardDesignCanvasToolbarState
}

export interface DashboardDesignCanvasBarProps {
  ref?: Ref<HTMLDivElement>
  kind: DashboardDesignKind
  placement: DashboardDesignCanvasPlacement
  hidden: boolean
  canMoveUp: boolean
  canMoveDown: boolean
  hasParent: boolean
  onAction: (action: DashboardDesignAction) => void
  onSelect: () => void
  onDragStart: (event: DragEvent<HTMLButtonElement>) => void
  onMenuOpenChange: (open: boolean) => void
  onMenuCloseAutoFocus: (event: Event) => void
  onPointerLeave: (event: PointerEvent<HTMLDivElement>) => void
}

export interface DashboardDesignCanvasMenuProps {
  canMoveUp: boolean
  canMoveDown: boolean
  hasParent: boolean
  onAction: (action: DashboardDesignAction) => void
  onMenuOpenChange: (open: boolean) => void
  onMenuCloseAutoFocus: (event: Event) => void
}

export interface DashboardDesignCanvasHintProps {
  hint: DashboardDesignCanvasHintBox
}
