import { DocsSceneKeyAction } from '@/components/docs/docs-scene-key-action'
import { DocsScenePage } from '@/components/docs/docs-scene-page'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { dashboardEmpty } from '@/constants/dashboard-lists'
import {
  DASHBOARD_WEBHOOKS_DESCRIPTION,
  DASHBOARD_WEBHOOKS_SEARCH_LABEL,
  DASHBOARD_WEBHOOKS_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-webhook-copy'
import { DOCS_SCENE_WEBHOOK_COLUMNS, docsSceneWebhookRows } from '@/constants/docs-scene-samples'
import { DOCS_SCENE_MARKS } from '@/constants/docs-scenes'
import type { DocsSceneWebhooksPageProps } from '@/types/interfaces/docs'
import { DataTable } from '@repo/ui/components/data-table'
import { useMemo } from 'react'

export function DocsSceneWebhooksPage({ added, mark, step }: DocsSceneWebhooksPageProps) {
  const docsSceneWebhookColumns = useMemo(() => DOCS_SCENE_WEBHOOK_COLUMNS(), [])
  return (
    <DocsScenePage
      screen={DASHBOARD_SCREENS.WEBHOOKS}
      description={DASHBOARD_WEBHOOKS_DESCRIPTION()}
      searchLabel={DASHBOARD_WEBHOOKS_SEARCH_LABEL()}
      searchPlaceholder={DASHBOARD_WEBHOOKS_SEARCH_PLACEHOLDER()}
      action={
        <DocsSceneKeyAction
          id={DOCS_SCENE_MARKS.ADD_WEBHOOK}
          screen={DASHBOARD_SCREENS.WEBHOOKS}
          mark={mark}
          step={step}
        />
      }
    >
      <DataTable
        items={docsSceneWebhookRows(added)}
        columns={docsSceneWebhookColumns}
        itemKey={(row) => row.id}
        empty={dashboardEmpty(DASHBOARD_SCREENS.WEBHOOKS, false)}
      />
    </DocsScenePage>
  )
}
