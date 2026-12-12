import { DashboardDesignColourInput } from '@/components/dashboard/dashboard-design-colour-input'
import { DashboardDesignInspectorRow } from '@/components/dashboard/dashboard-design-inspector-row'
import { DashboardDesignInspectorSection } from '@/components/dashboard/dashboard-design-inspector-section'
import { DashboardDesignTypographyAlignRow } from '@/components/dashboard/dashboard-design-typography-align-row'
import { DashboardDesignTypographyCaseRow } from '@/components/dashboard/dashboard-design-typography-case-row'
import { DashboardDesignTypographyFontRow } from '@/components/dashboard/dashboard-design-typography-font-row'
import { DashboardDesignTypographyStyleRow } from '@/components/dashboard/dashboard-design-typography-style-row'
import { DashboardDesignTypographyWeightRow } from '@/components/dashboard/dashboard-design-typography-weight-row'
import {
  DASHBOARD_DESIGN_FONT_SIZE_UNITS,
  DASHBOARD_DESIGN_LABEL_COLOUR,
  DASHBOARD_DESIGN_LABEL_FONT_SIZE,
  DASHBOARD_DESIGN_LABEL_LETTER_SPACING,
  DASHBOARD_DESIGN_LABEL_LINE_HEIGHT,
  DASHBOARD_DESIGN_LETTER_SPACING_UNITS,
  DASHBOARD_DESIGN_LINE_HEIGHT_KEYWORDS,
  DASHBOARD_DESIGN_LINE_HEIGHT_UNITS,
  DASHBOARD_DESIGN_SECTION_TYPOGRAPHY,
} from '@/constants/dashboard-design-panels-inspector'
import {
  designStyleOffered,
  designStyleTakes,
  designStyleText,
} from '@/lib/dashboard-design-style'
import type { DashboardDesignTypographyControlsProps } from '@/types/interfaces/dashboard-design-panels'
import { ArrowsHorizontal, ArrowsVertical, TextAa } from '@phosphor-icons/react'
import { UnitInput } from '@repo/ui/components/unit-input'

export function DashboardDesignTypographyControls({
  style,
  onStyle,
  colours,
  full,
}: DashboardDesignTypographyControlsProps) {
  return (
    <DashboardDesignInspectorSection title={DASHBOARD_DESIGN_SECTION_TYPOGRAPHY()}>
      {designStyleOffered('fontFamily') ? (
        <DashboardDesignTypographyFontRow style={style} onStyle={onStyle} />
      ) : null}
      {full && designStyleOffered('fontWeight') ? (
        <DashboardDesignTypographyWeightRow style={style} onStyle={onStyle} />
      ) : null}
      {designStyleOffered('fontSize') ? (
        <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_LABEL_FONT_SIZE()}>
          <UnitInput
            value={style?.fontSize}
            onChange={(next) => onStyle({ fontSize: next })}
            units={DASHBOARD_DESIGN_FONT_SIZE_UNITS}
            min={0}
            icon={TextAa}
            aria-label={DASHBOARD_DESIGN_LABEL_FONT_SIZE()}
          />
        </DashboardDesignInspectorRow>
      ) : null}
      {designStyleOffered('lineHeight') ? (
        <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_LABEL_LINE_HEIGHT()}>
          <UnitInput
            value={style?.lineHeight}
            onChange={(next) => onStyle({ lineHeight: next })}
            units={DASHBOARD_DESIGN_LINE_HEIGHT_UNITS}
            keywords={DASHBOARD_DESIGN_LINE_HEIGHT_KEYWORDS}
            min={0}
            icon={ArrowsVertical}
            aria-label={DASHBOARD_DESIGN_LABEL_LINE_HEIGHT()}
          />
        </DashboardDesignInspectorRow>
      ) : null}
      {full && designStyleOffered('letterSpacing') ? (
        <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_LABEL_LETTER_SPACING()}>
          <UnitInput
            value={style?.letterSpacing}
            onChange={(next) => onStyle({ letterSpacing: next })}
            units={DASHBOARD_DESIGN_LETTER_SPACING_UNITS}
            icon={ArrowsHorizontal}
            aria-label={DASHBOARD_DESIGN_LABEL_LETTER_SPACING()}
          />
        </DashboardDesignInspectorRow>
      ) : null}
      {designStyleOffered('color') ? (
        <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_LABEL_COLOUR()}>
          <DashboardDesignColourInput
            value={designStyleText(style, 'color')}
            label={DASHBOARD_DESIGN_LABEL_COLOUR()}
            colours={colours}
            takes={(colour) => designStyleTakes('color', colour)}
            onChange={(next) => onStyle({ color: next })}
          />
        </DashboardDesignInspectorRow>
      ) : null}
      {full && designStyleOffered('textAlign') ? (
        <DashboardDesignTypographyAlignRow style={style} onStyle={onStyle} />
      ) : null}
      {full && designStyleOffered('textDecoration') ? (
        <DashboardDesignTypographyStyleRow style={style} onStyle={onStyle} />
      ) : null}
      {full && designStyleOffered('textTransform') ? (
        <DashboardDesignTypographyCaseRow style={style} onStyle={onStyle} />
      ) : null}
    </DashboardDesignInspectorSection>
  )
}
