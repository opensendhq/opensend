import { DashboardDesignInspectorRow } from '@/components/dashboard/dashboard-design-inspector-row'
import {
  DASHBOARD_DESIGN_ITALIC,
  DASHBOARD_DESIGN_ITALIC_LABEL,
  DASHBOARD_DESIGN_LABEL_STYLE,
  DASHBOARD_DESIGN_TEXT_DECORATION_ICONS,
  DASHBOARD_DESIGN_TEXT_DECORATION_LABELS,
  DASHBOARD_DESIGN_TEXT_DECORATIONS,
} from '@/constants/dashboard-design-panels-inspector'
import { designStyleOffered, designStyleText } from '@/lib/dashboard-design-style'
import type { DashboardDesignStyleRowProps } from '@/types/interfaces/dashboard-design-panels'
import { TextItalic } from '@phosphor-icons/react'
import { valuesOf } from '@repo/api/constants/sets'
import { Hint } from '@repo/ui/components/hint'
import { Toggle } from '@repo/ui/components/toggle'
import { ToggleGroup, ToggleGroupItem } from '@repo/ui/components/toggle-group'

export function DashboardDesignTypographyStyleRow({ style, onStyle }: DashboardDesignStyleRowProps) {
  const italic = designStyleText(style, 'fontStyle')?.toLowerCase() === DASHBOARD_DESIGN_ITALIC

  return (
    <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_LABEL_STYLE()}>
      <div className="flex items-center gap-0.5">
        {designStyleOffered('fontStyle') ? (
          <Hint label={DASHBOARD_DESIGN_ITALIC_LABEL()}>
            <span className="inline-flex">
              <Toggle
                size="sm"
                pressed={italic}
                aria-label={DASHBOARD_DESIGN_ITALIC_LABEL()}
                onPressedChange={(on) =>
                  onStyle({ fontStyle: on ? DASHBOARD_DESIGN_ITALIC : undefined })
                }
              >
                <TextItalic />
              </Toggle>
            </span>
          </Hint>
        ) : null}
        <ToggleGroup
          type="single"
          size="sm"
          value={designStyleText(style, 'textDecoration') ?? ''}
          onValueChange={(next) => onStyle({ textDecoration: next || undefined })}
          aria-label={DASHBOARD_DESIGN_LABEL_STYLE()}
          className="gap-0.5"
        >
          {valuesOf(DASHBOARD_DESIGN_TEXT_DECORATIONS).map((decoration) => {
            const DecorationIcon = DASHBOARD_DESIGN_TEXT_DECORATION_ICONS[decoration]
            return (
              <Hint key={decoration} label={DASHBOARD_DESIGN_TEXT_DECORATION_LABELS[decoration]?.()}>
                <span className="inline-flex">
                  <ToggleGroupItem
                    value={decoration}
                    aria-label={DASHBOARD_DESIGN_TEXT_DECORATION_LABELS[decoration]?.()}
                  >
                    <DecorationIcon />
                  </ToggleGroupItem>
                </span>
              </Hint>
            )
          })}
        </ToggleGroup>
      </div>
    </DashboardDesignInspectorRow>
  )
}
