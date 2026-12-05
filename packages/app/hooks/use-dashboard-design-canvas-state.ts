import type {
  DashboardDesignCanvasPlacement,
  DashboardDesignCanvasState,
  DashboardDesignCanvasView,
} from '@/types/interfaces/dashboard-design-canvas'
import type { DashboardDesignCanvasHint } from '@/types/types/dashboard-design-canvas'
import { useEffect, useRef, useState } from 'react'

export function useDashboardDesignCanvasState({
  body,
  selectedId,
  onSelect,
  onChange,
  html,
  scheme,
  drawn,
}: DashboardDesignCanvasView): DashboardDesignCanvasState {
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const scrollerRef = useRef<HTMLDivElement | null>(null)
  const hostRef = useRef<HTMLDivElement | null>(null)
  const rootRef = useRef<ShadowRoot | null>(null)
  const toolbarRef = useRef<HTMLDivElement | null>(null)
  const paintedRef = useRef<string | null>(null)
  const editingRef = useRef<string | null>(null)
  const quietRef = useRef(false)
  const view = useRef<DashboardDesignCanvasView>({
    body,
    selectedId,
    onSelect,
    onChange,
    html,
    scheme,
    drawn,
  })

  useEffect(() => {
    view.current = { body, selectedId, onSelect, onChange, html, scheme, drawn }
  }, [body, selectedId, onSelect, onChange, html, scheme, drawn])

  const [editing, setEditing] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [menuId, setMenuId] = useState<string | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)
  const [painted, setPainted] = useState(0)
  const [placement, setPlacement] = useState<DashboardDesignCanvasPlacement | null>(null)
  const [hint, setHint] = useState<DashboardDesignCanvasHint>(null)

  return {
    wrapperRef,
    scrollerRef,
    hostRef,
    rootRef,
    toolbarRef,
    paintedRef,
    view,
    editingRef,
    quietRef,
    editing,
    setEditing,
    dragging,
    setDragging,
    hoveredId,
    setHoveredId,
    menuId,
    setMenuId,
    dragId,
    setDragId,
    painted,
    setPainted,
    placement,
    setPlacement,
    hint,
    setHint,
  }
}
