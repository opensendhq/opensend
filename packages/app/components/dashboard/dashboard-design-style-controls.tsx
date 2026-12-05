import { DashboardDesignBackgroundControls } from '@/components/dashboard/dashboard-design-background-controls'
import { DashboardDesignBorderControls } from '@/components/dashboard/dashboard-design-border-controls'
import { DashboardDesignSizeControls } from '@/components/dashboard/dashboard-design-size-controls'
import { DashboardDesignSpacingControls } from '@/components/dashboard/dashboard-design-spacing-controls'
import { DashboardDesignTypographyControls } from '@/components/dashboard/dashboard-design-typography-controls'
import {
  DASHBOARD_DESIGN_INSPECTOR_SECTIONS,
  DASHBOARD_DESIGN_KIND_SECTIONS,
  DASHBOARD_DESIGN_LINE_KINDS,
  DASHBOARD_DESIGN_MARGINLESS_KINDS,
} from '@/constants/dashboard-design-panels-inspector'
import type { DashboardDesignStyleControlsProps } from '@/types/interfaces/dashboard-design-panels'

export function DashboardDesignStyleControls({
  kind,
  style,
  onStyle,
  colours,
}: DashboardDesignStyleControlsProps) {
  const sections = DASHBOARD_DESIGN_KIND_SECTIONS[kind]

  return (
    <>
      {sections.includes(DASHBOARD_DESIGN_INSPECTOR_SECTIONS.TYPOGRAPHY) ? (
        <DashboardDesignTypographyControls style={style} onStyle={onStyle} colours={colours} full />
      ) : null}
      {sections.includes(DASHBOARD_DESIGN_INSPECTOR_SECTIONS.SPACING) ? (
        <DashboardDesignSpacingControls
          style={style}
          onStyle={onStyle}
          colours={colours}
          withMargin={!DASHBOARD_DESIGN_MARGINLESS_KINDS.includes(kind)}
        />
      ) : null}
      {sections.includes(DASHBOARD_DESIGN_INSPECTOR_SECTIONS.SIZE) ? (
        <DashboardDesignSizeControls style={style} onStyle={onStyle} colours={colours} />
      ) : null}
      {sections.includes(DASHBOARD_DESIGN_INSPECTOR_SECTIONS.BACKGROUND) ? (
        <DashboardDesignBackgroundControls style={style} onStyle={onStyle} colours={colours} />
      ) : null}
      {sections.includes(DASHBOARD_DESIGN_INSPECTOR_SECTIONS.BORDER) ? (
        <DashboardDesignBorderControls
          style={style}
          onStyle={onStyle}
          colours={colours}
          line={DASHBOARD_DESIGN_LINE_KINDS.includes(kind)}
        />
      ) : null}
    </>
  )
}
