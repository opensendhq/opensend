import {
  DASHBOARD_EDITOR_BACK,
  DASHBOARD_EDITOR_BACK_HINT,
  DASHBOARD_EDITOR_BAR_CLASS,
  DASHBOARD_EDITOR_EYEBROW,
  DASHBOARD_EDITOR_PANEL_CLASS,
  DASHBOARD_EDITOR_PAUSE,
  DASHBOARD_EDITOR_PUBLISH,
  DASHBOARD_EDITOR_RUN_EMPTY,
  DASHBOARD_EDITOR_RUN_SEARCH,
  DASHBOARD_EDITOR_RUN_SHEET_TITLE,
  DASHBOARD_EDITOR_RUN_STEPS_TITLE,
  DASHBOARD_EDITOR_SAVE_HINT,
  DASHBOARD_EDITOR_SCROLL_PANEL_CLASS,
  DASHBOARD_EDITOR_TAB_ITEMS,
  DASHBOARD_EDITOR_TABS_CLASS,
  DASHBOARD_EDITOR_TABS_LIST_CLASS,
  DASHBOARD_EDITOR_TEST,
} from '@/constants/dashboard-automation-editor'
import {
  DOCS_SCENE_FACT_COLUMNS,
  DOCS_SCENE_FLOW_CLASS,
  DOCS_SCENE_MARKS,
  DOCS_SCENE_RUN_HEAD_CLASS,
  DOCS_SCENE_RUNS_CLASS,
  DOCS_SCENE_SHEET_BODY_CLASS,
  DOCS_SCENES,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
} from '@/constants/docs-scenes'
import {
  DASHBOARD_EDITOR_RUN_SEARCH_LABEL,
  DASHBOARD_EDITOR_TABS_LABEL,
} from '@/constants/dashboard-automation-editor-copy'
import {
  DASHBOARD_EDITOR_EDGE_TYPES,
  DASHBOARD_EDITOR_NODE_TYPES,
} from '@/constants/dashboard-automation-editor-nodes'
import {
  SITE_AUTOMATIONS_RUN_COLUMNS,
  SITE_AUTOMATIONS_RUN_FACT_IDS,
} from '@/constants/site-automations'
import { DashboardAutomationRunSteps } from '@/components/dashboard/dashboard-automation-run-steps'
import { DASHBOARD_AUTOMATION_STARTER_IDS } from '@/constants/dashboard-automation-starter-ids'
import { DASHBOARD_AUTOMATION_STATUSES } from '@repo/api/constants/dashboard-automations'
import { DASHBOARD_AUTOMATION_LOOKS } from '@/constants/dashboard-automation-looks'
import { siteAutomationsFlow, siteAutomationsRun } from '@/lib/site-automations'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DASHBOARD_EDITOR_TABS } from '@/constants/dashboard-automation-tabs'
import { DASHBOARD_RUN_LOOKS } from '@/constants/dashboard-automation-text'
import { SAVE_INDICATOR_STATES } from '@repo/ui/constants/save-indicator'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { editorRunFacts } from '@/lib/dashboard-automation-editor-runs'
import { DocsSceneStudio } from '@/components/docs/docs-scene-studio'
import { PageTabs, TabsContent } from '@repo/ui/components/page-tabs'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { DOCS_SCENE_RUN_ROWS } from '@/constants/docs-scene-samples'
import { DASHBOARD_SURFACE_ORIGIN } from '@/constants/web-surfaces'
import { SaveIndicator } from '@repo/ui/components/save-indicator'
import { CloudArrowUp, Flask, Pause } from '@phosphor-icons/react'
import type { DocsSceneAutomationProps } from '@/types/types/docs'
import { PropertyList } from '@repo/ui/components/property-list'
import { SearchField } from '@repo/ui/components/search-field'
import { SHELL_TOOLBAR_CLASS } from '@repo/ui/constants/shell'
import { FlowCanvas } from '@repo/ui/components/flow-canvas'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { DataTable } from '@repo/ui/components/data-table'
import { Button } from '@repo/ui/components/button'
import { Badge } from '@repo/ui/components/badge'
import { useMemo } from 'react'

