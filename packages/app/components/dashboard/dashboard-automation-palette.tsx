import {
  DASHBOARD_EDITOR_DRAG_FORMAT,
  DASHBOARD_EDITOR_PALETTE,
  DASHBOARD_EDITOR_PALETTE_CLASS,
  DASHBOARD_EDITOR_PALETTE_GROUP_CLASS,
  DASHBOARD_EDITOR_PALETTE_HINT,
  DASHBOARD_EDITOR_PALETTE_TITLE,
  DASHBOARD_EDITOR_STEP_LOOKS,
} from '@/constants/dashboard-automation-editor'
import { DASHBOARD_STEP_KIND_LABELS } from '@/constants/dashboard-automation-text'
import type { DashboardAutomationPaletteProps } from '@/types/interfaces/dashboard-automation-editor'
import { ScrollFade } from '@repo/ui/components/scroll-fade'
import { FlowPaletteItem } from '@repo/ui/components/flow-palette-item'

export function DashboardAutomationPalette({
  reasonOf,
  onPick,
  onDragChange,
}: DashboardAutomationPaletteProps) {
  return (
    <ScrollFade className={DASHBOARD_EDITOR_PALETTE_CLASS}>
      <div className="px-2 @max-2xl:sr-only">
        <p className="text-sm font-medium">{DASHBOARD_EDITOR_PALETTE_TITLE()}</p>
        <p className="text-muted-foreground mt-0.5 text-xs leading-snug">
          {DASHBOARD_EDITOR_PALETTE_HINT()}
        </p>
      </div>
      {DASHBOARD_EDITOR_PALETTE.map((section) => (
        <div
          key={section.id}
          role="group"
          aria-label={section.label()}
          className={DASHBOARD_EDITOR_PALETTE_GROUP_CLASS}
        >
          <p className="text-muted-foreground px-2 text-[11px] font-medium @max-2xl:hidden">{section.label()}</p>
          {section.kinds.map((kind) => (
            <FlowPaletteItem
              key={kind}
              icon={DASHBOARD_EDITOR_STEP_LOOKS[kind].icon}
              label={DASHBOARD_STEP_KIND_LABELS[kind]?.()}
              tone={DASHBOARD_EDITOR_STEP_LOOKS[kind].tone}
              reason={reasonOf(kind)}
              dragFormat={DASHBOARD_EDITOR_DRAG_FORMAT}
              dragValue={kind}
              onPick={() => onPick(kind)}
              onDragChange={(dragging) => onDragChange(dragging ? kind : null)}
            />
          ))}
        </div>
      ))}
    </ScrollFade>
  )
}
