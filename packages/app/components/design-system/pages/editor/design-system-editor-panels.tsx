import { DashboardDesignInspector } from '@/components/dashboard/dashboard-design-inspector'
import { DashboardDesignRail } from '@/components/dashboard/dashboard-design-rail'
import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DesignSystemEditorOutline } from '@/components/design-system/pages/editor/design-system-editor-outline'
import {
  DESIGN_SYSTEM_EDITOR_PANELS_BODY,
  DESIGN_SYSTEM_EDITOR_PANELS_CSS,
  DESIGN_SYSTEM_EDITOR_PANELS_DARK,
  DESIGN_SYSTEM_EDITOR_PANELS_EMPTY,
  DESIGN_SYSTEM_EDITOR_PANELS_FRAME_CLASS,
  DESIGN_SYSTEM_EDITOR_PANELS_GRID_CLASS,
  DESIGN_SYSTEM_EDITOR_PANELS_INSPECTOR_CLASS,
  DESIGN_SYSTEM_EDITOR_PANELS_NOTE,
  DESIGN_SYSTEM_EDITOR_PANELS_OUTLINE_HINT,
  DESIGN_SYSTEM_EDITOR_PANELS_OUTLINE_LABEL,
  DESIGN_SYSTEM_EDITOR_PANELS_PAGE,
  DESIGN_SYSTEM_EDITOR_PANELS_PREVIEW,
  DESIGN_SYSTEM_EDITOR_PANELS_RAIL_CLASS,
  DESIGN_SYSTEM_EDITOR_PANELS_SELECTED,
  DESIGN_SYSTEM_EDITOR_PANELS_TITLE,
  DESIGN_SYSTEM_EDITOR_PANELS_USES,
  DESIGN_SYSTEM_EDITOR_PANELS_VARIABLES,
} from '@/constants/design-system-editor-panels'
import { designPathOfId, designUpdateAt, designVariables } from '@/lib/dashboard-design'
import type { DashboardDesignChange } from '@/types/types/dashboard-design'
import type { DashboardDesignBlock } from '@repo/api/types/interfaces/dashboard-design'
import type { DashboardDesignStyle } from '@repo/api/types/types/dashboard-design'
import { ScrollFade } from '@repo/ui/components/scroll-fade'
import { useState } from 'react'

export function DesignSystemEditorPanels() {
  const [body, setBody] = useState<DashboardDesignBlock[]>(DESIGN_SYSTEM_EDITOR_PANELS_BODY)
  const [selectedId, setSelectedId] = useState<string | null>(DESIGN_SYSTEM_EDITOR_PANELS_SELECTED)
  const [page, setPage] = useState<DashboardDesignStyle | undefined>(
    DESIGN_SYSTEM_EDITOR_PANELS_PAGE,
  )
  const [preview, setPreview] = useState(DESIGN_SYSTEM_EDITOR_PANELS_PREVIEW)
  const [dark, setDark] = useState<DashboardDesignStyle | undefined>(
    DESIGN_SYSTEM_EDITOR_PANELS_DARK,
  )
  const [css, setCss] = useState(DESIGN_SYSTEM_EDITOR_PANELS_CSS)

  const variables = [
    ...new Set([
      ...DESIGN_SYSTEM_EDITOR_PANELS_VARIABLES,
      ...designVariables({ body, preview, style: page }),
    ]),
  ]

  const patch = (id: string, change: DashboardDesignChange) =>
    setBody((current) => {
      const path = designPathOfId(current, id)
      return path ? designUpdateAt(current, path, change) : current
    })

  return (
    <DesignSystemExample
      title={DESIGN_SYSTEM_EDITOR_PANELS_TITLE}
      uses={DESIGN_SYSTEM_EDITOR_PANELS_USES}
      note={DESIGN_SYSTEM_EDITOR_PANELS_NOTE}
      bodyClassName="block p-0"
    >
      <div className={DESIGN_SYSTEM_EDITOR_PANELS_FRAME_CLASS}>
        <div className={DESIGN_SYSTEM_EDITOR_PANELS_GRID_CLASS}>
          <DashboardDesignRail
            className={DESIGN_SYSTEM_EDITOR_PANELS_RAIL_CLASS}
            body={body}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onChange={setBody}
          />
          <ScrollFade className="bg-background p-4">
            <section aria-label={DESIGN_SYSTEM_EDITOR_PANELS_OUTLINE_LABEL} data-outline-root="">
              <p className="text-muted-foreground mb-3 text-xs leading-snug">
                {DESIGN_SYSTEM_EDITOR_PANELS_OUTLINE_HINT}
              </p>
              {body.length > 0 ? (
                <DesignSystemEditorOutline
                  body={body}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                />
              ) : (
                <p className="text-muted-foreground text-xs">{DESIGN_SYSTEM_EDITOR_PANELS_EMPTY}</p>
              )}
            </section>
          </ScrollFade>
          <DashboardDesignInspector
            className={DESIGN_SYSTEM_EDITOR_PANELS_INSPECTOR_CLASS}
            body={body}
            selectedId={selectedId}
            onChange={setBody}
            onPatch={patch}
            onSelect={setSelectedId}
            page={page}
            onPage={setPage}
            preview={preview}
            onPreview={setPreview}
            variables={variables}
            dark={dark}
            onDark={setDark}
            css={css}
            onCss={setCss}
          />
        </div>
      </div>
    </DesignSystemExample>
  )
}
