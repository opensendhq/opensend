import { DashboardUsageGroups } from '@/components/dashboard/dashboard-usage-groups'
import { DocsSceneSettingsPage } from '@/components/docs/docs-scene-settings-page'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DASHBOARD_SETTINGS_TAB_IDS } from '@/constants/dashboard'
import {
  DOCS_SCENE_MARKS,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
} from '@/constants/docs-scenes'
import { docsSceneUsage } from '@/lib/docs-scenes'
import type { DocsSceneUsageProps } from '@/types/types/docs'
import { useMemo } from 'react'

export function DocsSceneUsage({ scene, mark, step }: DocsSceneUsageProps) {
  const view = useMemo(() => docsSceneUsage(), [])

  return (
    <DocsSceneWindow scene={scene}>
      <DocsSceneSettingsPage tab={DASHBOARD_SETTINGS_TAB_IDS.USAGE}>
        <DocsWalkthroughMark
          id={DOCS_SCENE_MARKS.USAGE_METERS}
          mark={mark}
          step={step}
          className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
        >
          <DashboardUsageGroups groups={view?.groups ?? []} />
        </DocsWalkthroughMark>
      </DocsSceneSettingsPage>
    </DocsSceneWindow>
  )
}
