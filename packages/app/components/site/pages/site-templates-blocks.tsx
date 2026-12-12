import { SiteWindow } from '@/components/site/site-window'
import {
  DASHBOARD_DESIGN_KIND_DETAILS,
  DASHBOARD_DESIGN_PALETTE,
} from '@/constants/dashboard-design-panels'
import { SITE_TEMPLATES_DRAG_FORMAT } from '@/constants/site-templates'
import { SquaresFour } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { FlowPaletteItem } from '@repo/ui/components/flow-palette-item'

const idle = () => undefined

export function SiteTemplatesBlocks() {
  return (
    <SiteWindow
      label={m['site.templates.blocksWindow']()}
      title={
        <>
          <SquaresFour aria-hidden className="text-muted-foreground size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">{m['site.templates.blocksLabel']()}</span>
        </>
      }
    >
      <div className="grid gap-4 p-3 sm:p-4">
        {DASHBOARD_DESIGN_PALETTE().map((group) => (
          <div key={group.id} className="grid gap-1">
            <p className="text-muted-foreground px-1.5 text-[11px] font-medium">{group.label()}</p>
            <div className="grid grid-cols-2 gap-x-1 sm:grid-cols-3">
              {group.kinds.map((kind) => (
                <FlowPaletteItem
                  key={kind}
                  icon={DASHBOARD_DESIGN_KIND_DETAILS[kind].icon}
                  label={DASHBOARD_DESIGN_KIND_DETAILS[kind].label()}
                  dragFormat={SITE_TEMPLATES_DRAG_FORMAT}
                  dragValue={kind}
                  onPick={idle}
                />
              ))}
              {group.pieces.map((piece) => (
                <FlowPaletteItem
                  key={piece.id}
                  icon={piece.icon}
                  label={piece.label}
                  dragFormat={SITE_TEMPLATES_DRAG_FORMAT}
                  dragValue={piece.id}
                  onPick={idle}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </SiteWindow>
  )
}
