import { DocsSceneCreate } from '@/components/docs/docs-scene-create'
import { DocsSceneEmailsPage } from '@/components/docs/docs-scene-emails-page'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import {
  DASHBOARD_EMAIL_SEND_DESCRIPTION,
  DASHBOARD_EMAIL_SEND_TITLE,
} from '@/constants/dashboard-mail-copy'
import { DOCS_SCENE_EMAIL_FIELDS } from '@/constants/docs-scene-samples'
import { DOCS_SCENE_EMAIL_VALUES, DOCS_SCENES } from '@/constants/docs-scenes'
import type { DocsSceneEmailsProps } from '@/types/types/docs'

export function DocsSceneEmails({ scene, mark, step }: DocsSceneEmailsProps) {
  const page = <DocsSceneEmailsPage mark={mark} step={step} />

  if (scene === DOCS_SCENES.EMAILS) return <DocsSceneWindow scene={scene}>{page}</DocsSceneWindow>

  return (
    <DocsSceneCreate
      scene={scene}
      title={DASHBOARD_EMAIL_SEND_TITLE}
      description={DASHBOARD_EMAIL_SEND_DESCRIPTION}
      submitLabel={DASHBOARD_EMAIL_SEND_TITLE}
      fields={DOCS_SCENE_EMAIL_FIELDS}
      values={DOCS_SCENE_EMAIL_VALUES}
      page={page}
      mark={mark}
      step={step}
    />
  )
}
