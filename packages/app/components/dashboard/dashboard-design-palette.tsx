import { DASHBOARD_DESIGN_DRAG_NEW } from '@/constants/dashboard-design'
import {
  DASHBOARD_DESIGN_KIND_DETAILS,
  DASHBOARD_DESIGN_PALETTE,
  DASHBOARD_DESIGN_PALETTE_HINT,
} from '@/constants/dashboard-design-panels'
import { designFreshCopy, designIdsOf, designNewBlock } from '@/lib/dashboard-design'
import { designDragEnd, designDragNew } from '@/lib/dashboard-design-drag'
import { designInsertNear } from '@/lib/dashboard-design-layers'
import type { DashboardDesignPaletteProps } from '@/types/interfaces/dashboard-design-panels'
import type { DashboardDesignBlock } from '@repo/api/types/interfaces/dashboard-design'
import { FlowPaletteItem } from '@repo/ui/components/flow-palette-item'

export function DashboardDesignPalette({
  body,
  selectedId,
  onSelect,
  onChange,
}: DashboardDesignPaletteProps) {
  const fresh = (block: DashboardDesignBlock) => designFreshCopy(block, designIdsOf(body))

  const insert = (block: DashboardDesignBlock) => {
    const placed = designInsertNear(body, fresh(block), selectedId)
    if (!placed) return
    onChange(placed.body, placed.id)
    onSelect(placed.id)
  }

  return (
    <div className="flex flex-col gap-3 px-2 pb-4 pt-3">
      <p className="text-muted-foreground px-1.5 text-[11px] leading-snug">
        {DASHBOARD_DESIGN_PALETTE_HINT()}
      </p>
      {DASHBOARD_DESIGN_PALETTE().map((group) => (
        <div
          key={group.id}
          role="group"
          aria-label={group.label()}
          className="flex flex-col gap-0.5"
        >
          <p className="text-muted-foreground px-1.5 text-[11px] font-medium">{group.label()}</p>
          {group.kinds.map((kind) => (
            <FlowPaletteItem
              key={kind}
              icon={DASHBOARD_DESIGN_KIND_DETAILS[kind].icon}
              label={DASHBOARD_DESIGN_KIND_DETAILS[kind].label()}
              dragFormat={DASHBOARD_DESIGN_DRAG_NEW}
              dragValue={kind}
              onPick={() => insert(designNewBlock(kind))}
              onDragStart={(event) => designDragNew(event.dataTransfer, fresh(designNewBlock(kind)))}
              onDragChange={(dragging) => {
                if (!dragging) designDragEnd()
              }}
            />
          ))}
          {group.pieces.map((piece) => (
            <FlowPaletteItem
              key={piece.id}
              icon={piece.icon}
              label={piece.label}
              dragFormat={DASHBOARD_DESIGN_DRAG_NEW}
              dragValue={piece.id}
              onPick={() => insert(piece.block)}
              onDragStart={(event) => designDragNew(event.dataTransfer, fresh(piece.block))}
              onDragChange={(dragging) => {
                if (!dragging) designDragEnd()
              }}
            />
          ))}
        </div>
      ))}
    </div>
  )
}
