import { DashboardDesignInspectorRow } from '@/components/dashboard/dashboard-design-inspector-row'
import { DashboardDesignInspectorSection } from '@/components/dashboard/dashboard-design-inspector-section'
import {
  DASHBOARD_DESIGN_AUTO_KEYWORDS,
  DASHBOARD_DESIGN_LABEL_HEIGHT,
  DASHBOARD_DESIGN_LABEL_MAX_WIDTH,
  DASHBOARD_DESIGN_LABEL_WIDTH,
  DASHBOARD_DESIGN_SECTION_SIZE,
  DASHBOARD_DESIGN_SIZE_UNITS,
} from '@/constants/dashboard-design-panels-inspector'
import { designStyleOffered } from '@/lib/dashboard-design-style'
import type { DashboardDesignStyleSectionProps } from '@/types/interfaces/dashboard-design-panels'
import { ArrowsHorizontal, ArrowsOutLineHorizontal, ArrowsVertical } from '@phosphor-icons/react'
import { UnitInput } from '@repo/ui/components/unit-input'

export function DashboardDesignSizeControls({ style, onStyle }: DashboardDesignStyleSectionProps) {
  return (
    <DashboardDesignInspectorSection title={DASHBOARD_DESIGN_SECTION_SIZE()}>
      {designStyleOffered('width') ? (
        <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_LABEL_WIDTH()}>
          <UnitInput
            value={style?.width}
            onChange={(next) => onStyle({ width: next })}
            units={DASHBOARD_DESIGN_SIZE_UNITS}
            keywords={DASHBOARD_DESIGN_AUTO_KEYWORDS}
            min={0}
            icon={ArrowsHorizontal}
            aria-label={DASHBOARD_DESIGN_LABEL_WIDTH()}
          />
        </DashboardDesignInspectorRow>
      ) : null}
      {designStyleOffered('maxWidth') ? (
        <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_LABEL_MAX_WIDTH()}>
          <UnitInput
            value={style?.maxWidth}
            onChange={(next) => onStyle({ maxWidth: next })}
            units={DASHBOARD_DESIGN_SIZE_UNITS}
            min={0}
            icon={ArrowsOutLineHorizontal}
            aria-label={DASHBOARD_DESIGN_LABEL_MAX_WIDTH()}
          />
        </DashboardDesignInspectorRow>
      ) : null}
      {designStyleOffered('height') ? (
        <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_LABEL_HEIGHT()}>
          <UnitInput
            value={style?.height}
            onChange={(next) => onStyle({ height: next })}
            units={DASHBOARD_DESIGN_SIZE_UNITS}
            keywords={DASHBOARD_DESIGN_AUTO_KEYWORDS}
            min={0}
            icon={ArrowsVertical}
            aria-label={DASHBOARD_DESIGN_LABEL_HEIGHT()}
          />
        </DashboardDesignInspectorRow>
      ) : null}
    </DashboardDesignInspectorSection>
  )
}
