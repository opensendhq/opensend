import { DashboardDesignFontSelect } from '@/components/dashboard/dashboard-design-font-select'
import { DashboardDesignInspectorRow } from '@/components/dashboard/dashboard-design-inspector-row'
import {
  DASHBOARD_DESIGN_FONT_ALONE_NOTE,
  DASHBOARD_DESIGN_FONT_SEPARATOR,
  DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS,
  DASHBOARD_DESIGN_LABEL_FONT,
} from '@/constants/dashboard-design-panels-inspector'
import { designFontLinked } from '@/constants/dashboard-design'
import { DashboardDesignFontsContext, designFontNamed } from '@/lib/dashboard-design-fonts'
import { designStyleText } from '@/lib/dashboard-design-style'
import type { DashboardDesignStyleRowProps } from '@/types/interfaces/dashboard-design-panels'
import { FIELD_ERROR_COMPACT_CLASS } from '@repo/ui/constants/ui'
import { fontFamilyProblem } from '@repo/ui/lib/template-validation'
import { use } from 'react'

export function DashboardDesignTypographyFontRow({ style, onStyle }: DashboardDesignStyleRowProps) {
  const fontFamily = designStyleText(style, 'fontFamily')
  const problem = fontFamilyProblem(fontFamily)
  const linked = designFontNamed(use(DashboardDesignFontsContext), fontFamily)
  const alone =
    !linked && Boolean(fontFamily) && !fontFamily?.includes(DASHBOARD_DESIGN_FONT_SEPARATOR)

  return (
    <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_LABEL_FONT()}>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <DashboardDesignFontSelect
          value={fontFamily}
          onChange={(next) => onStyle({ fontFamily: next })}
        />
        {problem ? <span className={FIELD_ERROR_COMPACT_CLASS}>{problem}</span> : null}
        {!problem && alone ? (
          <span className={DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS}>
            {DASHBOARD_DESIGN_FONT_ALONE_NOTE()}
          </span>
        ) : null}
        {!problem && linked ? (
          <span className={DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS}>
            {designFontLinked(linked.fallback)}
          </span>
        ) : null}
      </div>
    </DashboardDesignInspectorRow>
  )
}
