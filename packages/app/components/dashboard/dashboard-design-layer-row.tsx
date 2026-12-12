import { DashboardDesignLayerCaret } from '@/components/dashboard/dashboard-design-layer-caret'
import { DashboardDesignLayerRowActions } from '@/components/dashboard/dashboard-design-layer-row-actions'
import {
  DASHBOARD_DESIGN_ONLY_ICONS,
  DASHBOARD_DESIGN_ONLY_LABELS,
} from '@/constants/dashboard-design-devices'
import {
  DASHBOARD_DESIGN_DROP_LINE_CLASS,
  DASHBOARD_DESIGN_DROP_POSITIONS,
  DASHBOARD_DESIGN_DROP_RING_CLASS,
  DASHBOARD_DESIGN_KIND_DETAILS,
  DASHBOARD_DESIGN_LAYER_BUTTON_CLASS,
  DASHBOARD_DESIGN_LAYER_DRAG,
  DASHBOARD_DESIGN_LAYER_GUIDE_CLASS,
  DASHBOARD_DESIGN_LAYER_HANDLE_CLASS,
  DASHBOARD_DESIGN_LAYER_ROW_CLASS,
  DASHBOARD_DESIGN_LAYER_ROW_IDLE_CLASS,
  DASHBOARD_DESIGN_LAYER_ROW_ON_CLASS,
  DASHBOARD_DESIGN_LAYER_TOOLS_CLASS,
} from '@/constants/dashboard-design-panels'
import { designLayerPreview } from '@/lib/dashboard-design-layers'
import type { DashboardDesignLayerRowProps } from '@/types/interfaces/dashboard-design-panels'
import { DotsSixVertical } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { cn } from '@repo/ui/lib/utils'

export function DashboardDesignLayerRow({
  ref,
  row,
  selected,
  drop,
  onSelect,
  onToggle,
  onAction,
  onAddColumn,
  onDragStart,
  onDragOver,
  onDrop,
}: DashboardDesignLayerRowProps) {
  const detail = DASHBOARD_DESIGN_KIND_DETAILS[row.block.kind]
  const Icon = detail.icon
  const preview = designLayerPreview(row.block)
  const { only } = row.block
  const OnlyIcon = only ? DASHBOARD_DESIGN_ONLY_ICONS[only] : null

  return (
    <div
      ref={ref}
      data-design-layer={row.id}
      data-row-menu=""
      onDragOver={onDragOver}
      onDrop={onDrop}
      className={cn(
        DASHBOARD_DESIGN_LAYER_ROW_CLASS,
        selected ? DASHBOARD_DESIGN_LAYER_ROW_ON_CLASS : DASHBOARD_DESIGN_LAYER_ROW_IDLE_CLASS,
      )}
    >
      {[...Array(row.depth).keys()].map((step) => (
        <span key={step} aria-hidden className={DASHBOARD_DESIGN_LAYER_GUIDE_CLASS} />
      ))}

      <DashboardDesignLayerCaret row={row} onToggle={onToggle} />

      <button
        type="button"
        aria-pressed={selected}
        onClick={onSelect}
        className={DASHBOARD_DESIGN_LAYER_BUTTON_CLASS}
      >
        <Icon aria-hidden className="text-muted-foreground size-3.5 shrink-0" />
        <span className={cn('truncate', preview ? 'shrink-0' : 'min-w-0 flex-1')}>
          {detail.label()}
        </span>
        {preview ? (
          <span className="text-muted-foreground min-w-0 flex-1 truncate">{preview}</span>
        ) : null}
        {only && OnlyIcon ? (
          <span
            role="img"
            aria-label={DASHBOARD_DESIGN_ONLY_LABELS[only]?.()}
            title={DASHBOARD_DESIGN_ONLY_LABELS[only]?.()}
            className="text-muted-foreground/70 flex shrink-0"
          >
            <OnlyIcon aria-hidden className="size-3" />
          </span>
        ) : null}
      </button>

      <div className={cn(DASHBOARD_DESIGN_LAYER_TOOLS_CLASS, selected && 'flex')}>
        <Button
          type="button"
          variant="quiet"
          size="iconTiny"
          draggable
          onDragStart={onDragStart}
          aria-label={DASHBOARD_DESIGN_LAYER_DRAG()}
          className={DASHBOARD_DESIGN_LAYER_HANDLE_CLASS}
        >
          <DotsSixVertical aria-hidden weight="bold" />
        </Button>
        <DashboardDesignLayerRowActions row={row} onAction={onAction} onAddColumn={onAddColumn} />
      </div>

      {drop === DASHBOARD_DESIGN_DROP_POSITIONS.INSIDE ? (
        <span aria-hidden className={cn(DASHBOARD_DESIGN_DROP_RING_CLASS, 'inset-0')} />
      ) : null}
      {drop === DASHBOARD_DESIGN_DROP_POSITIONS.BEFORE ||
      drop === DASHBOARD_DESIGN_DROP_POSITIONS.AFTER ? (
        <span
          aria-hidden
          className={cn(
            DASHBOARD_DESIGN_DROP_LINE_CLASS,
            'inset-x-0',
            drop === DASHBOARD_DESIGN_DROP_POSITIONS.BEFORE ? 'top-0' : 'bottom-0',
          )}
        />
      ) : null}
    </div>
  )
}
