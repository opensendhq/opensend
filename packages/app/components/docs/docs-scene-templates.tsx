import {
  DASHBOARD_TEMPLATES_DESCRIPTION,
  DASHBOARD_TEMPLATES_SEARCH_LABEL,
  DASHBOARD_TEMPLATES_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-list-copy'
import { DESIGN_SYSTEM_THUMB_CARD_SAMPLES } from '@/constants/dashboard-template-lists'
import { DocsSceneKeyAction } from '@/components/docs/docs-scene-key-action'
import { DOCS_SCENE_TEMPLATE_COLUMNS } from '@/constants/docs-scene-samples'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsScenePage } from '@/components/docs/docs-scene-page'
import type { DocsSceneTemplatesProps } from '@/types/types/docs'
import { dashboardEmpty } from '@/constants/dashboard-lists'
import { DataTable } from '@repo/ui/components/data-table'
import { DOCS_SCENE_MARKS } from '@/constants/docs-scenes'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { useMemo } from 'react'

export function DocsSceneTemplates({ scene, mark, step }: DocsSceneTemplatesProps) {
  const designSystemThumbCardSamples = useMemo(() => DESIGN_SYSTEM_THUMB_CARD_SAMPLES(), [])
  const docsSceneTemplateColumns = useMemo(() => DOCS_SCENE_TEMPLATE_COLUMNS(), [])
  return (
    <DocsSceneWindow scene={scene}>
      <DocsScenePage
        screen={DASHBOARD_SCREENS.TEMPLATES}
        description={DASHBOARD_TEMPLATES_DESCRIPTION()}
        searchLabel={DASHBOARD_TEMPLATES_SEARCH_LABEL()}
        searchPlaceholder={DASHBOARD_TEMPLATES_SEARCH_PLACEHOLDER()}
        action={
          <DocsSceneKeyAction
            id={DOCS_SCENE_MARKS.NEW_TEMPLATE}
            screen={DASHBOARD_SCREENS.TEMPLATES}
            mark={mark}
            step={step}
          />
        }
      >
        <DataTable
          items={designSystemThumbCardSamples}
          columns={docsSceneTemplateColumns}
          itemKey={(row) => row.id}
          empty={dashboardEmpty(DASHBOARD_SCREENS.TEMPLATES, false)}
        />
      </DocsScenePage>
    </DocsSceneWindow>
  )
}
