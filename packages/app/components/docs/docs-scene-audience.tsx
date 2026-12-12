import { DocsScenePage } from '@/components/docs/docs-scene-page'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { DASHBOARD_ACTION_KEYS } from '@/constants/dashboard-actions'
import {
  DASHBOARD_AUDIENCE_DESCRIPTION,
  DASHBOARD_AUDIENCE_EYEBROW,
  DASHBOARD_CONTACT_ADD_TITLE,
  DASHBOARD_CONTACTS_SEARCH_LABEL,
  DASHBOARD_CONTACTS_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-list-copy'
import { dashboardEmpty } from '@/constants/dashboard-lists'
import { DOCS_SCENE_CONTACT_COLUMNS } from '@/constants/docs-scene-samples'
import { DOCS_SCENE_MARKS } from '@/constants/docs-scenes'
import { SITE_AUDIENCES_AUDIENCE_ROWS, SITE_AUDIENCES_CONTACT_ROWS } from '@/constants/site-audiences'
import type { DocsSceneAudienceProps } from '@/types/types/docs'
import { Plus } from '@phosphor-icons/react'
import { ActionButton } from '@repo/ui/components/action-button'
import { DataTable } from '@repo/ui/components/data-table'
import { useMemo } from 'react'

export function DocsSceneAudience({ scene, mark, step }: DocsSceneAudienceProps) {
  const docsSceneContactColumns = useMemo(() => DOCS_SCENE_CONTACT_COLUMNS(), [])
  return (
    <DocsSceneWindow scene={scene}>
      <DocsScenePage
        screen={DASHBOARD_SCREENS.AUDIENCE}
        eyebrow={DASHBOARD_AUDIENCE_EYEBROW()}
        title={SITE_AUDIENCES_AUDIENCE_ROWS[0]?.name}
        description={DASHBOARD_AUDIENCE_DESCRIPTION()}
        searchLabel={DASHBOARD_CONTACTS_SEARCH_LABEL()}
        searchPlaceholder={DASHBOARD_CONTACTS_SEARCH_PLACEHOLDER()}
        action={
          <DocsWalkthroughMark id={DOCS_SCENE_MARKS.ADD_CONTACT} mark={mark} step={step}>
            <ActionButton size="sm" keys={DASHBOARD_ACTION_KEYS} bind={false}>
              <Plus />
              {DASHBOARD_CONTACT_ADD_TITLE()}
            </ActionButton>
          </DocsWalkthroughMark>
        }
      >
        <DataTable
          items={SITE_AUDIENCES_CONTACT_ROWS()}
          columns={docsSceneContactColumns}
          itemKey={(row) => row.id}
          empty={dashboardEmpty(DASHBOARD_SCREENS.AUDIENCE, false)}
        />
      </DocsScenePage>
    </DocsSceneWindow>
  )
}
