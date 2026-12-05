import { DASHBOARD_DESIGN_DROP_POSITIONS } from '@/constants/dashboard-design-panels'
import { designDragCarried } from '@/lib/dashboard-design-drag'
import {
  designLayerAccepts,
  designLayerAllow,
  designLayerCommit,
  designLayerDragStart,
  designLayerDropTarget,
  designLayerHeld,
  designLayerTailTakes,
} from '@/lib/dashboard-design-layers'
import type {
  DashboardDesignLayerDrop,
  DashboardDesignLayerNode,
  DashboardDesignLayersOptions,
} from '@/types/interfaces/dashboard-design-panels'
import type { DragEvent as ReactDragEvent } from 'react'
import { useEffect, useRef, useState } from 'react'

export function useDashboardDesignLayers({
  body,
  selectedId,
  onSelect,
  onChange,
}: DashboardDesignLayersOptions) {
  const [drop, setDrop] = useState<DashboardDesignLayerDrop | null>(null)
  const held = useRef<string | null>(null)
  const selectedRow = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const start = (event: DragEvent) => {
      held.current = designLayerHeld(event.dataTransfer)
    }
    const clear = () => {
      held.current = null
      setDrop(null)
    }
    window.addEventListener('dragstart', start)
    window.addEventListener('dragend', clear)
    window.addEventListener('drop', clear)
    return () => {
      window.removeEventListener('dragstart', start)
      window.removeEventListener('dragend', clear)
      window.removeEventListener('drop', clear)
    }
  }, [])

  useEffect(() => {
    if (selectedId) selectedRow.current?.scrollIntoView({ block: 'nearest' })
  }, [selectedId])

  const showDrop = (next: DashboardDesignLayerDrop | null) =>
    setDrop((current) =>
      current?.overId === next?.overId && current?.position === next?.position ? current : next,
    )

  const heldOf = (transfer: DataTransfer) => held.current ?? designLayerHeld(transfer)

  const onRowDragOver = (row: DashboardDesignLayerNode, event: ReactDragEvent<HTMLDivElement>) => {
    if (!designLayerAccepts(event.dataTransfer)) return
    event.preventDefault()
    const target = designLayerDropTarget(body, held.current, designDragCarried(), row, event)
    if (!target) {
      event.dataTransfer.dropEffect = 'none'
      showDrop(null)
      return
    }
    designLayerAllow(event.dataTransfer)
    showDrop(target)
  }

  const onRowDrop = (row: DashboardDesignLayerNode, event: ReactDragEvent<HTMLDivElement>) => {
    if (!designLayerAccepts(event.dataTransfer)) return
    event.preventDefault()
    const moving = heldOf(event.dataTransfer)
    const target = designLayerDropTarget(body, moving, designDragCarried(), row, event)
    if (target) {
      designLayerCommit({ body, onChange, onSelect }, target, moving, designDragCarried())
    }
    held.current = null
    setDrop(null)
  }

  const onTailDragOver = (event: ReactDragEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || !designLayerAccepts(event.dataTransfer)) return
    event.preventDefault()
    if (!designLayerTailTakes(body, held.current, designDragCarried())) {
      event.dataTransfer.dropEffect = 'none'
      showDrop(null)
      return
    }
    designLayerAllow(event.dataTransfer)
    showDrop({ overId: null, position: DASHBOARD_DESIGN_DROP_POSITIONS.AFTER })
  }

  const onTailDrop = (event: ReactDragEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || !designLayerAccepts(event.dataTransfer)) return
    event.preventDefault()
    designLayerCommit(
      { body, onChange, onSelect },
      { overId: null, position: DASHBOARD_DESIGN_DROP_POSITIONS.AFTER },
      heldOf(event.dataTransfer),
      designDragCarried(),
    )
    held.current = null
    setDrop(null)
  }

  const onRowDragStart = (
    row: DashboardDesignLayerNode,
    event: ReactDragEvent<HTMLButtonElement>,
  ) => {
    held.current = row.id
    designLayerDragStart(row.id, event)
  }

  return { drop, selectedRow, onRowDragOver, onRowDrop, onTailDragOver, onTailDrop, onRowDragStart }
}