export function DocsSceneAutomation({ scene, mark, step }: DocsSceneAutomationProps) {
  const editorTabItems = useMemo(() => DASHBOARD_EDITOR_TAB_ITEMS(), [])
  const siteAutomationsRunColumns = useMemo(() => SITE_AUTOMATIONS_RUN_COLUMNS(), [])
  const editorRunEmpty = useMemo(() => DASHBOARD_EDITOR_RUN_EMPTY(), [])
  const docsSceneRunRows = useMemo(() => DOCS_SCENE_RUN_ROWS(), [])
  const flow = useMemo(() => siteAutomationsFlow(DASHBOARD_AUTOMATION_STARTER_IDS.WELCOME), [])
  const run = useMemo(() => siteAutomationsRun(), [])
  const opened = scene === DOCS_SCENES.AUTOMATION_RUN
  const runs = opened || scene === DOCS_SCENES.AUTOMATION_RUNS
  const active = runs || scene === DOCS_SCENES.AUTOMATION_ACTIVE
  const look =
    DASHBOARD_AUTOMATION_LOOKS()[
      active ? DASHBOARD_AUTOMATION_STATUSES.ACTIVE : DASHBOARD_AUTOMATION_STATUSES.DRAFT
    ]

  return (
    <DocsSceneStudio
      scene={scene}
      label={DASHBOARD_EDITOR_EYEBROW()}
      back={{
        href: `${DASHBOARD_SURFACE_ORIGIN}${dashboardPath(DASHBOARD_SCREENS.AUTOMATIONS)}`,
        label: DASHBOARD_EDITOR_BACK(),
        hint: DASHBOARD_EDITOR_BACK_HINT(),
      }}
      name={flow.name}
      meta={<Badge variant={look.badge}>{look.label}</Badge>}
      actions={
        <>
          <SaveIndicator state={SAVE_INDICATOR_STATES.SAVED} hint={DASHBOARD_EDITOR_SAVE_HINT()} />
          <DocsWalkthroughMark id={DOCS_SCENE_MARKS.TEST_AUTOMATION} mark={mark} step={step}>
            <Button type="button" size="sm" variant="outline">
              <Flask />
              {DASHBOARD_EDITOR_TEST()}
            </Button>
          </DocsWalkthroughMark>
          {active ? (
            <DocsWalkthroughMark id={DOCS_SCENE_MARKS.AUTOMATION_TOGGLE} mark={mark} step={step}>
              <Button type="button" size="sm" variant="outline">
                <Pause />
                {DASHBOARD_EDITOR_PAUSE()}
              </Button>
            </DocsWalkthroughMark>
          ) : null}
          <DocsWalkthroughMark id={DOCS_SCENE_MARKS.PUBLISH_AUTOMATION} mark={mark} step={step}>
            <Button type="button" size="sm">
              <CloudArrowUp />
              {DASHBOARD_EDITOR_PUBLISH()}
            </Button>
          </DocsWalkthroughMark>
        </>
      }
      sheetTitle={run?.email ?? DASHBOARD_EDITOR_RUN_SHEET_TITLE()}
      sheet={
        opened && run ? (
          <div className={DOCS_SCENE_SHEET_BODY_CLASS}>
            <div className={DOCS_SCENE_RUN_HEAD_CLASS}>
              <Badge variant={DASHBOARD_RUN_LOOKS()[run.status].badge}>
                {DASHBOARD_RUN_LOOKS()[run.status].label}
              </Badge>
            </div>
            <PropertyList
              columns={DOCS_SCENE_FACT_COLUMNS}
              items={editorRunFacts(run).filter((fact) =>
                SITE_AUTOMATIONS_RUN_FACT_IDS.includes(fact.id),
              )}
            />
            <DocsWalkthroughMark
              id={DOCS_SCENE_MARKS.RUN_STEPS}
              mark={mark}
              step={step}
              className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
            >
              <SectionHeading title={DASHBOARD_EDITOR_RUN_STEPS_TITLE()} />
              <DashboardAutomationRunSteps steps={run.steps} />
            </DocsWalkthroughMark>
          </div>
        ) : undefined
      }
    >
      <PageTabs
        items={editorTabItems}
        value={runs ? DASHBOARD_EDITOR_TABS.RUNS : DASHBOARD_EDITOR_TABS.FLOW}
        onValueChange={() => undefined}
        aria-label={DASHBOARD_EDITOR_TABS_LABEL()}
        className={DASHBOARD_EDITOR_TABS_CLASS}
        barClassName={DASHBOARD_EDITOR_BAR_CLASS}
        listClassName={DASHBOARD_EDITOR_TABS_LIST_CLASS}
      >
        {runs ? (
          <TabsContent
            value={DASHBOARD_EDITOR_TABS.RUNS}
            className={DASHBOARD_EDITOR_SCROLL_PANEL_CLASS}
          >
            <div className={DOCS_SCENE_RUNS_CLASS}>
              <div className={SHELL_TOOLBAR_CLASS}>
                <SearchField
                  value=""
                  onChange={() => undefined}
                  shortcut={false}
                  aria-label={DASHBOARD_EDITOR_RUN_SEARCH_LABEL()}
                  placeholder={DASHBOARD_EDITOR_RUN_SEARCH()}
                  className={SEARCH_TOOLBAR_CLASS}
                />
              </div>
              <DocsWalkthroughMark
                id={DOCS_SCENE_MARKS.RUNS_LIST}
                mark={mark}
                step={step}
                className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
              >
                <DataTable
                  items={docsSceneRunRows}
                  columns={siteAutomationsRunColumns}
                  itemKey={(row) => row.id}
                  empty={editorRunEmpty}
                />
              </DocsWalkthroughMark>
            </div>
          </TabsContent>
        ) : (
          <TabsContent value={DASHBOARD_EDITOR_TABS.FLOW} className={DASHBOARD_EDITOR_PANEL_CLASS}>
            <div className={DOCS_SCENE_FLOW_CLASS}>
              <div className="absolute inset-0">
                <FlowCanvas
                  nodes={flow.nodes}
                  edges={flow.edges}
                  nodeTypes={DASHBOARD_EDITOR_NODE_TYPES}
                  edgeTypes={DASHBOARD_EDITOR_EDGE_TYPES}
                  label={flow.name}
                  pageScroll
                />
              </div>
            </div>
          </TabsContent>
        )}
      </PageTabs>
    </DocsSceneStudio>
  )
}
