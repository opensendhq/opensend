import { DashboardDesignInspectorRow } from '@/components/dashboard/dashboard-design-inspector-row'
import {
  DASHBOARD_DESIGN_LABEL_ALIGN,
  DASHBOARD_DESIGN_TEXT_ALIGN_ICONS,
  DASHBOARD_DESIGN_TEXT_ALIGN_LABELS,
  DASHBOARD_DESIGN_TEXT_ALIGNS,
  DASHBOARD_DESIGN_TOGGLE_GROUP_CLASS,
} from '@/constants/dashboard-design-panels-inspector'
import { designStyleText } from '@/lib/dashboard-design-style'
import type { DashboardDesignStyleRowProps } from '@/types/interfaces/dashboard-design-panels'
import { valuesOf } from '@repo/api/constants/sets'
import { Hint } from '@repo/ui/components/hint'
import { ToggleGroup, ToggleGroupItem } from '@repo/ui/components/toggle-group'

export function DashboardDesignTypographyAlignRow({ style, onStyle }: DashboardDesignStyleRowProps) {
  return (
    <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_LABEL_ALIGN()}>
      <ToggleGroup
        type="single"
        size="sm"
        value={designStyleText(style, 'textAlign') ?? ''}
        onValueChange={(next) => onStyle({ textAlign: next || undefined })}
        aria-label={DASHBOARD_DESIGN_LABEL_ALIGN()}
        className={DASHBOARD_DESIGN_TOGGLE_GROUP_CLASS}
      >
        {valuesOf(DASHBOARD_DESIGN_TEXT_ALIGNS).map((align) => {
          const AlignIcon = DASHBOARD_DESIGN_TEXT_ALIGN_ICONS[align]
          return (
            <Hint key={align} label={DASHBOARD_DESIGN_TEXT_ALIGN_LABELS[align]?.()}>
              <span className="inline-flex">
                <ToggleGroupItem value={align} aria-label={DASHBOARD_DESIGN_TEXT_ALIGN_LABELS[align]?.()}>
                  <AlignIcon />
                </ToggleGroupItem>
              </span>
            </Hint>
          )
        })}
      </ToggleGroup>
    </DashboardDesignInspectorRow>
  )
}
