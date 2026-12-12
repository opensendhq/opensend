import { DashboardDesignInspectorRow } from '@/components/dashboard/dashboard-design-inspector-row'
import {
  DASHBOARD_DESIGN_ALIGN_ICONS,
  DASHBOARD_DESIGN_ALIGN_LABELS,
  DASHBOARD_DESIGN_LABEL_ALIGN,
  DASHBOARD_DESIGN_TOGGLE_GROUP_CLASS,
} from '@/constants/dashboard-design-panels-inspector'
import type { DashboardDesignAlignRowProps } from '@/types/interfaces/dashboard-design-panels'
import { DASHBOARD_DESIGN_ALIGNS } from '@repo/api/constants/dashboard-design'
import { valuesOf } from '@repo/api/constants/sets'
import { Hint } from '@repo/ui/components/hint'
import { ToggleGroup, ToggleGroupItem } from '@repo/ui/components/toggle-group'

export function DashboardDesignAlignRow({ value, onChange }: DashboardDesignAlignRowProps) {
  const aligns = valuesOf(DASHBOARD_DESIGN_ALIGNS)

  return (
    <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_LABEL_ALIGN()}>
      <ToggleGroup
        type="single"
        size="sm"
        value={value ?? ''}
        onValueChange={(next) => onChange(aligns.find((align) => align === next))}
        aria-label={DASHBOARD_DESIGN_LABEL_ALIGN()}
        className={DASHBOARD_DESIGN_TOGGLE_GROUP_CLASS}
      >
        {aligns.map((align) => {
          const AlignIcon = DASHBOARD_DESIGN_ALIGN_ICONS[align]
          return (
            <Hint key={align} label={DASHBOARD_DESIGN_ALIGN_LABELS[align]?.()}>
              <span className="inline-flex">
                <ToggleGroupItem
                  value={align}
                  aria-label={DASHBOARD_DESIGN_ALIGN_LABELS[align]?.()}
                >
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
