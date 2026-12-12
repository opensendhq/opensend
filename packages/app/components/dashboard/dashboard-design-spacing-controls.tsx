import { DashboardDesignInspectorSection } from '@/components/dashboard/dashboard-design-inspector-section'
import {
  DASHBOARD_DESIGN_BOX_PROPERTIES,
  DASHBOARD_DESIGN_LABEL_MARGIN,
  DASHBOARD_DESIGN_LABEL_PADDING,
  DASHBOARD_DESIGN_SECTION_SPACING,
} from '@/constants/dashboard-design-panels-inspector'
import { designReadSides, designSidesPatch, designStyleOffered } from '@/lib/dashboard-design-style'
import type { DashboardDesignSpacingControlsProps } from '@/types/interfaces/dashboard-design-panels'
import { SpacingBox } from '@repo/ui/components/spacing-box'

export function DashboardDesignSpacingControls({
  style,
  onStyle,
  withMargin,
}: DashboardDesignSpacingControlsProps) {
  const margin = withMargin && designStyleOffered(DASHBOARD_DESIGN_BOX_PROPERTIES.MARGIN)

  return (
    <DashboardDesignInspectorSection title={DASHBOARD_DESIGN_SECTION_SPACING()}>
      <SpacingBox
        padding={designReadSides(style, DASHBOARD_DESIGN_BOX_PROPERTIES.PADDING)}
        onPadding={(sides) =>
          onStyle(designSidesPatch(DASHBOARD_DESIGN_BOX_PROPERTIES.PADDING, sides))
        }
        paddingLabel={DASHBOARD_DESIGN_LABEL_PADDING()}
        margin={margin ? designReadSides(style, DASHBOARD_DESIGN_BOX_PROPERTIES.MARGIN) : undefined}
        onMargin={
          margin
            ? (sides) => onStyle(designSidesPatch(DASHBOARD_DESIGN_BOX_PROPERTIES.MARGIN, sides))
            : undefined
        }
        marginLabel={DASHBOARD_DESIGN_LABEL_MARGIN()}
      />
    </DashboardDesignInspectorSection>
  )
}
