import {
  DASHBOARD_BROADCAST_BACK,
  DASHBOARD_BROADCAST_BACK_HINT,
  DASHBOARD_BROADCAST_PREVIEW_LABEL,
  DASHBOARD_BROADCAST_SCHEDULE,
  DASHBOARD_BROADCAST_SEND,
  DASHBOARD_BROADCAST_STUDIO_LABEL,
  DASHBOARD_STUDIO_SAVE_HINT,
  DASHBOARD_STUDIO_TEST,
} from '@/constants/dashboard-studio'
import {
  DASHBOARD_BROADCAST_DESIGN_TAB_ITEMS,
  DASHBOARD_BROADCAST_DESIGN_TABS_LABEL,
  DASHBOARD_DESIGN_PREVIEW_CLASS,
  DASHBOARD_DESIGN_TABS,
} from '@/constants/dashboard-design-studio'
import {
  DASHBOARD_EDITOR_BAR_CLASS,
  DASHBOARD_EDITOR_TABS_CLASS,
  DASHBOARD_EDITOR_TABS_LIST_CLASS,
} from '@/constants/dashboard-automation-editor'
import {
  SITE_BROADCASTS_FROM,
  SITE_BROADCASTS_HTML,
  SITE_BROADCASTS_SUBJECT,
} from '@/constants/site-broadcasts'
import { DOCS_SCENE_BROADCAST_NAME, DOCS_SCENE_MARKS } from '@/constants/docs-scenes'
import { DashboardPreviewPane } from '@/components/dashboard/dashboard-preview-pane'
import { DASHBOARD_BROADCAST_LOOKS } from '@/constants/dashboard-broadcast-lists'
import { DASHBOARD_BROADCAST_STATUSES } from '@repo/api/constants/dashboard-sets'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { CalendarBlank, Flask, PaperPlaneTilt } from '@phosphor-icons/react'
import { SAVE_INDICATOR_STATES } from '@repo/ui/constants/save-indicator'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DocsSceneStudio } from '@/components/docs/docs-scene-studio'
import { PageTabs, TabsContent } from '@repo/ui/components/page-tabs'
import { DASHBOARD_SURFACE_ORIGIN } from '@/constants/web-surfaces'
import { SaveIndicator } from '@repo/ui/components/save-indicator'
import type { DocsSceneBroadcastProps } from '@/types/types/docs'
import { Button } from '@repo/ui/components/button'
import { Badge } from '@repo/ui/components/badge'
import { useMemo } from 'react'

export function DocsSceneBroadcast({ scene, mark, step }: DocsSceneBroadcastProps) {
  const broadcastDesignTabItems = useMemo(() => DASHBOARD_BROADCAST_DESIGN_TAB_ITEMS(), [])
  const look = DASHBOARD_BROADCAST_LOOKS()[DASHBOARD_BROADCAST_STATUSES.DRAFT]

  return (
    <DocsSceneStudio
      scene={scene}
      label={DASHBOARD_BROADCAST_STUDIO_LABEL()}
      back={{
        href: `${DASHBOARD_SURFACE_ORIGIN}${dashboardPath(DASHBOARD_SCREENS.BROADCASTS)}`,
        label: DASHBOARD_BROADCAST_BACK(),
        hint: DASHBOARD_BROADCAST_BACK_HINT(),
      }}
      name={DOCS_SCENE_BROADCAST_NAME}
      meta={<Badge variant={look.badge}>{look.label}</Badge>}
      actions={
        <>
          <SaveIndicator state={SAVE_INDICATOR_STATES.SAVED} hint={DASHBOARD_STUDIO_SAVE_HINT()} />
          <DocsWalkthroughMark id={DOCS_SCENE_MARKS.TEST_BROADCAST} mark={mark} step={step}>
            <Button type="button" size="sm" variant="outline">
              <Flask />
              {DASHBOARD_STUDIO_TEST()}
            </Button>
          </DocsWalkthroughMark>
          <Button type="button" size="sm" variant="outline">
            <CalendarBlank />
            {DASHBOARD_BROADCAST_SCHEDULE()}
          </Button>
          <DocsWalkthroughMark id={DOCS_SCENE_MARKS.SEND_BROADCAST} mark={mark} step={step}>
            <Button type="button" size="sm">
              <PaperPlaneTilt />
              {DASHBOARD_BROADCAST_SEND()}
            </Button>
          </DocsWalkthroughMark>
        </>
      }
    >
      <PageTabs
        items={broadcastDesignTabItems}
        value={DASHBOARD_DESIGN_TABS.PREVIEW}
        onValueChange={() => undefined}
        aria-label={DASHBOARD_BROADCAST_DESIGN_TABS_LABEL()}
        className={DASHBOARD_EDITOR_TABS_CLASS}
        barClassName={DASHBOARD_EDITOR_BAR_CLASS}
        listClassName={DASHBOARD_EDITOR_TABS_LIST_CLASS}
      >
        <TabsContent
          value={DASHBOARD_DESIGN_TABS.PREVIEW}
          className={DASHBOARD_DESIGN_PREVIEW_CLASS}
        >
          <DashboardPreviewPane
            title={DASHBOARD_BROADCAST_PREVIEW_LABEL()}
            subject={SITE_BROADCASTS_SUBJECT}
            from={SITE_BROADCASTS_FROM}
            html={SITE_BROADCASTS_HTML}
            text=""
          />
        </TabsContent>
      </PageTabs>
    </DocsSceneStudio>
  )
}
