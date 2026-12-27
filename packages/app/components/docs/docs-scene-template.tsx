import {
  DASHBOARD_STUDIO_FROM_PLACEHOLDER,
  DASHBOARD_STUDIO_NO_SUBJECT,
  DASHBOARD_STUDIO_NOTHING_WRITTEN,
  DASHBOARD_STUDIO_SAVE_HINT,
  DASHBOARD_STUDIO_TEST,
  DASHBOARD_TEMPLATE_BACK,
  DASHBOARD_TEMPLATE_BACK_HINT,
  DASHBOARD_TEMPLATE_PREVIEW_LABEL,
  DASHBOARD_TEMPLATE_PUBLISH,
  DASHBOARD_TEMPLATE_RESTORE,
  DASHBOARD_TEMPLATE_RESTORE_HINT,
  DASHBOARD_TEMPLATE_STUDIO_LABEL,
  DASHBOARD_TEMPLATE_VERSION_PREVIEW,
  DASHBOARD_TEMPLATE_VERSIONS,
  DASHBOARD_TEMPLATE_VERSIONS_BODY_CLASS,
  DASHBOARD_TEMPLATE_VERSIONS_FOOT_CLASS,
} from '@/constants/dashboard-studio'
import {
  DOCS_SCENE_MARKS,
  DOCS_SCENE_VERSIONS_HINT_CLASS,
  DOCS_SCENE_VERSIONS_LIST_CLASS,
  DOCS_SCENE_VERSIONS_PREVIEW_CLASS,
  DOCS_SCENE_VERSIONS_SIDE_CLASS,
  DOCS_SCENES,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
} from '@/constants/docs-scenes'
import {
  SITE_TEMPLATES_DEFAULTS,
  SITE_TEMPLATES_NAME,
  SITE_TEMPLATES_PICKED_HTML,
  SITE_TEMPLATES_PICKED_SUBJECT,
  SITE_TEMPLATES_PICKED_VERSION,
  SITE_TEMPLATES_VERSIONS,
} from '@/constants/site-templates'
import {
  DASHBOARD_DESIGN_PREVIEW_CLASS,
  DASHBOARD_DESIGN_TAB_ITEMS,
  DASHBOARD_DESIGN_TABS,
  DASHBOARD_DESIGN_TABS_LABEL,
} from '@/constants/dashboard-design-studio'
import {
  DASHBOARD_EDITOR_BAR_CLASS,
  DASHBOARD_EDITOR_TABS_CLASS,
  DASHBOARD_EDITOR_TABS_LIST_CLASS,
} from '@/constants/dashboard-automation-editor'
import {
  HOMEPAGE_SEND_ADDRESS,
  HOMEPAGE_SEND_SENDER,
  HOMEPAGE_TEMPLATE_SUBJECT,
} from '@/constants/homepage'
import { DashboardTemplateVersionChoices } from '@/components/dashboard/dashboard-template-version-choices'
import { DashboardPreviewPane } from '@/components/dashboard/dashboard-preview-pane'
import { ClockCounterClockwise, CloudArrowUp, Flask } from '@phosphor-icons/react'
import { DASHBOARD_TEMPLATE_STATUSES } from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_TEMPLATE_LOOKS } from '@/constants/dashboard-template-lists'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { SAVE_INDICATOR_STATES } from '@repo/ui/constants/save-indicator'
import { DOCS_SCENE_TEMPLATE_HTML } from '@/constants/docs-scene-samples'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DocsSceneStudio } from '@/components/docs/docs-scene-studio'
import { PageTabs, TabsContent } from '@repo/ui/components/page-tabs'
import { DASHBOARD_SURFACE_ORIGIN } from '@/constants/web-surfaces'
import { SaveIndicator } from '@repo/ui/components/save-indicator'
import { EmailPreview } from '@repo/ui/components/email-preview'
import type { DocsSceneTemplateProps } from '@/types/types/docs'
import { messageFilled } from '@/lib/dashboard-studio'
import { Button } from '@repo/ui/components/button'
import { Badge } from '@repo/ui/components/badge'
import { useMemo } from 'react'

