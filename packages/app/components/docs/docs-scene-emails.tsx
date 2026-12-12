import { DocsSceneCreate } from '@/components/docs/docs-scene-create'
import { DocsSceneEmailsPage } from '@/components/docs/docs-scene-emails-page'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DASHBOARD_DEFAULT_STATUS } from '@/constants/dashboard'
import {
  DASHBOARD_EMAIL_SEND_DESCRIPTION,
  DASHBOARD_EMAIL_SEND_TITLE,
} from '@/constants/dashboard-mail-copy'
import {
  DOCS_SCENE_EMAIL_FIELDS,
  DOCS_SCENE_TOPIC_EMAIL_VALUES,
  docsSceneTopicEmailFields,
} from '@/constants/docs-scene-samples'
import { DOCS_SCENE_EMAIL_VALUES, DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import type { DocsSceneEmailsProps } from '@/types/types/docs'
import { DASHBOARD_MODES } from '@repo/api/constants/dashboard-sets'

export function DocsSceneEmails({ scene, mark, step }: DocsSceneEmailsProps) {
  if (scene === DOCS_SCENES.EMAILS_TEST || scene === DOCS_SCENES.EMAILS_TEST_ONLY) {
    return (
      <DocsSceneWindow scene={scene}>
        <DocsSceneEmailsPage
          mode={scene === DOCS_SCENES.EMAILS_TEST ? DASHBOARD_DEFAULT_STATUS : DASHBOARD_MODES.TEST}
          mark={mark}
          step={step}
        />
      </DocsSceneWindow>
    )
  }

  const page = <DocsSceneEmailsPage mark={mark} step={step} />

  if (scene === DOCS_SCENES.EMAILS) return <DocsSceneWindow scene={scene}>{page}</DocsSceneWindow>

  const topic = scene === DOCS_SCENES.EMAIL_SEND_TOPIC

  return (
    <DocsSceneCreate
      scene={scene}
      title={DASHBOARD_EMAIL_SEND_TITLE()}
      description={DASHBOARD_EMAIL_SEND_DESCRIPTION()}
      submitLabel={DASHBOARD_EMAIL_SEND_TITLE()}
      fields={topic ? docsSceneTopicEmailFields() : DOCS_SCENE_EMAIL_FIELDS()}
      values={topic ? DOCS_SCENE_TOPIC_EMAIL_VALUES() : DOCS_SCENE_EMAIL_VALUES}
      page={page}
      moreOpen={topic}
      fieldMark={topic ? DOCS_SCENE_MARKS.EMAIL_TOPIC : undefined}
      mark={mark}
      step={step}
    />
  )
}
