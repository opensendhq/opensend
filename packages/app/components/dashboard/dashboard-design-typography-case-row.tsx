import { DashboardDesignInspectorRow } from '@/components/dashboard/dashboard-design-inspector-row'
import {
  DASHBOARD_DESIGN_LABEL_CASE,
  DASHBOARD_DESIGN_TEXT_TRANSFORM_LABELS,
  DASHBOARD_DESIGN_TEXT_TRANSFORM_SAMPLES,
  DASHBOARD_DESIGN_TEXT_TRANSFORMS,
  DASHBOARD_DESIGN_TOGGLE_GROUP_CLASS,
} from '@/constants/dashboard-design-panels-inspector'
import { designStyleText } from '@/lib/dashboard-design-style'
import type { DashboardDesignStyleRowProps } from '@/types/interfaces/dashboard-design-panels'
import { valuesOf } from '@repo/api/constants/sets'
import { Hint } from '@repo/ui/components/hint'
import { ToggleGroup, ToggleGroupItem } from '@repo/ui/components/toggle-group'

export function DashboardDesignTypographyCaseRow({ style, onStyle }: DashboardDesignStyleRowProps) {
  return (
    <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_LABEL_CASE()}>
      <ToggleGroup
        type="single"
        size="sm"
        value={designStyleText(style, 'textTransform') ?? ''}
        onValueChange={(next) => onStyle({ textTransform: next || undefined })}
        aria-label={DASHBOARD_DESIGN_LABEL_CASE()}
        className={DASHBOARD_DESIGN_TOGGLE_GROUP_CLASS}
      >
        {valuesOf(DASHBOARD_DESIGN_TEXT_TRANSFORMS).map((transform) => (
          <Hint key={transform} label={DASHBOARD_DESIGN_TEXT_TRANSFORM_LABELS[transform]?.()}>
            <span className="inline-flex">
              <ToggleGroupItem
                value={transform}
                aria-label={DASHBOARD_DESIGN_TEXT_TRANSFORM_LABELS[transform]?.()}
                className="text-caption"
              >
                {DASHBOARD_DESIGN_TEXT_TRANSFORM_SAMPLES[transform]}
              </ToggleGroupItem>
            </span>
          </Hint>
        ))}
      </ToggleGroup>
    </DashboardDesignInspectorRow>
  )
}