export function DocsSceneTemplate({ scene, mark, step }: DocsSceneTemplateProps) {
  const designTabItems = useMemo(() => DASHBOARD_DESIGN_TAB_ITEMS(), [])
  const versions = scene === DOCS_SCENES.TEMPLATE_VERSIONS
  const look =
    DASHBOARD_TEMPLATE_LOOKS()[
      versions ? DASHBOARD_TEMPLATE_STATUSES.PUBLISHED : DASHBOARD_TEMPLATE_STATUSES.DRAFT
    ]

  return (
    <DocsSceneStudio
      scene={scene}
      label={DASHBOARD_TEMPLATE_STUDIO_LABEL()}
      back={{
        href: `${DASHBOARD_SURFACE_ORIGIN}${dashboardPath(DASHBOARD_SCREENS.TEMPLATES)}`,
        label: DASHBOARD_TEMPLATE_BACK(),
        hint: DASHBOARD_TEMPLATE_BACK_HINT(),
      }}
      name={SITE_TEMPLATES_NAME}
      meta={<Badge variant={look.badge}>{look.label}</Badge>}
      actions={
        <>
          <SaveIndicator state={SAVE_INDICATOR_STATES.SAVED} hint={DASHBOARD_STUDIO_SAVE_HINT()} />
          <DocsWalkthroughMark id={DOCS_SCENE_MARKS.TEST_TEMPLATE} mark={mark} step={step}>
            <Button type="button" size="sm" variant="outline">
              <Flask />
              {DASHBOARD_STUDIO_TEST()}
            </Button>
          </DocsWalkthroughMark>
          <DocsWalkthroughMark id={DOCS_SCENE_MARKS.PUBLISH_TEMPLATE} mark={mark} step={step}>
            <Button type="button" size="sm">
              <CloudArrowUp />
              {DASHBOARD_TEMPLATE_PUBLISH()}
            </Button>
          </DocsWalkthroughMark>
        </>
      }
      sheetTitle={DASHBOARD_TEMPLATE_VERSIONS()}
      sheet={
        versions ? (
          <div className={DASHBOARD_TEMPLATE_VERSIONS_BODY_CLASS}>
            <div className={DOCS_SCENE_VERSIONS_LIST_CLASS}>
              <DocsWalkthroughMark
                id={DOCS_SCENE_MARKS.TEMPLATE_VERSIONS}
                mark={mark}
                step={step}
                className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
              >
                <DashboardTemplateVersionChoices
                  rows={SITE_TEMPLATES_VERSIONS}
                  value={SITE_TEMPLATES_PICKED_VERSION}
                  onPick={() => undefined}
                />
              </DocsWalkthroughMark>
            </div>
            <div className={DOCS_SCENE_VERSIONS_SIDE_CLASS}>
              <EmailPreview
                className={DOCS_SCENE_VERSIONS_PREVIEW_CLASS}
                title={DASHBOARD_TEMPLATE_VERSION_PREVIEW()}
                subject={SITE_TEMPLATES_PICKED_SUBJECT}
                from={`${HOMEPAGE_SEND_SENDER} <${HOMEPAGE_SEND_ADDRESS}>`}
                html={messageFilled(SITE_TEMPLATES_PICKED_HTML, SITE_TEMPLATES_DEFAULTS, true)}
                subjectFallback={DASHBOARD_STUDIO_NO_SUBJECT()}
                emptyLabel={DASHBOARD_STUDIO_NOTHING_WRITTEN()}
              />
              <div className={DASHBOARD_TEMPLATE_VERSIONS_FOOT_CLASS}>
                <p className={DOCS_SCENE_VERSIONS_HINT_CLASS}>
                  {DASHBOARD_TEMPLATE_RESTORE_HINT()}
                </p>
                <DocsWalkthroughMark
                  id={DOCS_SCENE_MARKS.RESTORE_TEMPLATE_VERSION}
                  mark={mark}
                  step={step}
                >
                  <Button type="button" size="sm">
                    <ClockCounterClockwise />
                    {DASHBOARD_TEMPLATE_RESTORE()}
                  </Button>
                </DocsWalkthroughMark>
              </div>
            </div>
          </div>
        ) : undefined
      }
    >
      <PageTabs
        items={designTabItems}
        value={DASHBOARD_DESIGN_TABS.PREVIEW}
        onValueChange={() => undefined}
        aria-label={DASHBOARD_DESIGN_TABS_LABEL()}
        className={DASHBOARD_EDITOR_TABS_CLASS}
        barClassName={DASHBOARD_EDITOR_BAR_CLASS}
        listClassName={DASHBOARD_EDITOR_TABS_LIST_CLASS}
      >
        <TabsContent
          value={DASHBOARD_DESIGN_TABS.PREVIEW}
          className={DASHBOARD_DESIGN_PREVIEW_CLASS}
        >
          <DashboardPreviewPane
            title={DASHBOARD_TEMPLATE_PREVIEW_LABEL()}
            subject={HOMEPAGE_TEMPLATE_SUBJECT}
            from={DASHBOARD_STUDIO_FROM_PLACEHOLDER()}
            html={messageFilled(DOCS_SCENE_TEMPLATE_HTML, SITE_TEMPLATES_DEFAULTS, true)}
            text=""
          />
        </TabsContent>
      </PageTabs>
    </DocsSceneStudio>
  )
}
