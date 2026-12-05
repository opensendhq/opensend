import { DashboardDesignCanvasBar } from '@/components/dashboard/dashboard-design-canvas-bar'
import type { DashboardDesignCanvasToolbarProps } from '@/types/interfaces/dashboard-design-canvas'

export function DashboardDesignCanvasToolbar({ canvas, toolbar }: DashboardDesignCanvasToolbarProps) {
  const { toolbarRef, placement, editing, dragging, setMenuId } = canvas
  const { targetId, targetPath, targetBlock, targetIndex, targetSiblings } = toolbar

  if (!(targetId && targetBlock && targetPath && placement && placement.id === targetId)) {
    return null
  }

  return (
    <DashboardDesignCanvasBar
      ref={toolbarRef}
      kind={targetBlock.kind}
      placement={placement}
      hidden={editing || dragging}
      canMoveUp={targetIndex > 0}
      canMoveDown={targetIndex < targetSiblings - 1}
      hasParent={targetPath.length > 1}
      onAction={toolbar.onToolbarAction}
      onSelect={toolbar.onToolbarSelect}
      onDragStart={toolbar.onHandleDragStart}
      onMenuOpenChange={(open) => setMenuId(open ? targetId : null)}
      onMenuCloseAutoFocus={toolbar.onMenuCloseAutoFocus}
      onPointerLeave={toolbar.onToolbarPointerLeave}
    />
  )
}
