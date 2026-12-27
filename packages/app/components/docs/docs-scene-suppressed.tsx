import {
  DASHBOARD_SUPPRESSION_ADD_DESCRIPTION,
  DASHBOARD_SUPPRESSION_ADD_TITLE,
} from '@/constants/dashboard-mail-copy'
import { DocsSceneSuppressedPage } from '@/components/docs/docs-scene-suppressed-page'
import { DASHBOARD_SUPPRESSION_FIELDS } from '@/constants/dashboard-suppressed-lists'
import { DOCS_SCENE_SUPPRESSION_VALUES, DOCS_SCENES } from '@/constants/docs-scenes'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsSceneCreate } from '@/components/docs/docs-scene-create'
import type { DocsSceneSuppressedProps } from '@/types/types/docs'
import { useMemo } from 'react'

export function DocsSceneSuppressed({ scene, mark, step }: DocsSceneSuppressedProps) {
  const suppressionFields = useMemo(() => DASHBOARD_SUPPRESSION_FIELDS(), [])
  const page = (
    <DocsSceneSuppressedPage
      added={scene === DOCS_SCENES.SUPPRESSED_ADDED}
      mark={mark}
      step={step}
    />
  )

  if (scene !== DOCS_SCENES.SUPPRESSION_ADD) {
    return <DocsSceneWindow scene={scene}>{page}</DocsSceneWindow>
  }

  return (
    <DocsSceneCreate
      scene={scene}
      title={DASHBOARD_SUPPRESSION_ADD_TITLE()}
      description={DASHBOARD_SUPPRESSION_ADD_DESCRIPTION()}
      submitLabel={DASHBOARD_SUPPRESSION_ADD_TITLE()}
      fields={suppressionFields}
      values={DOCS_SCENE_SUPPRESSION_VALUES}
      page={page}
      mark={mark}
      step={step}
    />
  )
}
