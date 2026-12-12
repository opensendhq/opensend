import { DashboardUsageGroups } from '@/components/dashboard/dashboard-usage-groups'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { DASHBOARD_SETTINGS_DESCRIPTION } from '@/constants/dashboard-list-copy'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import {
  DOCS_SCENE_MARKS,
  DOCS_SCENE_PAGE_CLASS,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
} from '@/constants/docs-scenes'
import { docsSceneUsage } from '@/lib/docs-scenes'
import type { DocsSceneUsageProps } from '@/types/types/docs'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { useMemo } from 'react'

export function DocsSceneUsage({ scene, mark, step }: DocsSceneUsageProps) {
  const view = useMemo(() => docsSceneUsage(), [])

  return (
    <DocsSceneWindow scene={scene}>
      <ShellPage
        title={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.SETTINGS]?.()}
        description={DASHBOARD_SETTINGS_DESCRIPTION()}
        className={DOCS_SCENE_PAGE_CLASS}
      >
        <DocsWalkthroughMark
          id={DOCS_SCENE_MARKS.USAGE_METERS}
          mark={mark}
          step={step}
          className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
        >
          <DashboardUsageGroups groups={view?.groups ?? []} />
        </DocsWalkthroughMark>
      </ShellPage>
    </DocsSceneWindow>
  )
}
