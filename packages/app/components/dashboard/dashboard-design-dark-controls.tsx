import { DashboardDesignColourInput } from '@/components/dashboard/dashboard-design-colour-input'
import { DashboardDesignInspectorRow } from '@/components/dashboard/dashboard-design-inspector-row'
import { DashboardDesignInspectorSection } from '@/components/dashboard/dashboard-design-inspector-section'
import {
  DASHBOARD_DESIGN_DARK_BACKGROUND,
  DASHBOARD_DESIGN_DARK_BORDER,
  DASHBOARD_DESIGN_DARK_HINT,
  DASHBOARD_DESIGN_DARK_TEXT,
  DASHBOARD_DESIGN_SECTION_DARK,
} from '@/constants/dashboard-design-code'
import {
  DASHBOARD_DESIGN_BORDER_PROPERTIES,
  DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS,
} from '@/constants/dashboard-design-panels-inspector'
import { designReadBorder, designStyleTakes, designStyleText } from '@/lib/dashboard-design-style'
import type { DashboardDesignDarkControlsProps } from '@/types/interfaces/dashboard-design-panels'

export function DashboardDesignDarkControls({
  style,
  dark,
  onDark,
  colours,
  border,
}: DashboardDesignDarkControlsProps) {
  const edge =
    designStyleText(style, 'borderColor') ??
    designReadBorder(style?.[DASHBOARD_DESIGN_BORDER_PROPERTIES.BORDER])?.colour ??
    designReadBorder(style?.[DASHBOARD_DESIGN_BORDER_PROPERTIES.BORDER_TOP])?.colour

  return (
    <DashboardDesignInspectorSection
      title={DASHBOARD_DESIGN_SECTION_DARK()}
      defaultOpen={dark !== undefined && Object.keys(dark).length > 0}
    >
      <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_DARK_TEXT()}>
        <DashboardDesignColourInput
          value={designStyleText(dark, 'color')}
          label={`${DASHBOARD_DESIGN_SECTION_DARK()}: ${DASHBOARD_DESIGN_DARK_TEXT()}`}
          placeholder={designStyleText(style, 'color')}
          colours={colours}
          takes={(colour) => designStyleTakes('color', colour)}
          onChange={(next) => onDark({ color: next })}
        />
      </DashboardDesignInspectorRow>
      <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_DARK_BACKGROUND()}>
        <DashboardDesignColourInput
          value={designStyleText(dark, 'backgroundColor')}
          label={`${DASHBOARD_DESIGN_SECTION_DARK()}: ${DASHBOARD_DESIGN_DARK_BACKGROUND()}`}
          placeholder={
            designStyleText(style, 'backgroundColor') ?? designStyleText(style, 'background')
          }
          colours={colours}
          takes={(colour) => designStyleTakes('backgroundColor', colour)}
          onChange={(next) => onDark({ backgroundColor: next })}
        />
      </DashboardDesignInspectorRow>
      {border ? (
        <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_DARK_BORDER()}>
          <DashboardDesignColourInput
            value={designStyleText(dark, 'borderColor')}
            label={`${DASHBOARD_DESIGN_SECTION_DARK()}: ${DASHBOARD_DESIGN_DARK_BORDER()}`}
            placeholder={edge}
            colours={colours}
            takes={(colour) => designStyleTakes('borderColor', colour)}
            onChange={(next) => onDark({ borderColor: next })}
          />
        </DashboardDesignInspectorRow>
      ) : null}
      <span className={DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS}>{DASHBOARD_DESIGN_DARK_HINT()}</span>
    </DashboardDesignInspectorSection>
  )
}
