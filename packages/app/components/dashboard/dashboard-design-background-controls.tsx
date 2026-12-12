import { DashboardDesignBackgroundImage } from '@/components/dashboard/dashboard-design-background-image'
import { DashboardDesignColourInput } from '@/components/dashboard/dashboard-design-colour-input'
import { DashboardDesignInspectorRow } from '@/components/dashboard/dashboard-design-inspector-row'
import { DashboardDesignInspectorSection } from '@/components/dashboard/dashboard-design-inspector-section'
import {
  DASHBOARD_DESIGN_BACKGROUND_IMAGE_KEYS,
  DASHBOARD_DESIGN_LABEL_COLOUR,
  DASHBOARD_DESIGN_SECTION_BACKGROUND,
} from '@/constants/dashboard-design-panels-inspector'
import {
  designStyleOffered,
  designStyleTakes,
  designStyleText,
} from '@/lib/dashboard-design-style'
import type { DashboardDesignStyleSectionProps } from '@/types/interfaces/dashboard-design-panels'

export function DashboardDesignBackgroundControls({
  style,
  onStyle,
  colours,
}: DashboardDesignStyleSectionProps) {
  return (
    <DashboardDesignInspectorSection title={DASHBOARD_DESIGN_SECTION_BACKGROUND()}>
      {designStyleOffered('backgroundColor') ? (
        <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_LABEL_COLOUR()}>
          <DashboardDesignColourInput
            value={designStyleText(style, 'backgroundColor') ?? designStyleText(style, 'background')}
            label={DASHBOARD_DESIGN_SECTION_BACKGROUND()}
            colours={colours}
            takes={(colour) => designStyleTakes('backgroundColor', colour)}
            onChange={(next) => onStyle({ backgroundColor: next, background: undefined })}
          />
        </DashboardDesignInspectorRow>
      ) : null}
      {DASHBOARD_DESIGN_BACKGROUND_IMAGE_KEYS.every(designStyleOffered) ? (
        <DashboardDesignBackgroundImage style={style} onStyle={onStyle} />
      ) : null}
    </DashboardDesignInspectorSection>
  )
}
