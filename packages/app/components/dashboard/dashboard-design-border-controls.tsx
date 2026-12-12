import { DashboardDesignColourInput } from '@/components/dashboard/dashboard-design-colour-input'
import { DashboardDesignInspectorRow } from '@/components/dashboard/dashboard-design-inspector-row'
import { DashboardDesignInspectorSection } from '@/components/dashboard/dashboard-design-inspector-section'
import {
  DASHBOARD_DESIGN_BORDER,
  DASHBOARD_DESIGN_BORDER_NONE,
  DASHBOARD_DESIGN_BORDER_NONE_LABEL,
  DASHBOARD_DESIGN_BORDER_PROPERTIES,
  DASHBOARD_DESIGN_BORDER_STYLE_LABELS,
  DASHBOARD_DESIGN_BORDER_STYLES,
  DASHBOARD_DESIGN_BORDER_WIDTH_UNITS,
  DASHBOARD_DESIGN_DEFAULT_LABEL,
  DASHBOARD_DESIGN_INSPECTOR_SELECT_CLASS,
  DASHBOARD_DESIGN_LABEL_COLOUR,
  DASHBOARD_DESIGN_LABEL_RADIUS,
  DASHBOARD_DESIGN_LABEL_STYLE,
  DASHBOARD_DESIGN_LABEL_WIDTH,
  DASHBOARD_DESIGN_RADIUS_UNITS,
  DASHBOARD_DESIGN_SECTION_BORDER,
  DASHBOARD_DESIGN_UNSET,
} from '@/constants/dashboard-design-panels-inspector'
import {
  designComposeBorder,
  designReadBorder,
  designStyleOffered,
  designStyleTakes,
  designStyleText,
} from '@/lib/dashboard-design-style'
import type {
  DashboardDesignBorder,
  DashboardDesignBorderControlsProps,
} from '@/types/interfaces/dashboard-design-panels'
import { BoundingBox, CornersOut } from '@phosphor-icons/react'
import { valuesOf } from '@repo/api/constants/sets'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select'
import { UnitInput } from '@repo/ui/components/unit-input'
import { parseLength } from '@repo/ui/lib/css-values'

export function DashboardDesignBorderControls({
  style,
  onStyle,
  colours,
  line,
}: DashboardDesignBorderControlsProps) {
  const property = line
    ? DASHBOARD_DESIGN_BORDER_PROPERTIES.BORDER_TOP
    : DASHBOARD_DESIGN_BORDER_PROPERTIES.BORDER
  const border = designReadBorder(style?.[property])
  const isNone = designStyleText(style, property)?.toLowerCase() === DASHBOARD_DESIGN_BORDER_NONE
  const styles = valuesOf(DASHBOARD_DESIGN_BORDER_STYLES)

  const composed = (patch: Partial<DashboardDesignBorder>) =>
    designComposeBorder({ ...(border ?? DASHBOARD_DESIGN_BORDER), ...patch })

  const write = (patch: Partial<DashboardDesignBorder>) => onStyle({ [property]: composed(patch) })

  return (
    <DashboardDesignInspectorSection title={DASHBOARD_DESIGN_SECTION_BORDER()}>
      {!line && designStyleOffered('borderRadius') ? (
        <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_LABEL_RADIUS()}>
          <UnitInput
            value={style?.borderRadius}
            onChange={(next) => onStyle({ borderRadius: next })}
            units={DASHBOARD_DESIGN_RADIUS_UNITS}
            min={0}
            icon={CornersOut}
            aria-label={DASHBOARD_DESIGN_LABEL_RADIUS()}
          />
        </DashboardDesignInspectorRow>
      ) : null}
      {designStyleOffered(property) ? (
        <>
          <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_LABEL_WIDTH()}>
            <UnitInput
              value={border?.width}
              onChange={(next) => {
                if (next === undefined) return
                if ((parseLength(next)?.amount ?? 0) <= 0) onStyle({ [property]: undefined })
                else write({ width: next })
              }}
              units={DASHBOARD_DESIGN_BORDER_WIDTH_UNITS}
              min={0}
              icon={BoundingBox}
              aria-label={DASHBOARD_DESIGN_LABEL_WIDTH()}
            />
          </DashboardDesignInspectorRow>
          <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_LABEL_STYLE()}>
            <Select
              value={isNone ? DASHBOARD_DESIGN_BORDER_NONE : (border?.style ?? DASHBOARD_DESIGN_UNSET)}
              onValueChange={(next) => {
                const picked = styles.find((option) => option === next)
                if (picked) write({ style: picked })
                else if (next === DASHBOARD_DESIGN_BORDER_NONE) {
                  onStyle({ [property]: DASHBOARD_DESIGN_BORDER_NONE })
                } else onStyle({ [property]: undefined })
              }}
            >
              <SelectTrigger
                size="sm"
                aria-label={DASHBOARD_DESIGN_LABEL_STYLE()}
                className={DASHBOARD_DESIGN_INSPECTOR_SELECT_CLASS}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={DASHBOARD_DESIGN_UNSET}>{DASHBOARD_DESIGN_DEFAULT_LABEL()}</SelectItem>
                <SelectItem value={DASHBOARD_DESIGN_BORDER_NONE}>
                  {DASHBOARD_DESIGN_BORDER_NONE_LABEL()}
                </SelectItem>
                {styles.map((option) => (
                  <SelectItem key={option} value={option}>
                    {DASHBOARD_DESIGN_BORDER_STYLE_LABELS[option]?.()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </DashboardDesignInspectorRow>
          <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_LABEL_COLOUR()}>
            <DashboardDesignColourInput
              value={border?.colour}
              label={DASHBOARD_DESIGN_LABEL_COLOUR()}
              placeholder={DASHBOARD_DESIGN_BORDER.colour}
              colours={colours}
              takes={(colour) => designStyleTakes(property, composed({ colour }))}
              onChange={(next) => write({ colour: next ?? DASHBOARD_DESIGN_BORDER.colour })}
            />
          </DashboardDesignInspectorRow>
        </>
      ) : null}
    </DashboardDesignInspectorSection>
  )
}
