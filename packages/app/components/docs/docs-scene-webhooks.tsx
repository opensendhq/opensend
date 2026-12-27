import {
  DASHBOARD_WEBHOOK_ADD_DESCRIPTION,
  DASHBOARD_WEBHOOK_ADD_TITLE,
  DASHBOARD_WEBHOOK_DELIVERIES_CLOSE,
  DASHBOARD_WEBHOOK_DELIVERIES_TITLE,
  DASHBOARD_WEBHOOK_SECRET_DESCRIPTION,
  DASHBOARD_WEBHOOK_SECRET_NOTICE,
  DASHBOARD_WEBHOOK_SECRET_TITLE,
} from '@/constants/dashboard-webhook-copy'
import {
  DOCS_SCENE_DELIVERIES,
  DOCS_SCENE_DELIVERY_COLUMNS,
  DOCS_SCENE_WEBHOOK_SECRET,
  DOCS_SCENE_WEBHOOK_VALUES,
} from '@/constants/docs-scene-samples'
import {
  DOCS_SCENE_MARKS,
  DOCS_SCENES,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
} from '@/constants/docs-scenes'
import {
  DASHBOARD_DELIVERY_EMPTY,
  DASHBOARD_WEBHOOK_FIELDS,
} from '@/constants/dashboard-webhook-lists'
import { DocsSceneWebhooksPage } from '@/components/docs/docs-scene-webhooks-page'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsSceneSecret } from '@/components/docs/docs-scene-secret'
import { DocsSceneDialog } from '@/components/docs/docs-scene-dialog'
import { DocsSceneCreate } from '@/components/docs/docs-scene-create'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { SITE_WEBHOOKS_ENDPOINT } from '@/constants/site-webhooks'
import type { DocsSceneWebhooksProps } from '@/types/types/docs'
import { DataTable } from '@repo/ui/components/data-table'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { Button } from '@repo/ui/components/button'
import { useMemo } from 'react'

export function DocsSceneWebhooks({ scene, mark, step }: DocsSceneWebhooksProps) {
  const docsSceneDeliveryColumns = useMemo(() => DOCS_SCENE_DELIVERY_COLUMNS(), [])
  const deliveryEmpty = useMemo(() => DASHBOARD_DELIVERY_EMPTY(), [])
  const webhookFields = useMemo(() => DASHBOARD_WEBHOOK_FIELDS(), [])
  const page = (
    <DocsSceneWebhooksPage
      added={scene === DOCS_SCENES.WEBHOOK_DELIVERIES}
      mark={mark}
      step={step}
    />
  )

  if (scene === DOCS_SCENES.WEBHOOKS) return <DocsSceneWindow scene={scene}>{page}</DocsSceneWindow>

  if (scene === DOCS_SCENES.WEBHOOK_SECRET) {
    return (
      <DocsSceneWindow scene={scene}>
        <DocsSceneSecret
          frameTitle={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.WEBHOOKS]?.()}
          title={DASHBOARD_WEBHOOK_SECRET_TITLE()}
          description={DASHBOARD_WEBHOOK_SECRET_DESCRIPTION()}
          name={DASHBOARD_WEBHOOK_SECRET_TITLE()}
          value={DOCS_SCENE_WEBHOOK_SECRET}
          notice={DASHBOARD_WEBHOOK_SECRET_NOTICE()}
          page={page}
          mark={mark}
          step={step}
        />
      </DocsSceneWindow>
    )
  }

  if (scene === DOCS_SCENES.WEBHOOK_DELIVERIES) {
    return (
      <DocsSceneWindow scene={scene}>
        <DocsSceneDialog
          frameTitle={DASHBOARD_WEBHOOK_DELIVERIES_TITLE()}
          title={DASHBOARD_WEBHOOK_DELIVERIES_TITLE()}
          description={SITE_WEBHOOKS_ENDPOINT}
          page={page}
          wide
          actions={
            <Button type="button" variant="ghost">
              {DASHBOARD_WEBHOOK_DELIVERIES_CLOSE()}
            </Button>
          }
        >
          <DocsWalkthroughMark
            id={DOCS_SCENE_MARKS.WEBHOOK_DELIVERIES}
            mark={mark}
            step={step}
            className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
          >
            <DataTable
              items={DOCS_SCENE_DELIVERIES()}
              columns={docsSceneDeliveryColumns}
              itemKey={(row) => row.id}
              empty={deliveryEmpty}
            />
          </DocsWalkthroughMark>
        </DocsSceneDialog>
      </DocsSceneWindow>
    )
  }

  return (
    <DocsSceneCreate
      scene={scene}
      title={DASHBOARD_WEBHOOK_ADD_TITLE()}
      description={DASHBOARD_WEBHOOK_ADD_DESCRIPTION()}
      submitLabel={DASHBOARD_WEBHOOK_ADD_TITLE()}
      fields={webhookFields}
      values={DOCS_SCENE_WEBHOOK_VALUES}
      page={page}
      mark={mark}
      step={step}
    />
  )
}
