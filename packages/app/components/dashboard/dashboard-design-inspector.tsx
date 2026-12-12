import { DashboardDesignInspectorBlock } from '@/components/dashboard/dashboard-design-inspector-block'
import { DashboardDesignInspectorPage } from '@/components/dashboard/dashboard-design-inspector-page'
import {
  DASHBOARD_DESIGN_INSPECTOR_LABEL,
  DASHBOARD_DESIGN_INSPECTOR_ROOT_CLASS,
} from '@/constants/dashboard-design-panels-inspector'
import { designFlatten } from '@/lib/dashboard-design'
import { DashboardDesignFontsContext } from '@/lib/dashboard-design-fonts'
import { designColoursOf } from '@/lib/dashboard-design-style'
import type { DashboardDesignInspectorProps } from '@/types/interfaces/dashboard-design'
import { cn } from '@repo/ui/lib/utils'
import { useMemo } from 'react'

export function DashboardDesignInspector({
  body,
  selectedId,
  onChange,
  onPatch,
  onSelect,
  page,
  onPage,
  preview,
  onPreview,
  variables,
  fonts = [],
  onFonts,
  dark,
  onDark,
  css,
  onCss,
  className,
}: DashboardDesignInspectorProps) {
  const colours = useMemo(() => designColoursOf(body, page), [body, page])
  const row = selectedId
    ? designFlatten(body).find((candidate) => candidate.block.id === selectedId)
    : undefined

  return (
    <aside
      aria-label={DASHBOARD_DESIGN_INSPECTOR_LABEL()}
      className={cn(DASHBOARD_DESIGN_INSPECTOR_ROOT_CLASS, className)}
    >
      <DashboardDesignFontsContext value={fonts}>
        {row ? (
          <DashboardDesignInspectorBlock
            key={row.block.id}
            body={body}
            row={row}
            onChange={onChange}
            onPatch={onPatch}
            onSelect={onSelect}
            colours={colours}
            variables={variables}
          />
        ) : (
          <DashboardDesignInspectorPage
            page={page}
            onPage={onPage}
            preview={preview}
            onPreview={onPreview}
            colours={colours}
            variables={variables}
            fonts={fonts}
            onFonts={onFonts}
            dark={dark}
            onDark={onDark}
            css={css}
            onCss={onCss}
          />
        )}
      </DashboardDesignFontsContext>
    </aside>
  )
}
