import { DashboardDesignBackgroundControls } from '@/components/dashboard/dashboard-design-background-controls'
import { DashboardDesignCodeField } from '@/components/dashboard/dashboard-design-code-field'
import { DashboardDesignDarkControls } from '@/components/dashboard/dashboard-design-dark-controls'
import { DashboardDesignFonts } from '@/components/dashboard/dashboard-design-fonts'
import { DASHBOARD_DESIGN_FONTS_TITLE } from '@/constants/dashboard-design'
import {
  DASHBOARD_DESIGN_CSS_DIALOG_DESCRIPTION,
  DASHBOARD_DESIGN_CSS_HINT,
  DASHBOARD_DESIGN_CSS_LABEL,
  DASHBOARD_DESIGN_SECTION_CSS,
} from '@/constants/dashboard-design-code'
import { DashboardDesignInspectorHeader } from '@/components/dashboard/dashboard-design-inspector-header'
import { DashboardDesignInspectorRow } from '@/components/dashboard/dashboard-design-inspector-row'
import { DashboardDesignInspectorSection } from '@/components/dashboard/dashboard-design-inspector-section'
import { DashboardDesignInspectorText } from '@/components/dashboard/dashboard-design-inspector-text'
import { DashboardDesignTypographyControls } from '@/components/dashboard/dashboard-design-typography-controls'
import {
  DASHBOARD_DESIGN_BOX_PROPERTIES,
  DASHBOARD_DESIGN_INSPECTOR_BODY_CLASS,
  DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS,
  DASHBOARD_DESIGN_LABEL_MAX_WIDTH,
  DASHBOARD_DESIGN_LABEL_PADDING,
  DASHBOARD_DESIGN_PAGE_HINT,
  DASHBOARD_DESIGN_PAGE_TITLE,
  DASHBOARD_DESIGN_PAGE_WIDTH_PLACEHOLDER,
  DASHBOARD_DESIGN_PREVIEW_HINT,
  DASHBOARD_DESIGN_PREVIEW_LABEL,
  DASHBOARD_DESIGN_PREVIEW_ROWS,
  DASHBOARD_DESIGN_SECTION_LAYOUT,
  DASHBOARD_DESIGN_SIZE_UNITS,
} from '@/constants/dashboard-design-panels-inspector'
import {
  DashboardDesignCodeContext,
  designCssPreview,
  designCssProblem,
} from '@/lib/dashboard-design-code'
import {
  designReadSides,
  designSidesPatch,
  designStyleApplied,
  designStyleOffered,
} from '@/lib/dashboard-design-style'
import type { DashboardDesignInspectorPageProps } from '@/types/interfaces/dashboard-design-panels'
import type { DashboardDesignStylePatch } from '@/types/types/dashboard-design-panels'
import { ArrowsOutLineHorizontal, Browser } from '@phosphor-icons/react'
import {
  DASHBOARD_DESIGN_CSS_MAX,
  DASHBOARD_DESIGN_PREVIEW_MAX,
} from '@repo/api/constants/dashboard-design'
import { ScrollFade } from '@repo/ui/components/scroll-fade'
import { SpacingBox } from '@repo/ui/components/spacing-box'
import { UnitInput } from '@repo/ui/components/unit-input'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { cn } from '@repo/ui/lib/utils'
import { use } from 'react'

export function DashboardDesignInspectorPage({
  page,
  onPage,
  preview,
  onPreview,
  colours,
  variables,
  fonts,
  onFonts,
  dark,
  onDark,
  css = '',
  onCss,
}: DashboardDesignInspectorPageProps) {
  const { html } = use(DashboardDesignCodeContext)
  const onStyle = (patch: DashboardDesignStylePatch) => onPage(designStyleApplied(page, patch))

  return (
    <>
      <DashboardDesignInspectorHeader icon={Browser} title={DASHBOARD_DESIGN_PAGE_TITLE()}>
        <p className={cn(DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS, 'mt-2')}>
          {DASHBOARD_DESIGN_PAGE_HINT()}
        </p>
      </DashboardDesignInspectorHeader>
      <ScrollFade className={DASHBOARD_DESIGN_INSPECTOR_BODY_CLASS}>
        <DashboardDesignInspectorSection title={DASHBOARD_DESIGN_PREVIEW_LABEL()}>
          <DashboardDesignInspectorText
            value={preview}
            label={DASHBOARD_DESIGN_PREVIEW_LABEL()}
            hint={DASHBOARD_DESIGN_PREVIEW_HINT()}
            rows={DASHBOARD_DESIGN_PREVIEW_ROWS}
            max={DASHBOARD_DESIGN_PREVIEW_MAX}
            variables={variables}
            onText={onPreview}
          />
        </DashboardDesignInspectorSection>
        <DashboardDesignInspectorSection title={DASHBOARD_DESIGN_SECTION_LAYOUT()}>
          {designStyleOffered('maxWidth') ? (
            <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_LABEL_MAX_WIDTH()}>
              <UnitInput
                value={page?.maxWidth}
                onChange={(next) => onStyle({ maxWidth: next })}
                units={DASHBOARD_DESIGN_SIZE_UNITS}
                min={0}
                icon={ArrowsOutLineHorizontal}
                placeholder={DASHBOARD_DESIGN_PAGE_WIDTH_PLACEHOLDER}
                aria-label={DASHBOARD_DESIGN_LABEL_MAX_WIDTH()}
              />
            </DashboardDesignInspectorRow>
          ) : null}
          <SpacingBox
            padding={designReadSides(page, DASHBOARD_DESIGN_BOX_PROPERTIES.PADDING)}
            onPadding={(sides) =>
              onStyle(designSidesPatch(DASHBOARD_DESIGN_BOX_PROPERTIES.PADDING, sides))
            }
            paddingLabel={DASHBOARD_DESIGN_LABEL_PADDING()}
          />
        </DashboardDesignInspectorSection>
        <DashboardDesignBackgroundControls style={page} onStyle={onStyle} colours={colours} />
        <DashboardDesignTypographyControls
          style={page}
          onStyle={onStyle}
          colours={colours}
          full={false}
        />
        {onFonts ? (
          <DashboardDesignInspectorSection title={DASHBOARD_DESIGN_FONTS_TITLE()}>
            <DashboardDesignFonts fonts={fonts} onFonts={onFonts} />
          </DashboardDesignInspectorSection>
        ) : null}
        {onDark ? (
          <DashboardDesignDarkControls
            style={page}
            dark={dark}
            onDark={(patch) => onDark(designStyleApplied(dark, patch))}
            colours={colours}
            border={false}
          />
        ) : null}
        {onCss ? (
          <DashboardDesignInspectorSection
            title={DASHBOARD_DESIGN_SECTION_CSS()}
            defaultOpen={css !== ''}
          >
            <DashboardDesignCodeField
              value={css}
              label={DASHBOARD_DESIGN_CSS_LABEL()}
              language={CODE_LANGUAGES.CSS}
              max={DASHBOARD_DESIGN_CSS_MAX}
              hint={DASHBOARD_DESIGN_CSS_HINT()}
              dialogTitle={DASHBOARD_DESIGN_SECTION_CSS()}
              dialogDescription={DASHBOARD_DESIGN_CSS_DIALOG_DESCRIPTION()}
              problem={designCssProblem}
              preview={(draft) => designCssPreview(html, css, draft)}
              onText={onCss}
            />
          </DashboardDesignInspectorSection>
        ) : null}
      </ScrollFade>
    </>
  )
}
