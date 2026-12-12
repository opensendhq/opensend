import { DashboardDesignLayerRow } from '@/components/dashboard/dashboard-design-layer-row'
import {
  DASHBOARD_DESIGN_DROP_LINE_CLASS,
  DASHBOARD_DESIGN_LAYER_TAIL_CLASS,
  DASHBOARD_DESIGN_LAYER_TREE_CLASS,
  DASHBOARD_DESIGN_LAYERS_ADD,
  DASHBOARD_DESIGN_LAYERS_EMPTY_DESCRIPTION,
  DASHBOARD_DESIGN_LAYERS_EMPTY_TITLE,
} from '@/constants/dashboard-design-panels'
import { useDashboardDesignLayers } from '@/hooks/use-dashboard-design-layers'
import { designPlanAction } from '@/lib/dashboard-design'
import {
  designAddColumn,
  designContains,
  designLayerNodes,
} from '@/lib/dashboard-design-layers'
import type {
  DashboardDesignLayerNode,
  DashboardDesignLayersProps,
} from '@/types/interfaces/dashboard-design-panels'
import type { DashboardDesignAction } from '@/types/types/dashboard-design'
import { Plus, StackSimple } from '@phosphor-icons/react'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { EMPTY_SLOT_SIZES } from '@repo/ui/constants/ui'
import { cn } from '@repo/ui/lib/utils'

export function DashboardDesignLayers({
  body,
  selectedId,
  collapsed,
  onSelect,
  onChange,
  onToggle,
  onAdd,
}: DashboardDesignLayersProps) {
  const { drop, selectedRow, onRowDragOver, onRowDrop, onTailDragOver, onTailDrop, onRowDragStart } =
    useDashboardDesignLayers({ body, selectedId, onSelect, onChange })

  const rows = designLayerNodes(body, collapsed)

  const toggleRow = (row: DashboardDesignLayerNode) => {
    if (row.open && selectedId && selectedId !== row.id && designContains(body, row.id, selectedId)) {
      onSelect(row.id)
    }
    onToggle(row.id, row.open)
  }

  const onAction = (id: string, action: DashboardDesignAction) => {
    const plan = designPlanAction(body, id, action)
    if (!plan) return
    if (plan.body) onChange(plan.body, id)
    if (plan.select !== undefined) onSelect(plan.select)
  }

  const onAddColumn = (id: string) => {
    const placed = designAddColumn(body, id)
    if (!placed) return
    onChange(placed.body, placed.id)
    onSelect(placed.id)
  }

  if (rows.length === 0) {
    return (
      <div className="h-full" onDragOver={onTailDragOver} onDrop={onTailDrop}>
        <EmptySlot
          size={EMPTY_SLOT_SIZES.COMPACT}
          icon={StackSimple}
          title={DASHBOARD_DESIGN_LAYERS_EMPTY_TITLE()}
          description={DASHBOARD_DESIGN_LAYERS_EMPTY_DESCRIPTION()}
          action={{ label: DASHBOARD_DESIGN_LAYERS_ADD(), onClick: onAdd, icon: Plus }}
          className="h-full"
        />
      </div>
    )
  }

  return (
    <div
      className={DASHBOARD_DESIGN_LAYER_TREE_CLASS}
      onDragOver={onTailDragOver}
      onDrop={onTailDrop}
    >
      {rows.map((row) => (
        <DashboardDesignLayerRow
          key={row.id}
          ref={row.id === selectedId ? selectedRow : undefined}
          row={row}
          selected={row.id === selectedId}
          drop={drop && drop.overId === row.id ? drop.position : null}
          onSelect={() => onSelect(row.id === selectedId ? null : row.id)}
          onToggle={() => toggleRow(row)}
          onAction={(action) => onAction(row.id, action)}
          onAddColumn={() => onAddColumn(row.id)}
          onDragStart={(event) => onRowDragStart(row, event)}
          onDragOver={(event) => onRowDragOver(row, event)}
          onDrop={(event) => onRowDrop(row, event)}
        />
      ))}

      <div className={DASHBOARD_DESIGN_LAYER_TAIL_CLASS}>
        {drop && !drop.overId ? (
          <span aria-hidden className={cn(DASHBOARD_DESIGN_DROP_LINE_CLASS, 'inset-x-1 top-0.5')} />
        ) : null}
      </div>
    </div>
  )
}
