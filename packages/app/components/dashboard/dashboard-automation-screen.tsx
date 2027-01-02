import { getLocale } from '@repo/messages/paraglide/runtime'
import {
  DASHBOARD_EDITOR_BACK,
  DASHBOARD_EDITOR_BACK_HINT,
  DASHBOARD_EDITOR_BAR_CLASS,
  DASHBOARD_EDITOR_TABS_LIST_CLASS,
  DASHBOARD_EDITOR_CHANGED,
  DASHBOARD_EDITOR_EYEBROW,
  DASHBOARD_EDITOR_FIGURES_LABEL,
  DASHBOARD_EDITOR_MISSING,
  DASHBOARD_EDITOR_NOTICE_CLASS,
  DASHBOARD_EDITOR_PANEL_CLASS,
  DASHBOARD_EDITOR_RENAME,
  DASHBOARD_EDITOR_SCROLL_AREA_CLASS,
  DASHBOARD_EDITOR_SCROLL_BODY_CLASS,
  DASHBOARD_EDITOR_SCROLL_PANEL_CLASS,
  DASHBOARD_EDITOR_SKELETON_CLASS,
  DASHBOARD_EDITOR_STAT_ACTIVE,
  DASHBOARD_EDITOR_STAT_COMPLETED,
  DASHBOARD_EDITOR_STAT_ENTERED,
  DASHBOARD_EDITOR_STAT_SENT,
  DASHBOARD_EDITOR_TABS_CLASS,
  DASHBOARD_EDITOR_TAB_ITEMS,
} from '@/constants/dashboard-automation-editor'
import {
  DASHBOARD_EDITOR_PAUSED_FALLBACK,
  DASHBOARD_EDITOR_RENAME_FAILED_TITLE,
  DASHBOARD_EDITOR_STAT_ACTIVE_DETAIL,
  DASHBOARD_EDITOR_STAT_ENTERED_DETAIL,
  DASHBOARD_EDITOR_STAT_NEVER_RAN,
  DASHBOARD_EDITOR_TABS_LABEL,
  editorCompletedDetail,
  editorMarketingOff,
  editorSentDetail,
  editorBackfillProgress,
} from '@/constants/dashboard-automation-editor-copy'
import {
  DASHBOARD_AUTOMATION_PAUSE_REASONS,
  DASHBOARD_AUTOMATION_STATUSES,
  DASHBOARD_BACKFILL_STATUSES,
} from '@repo/api/constants/dashboard-automations'
import type { DashboardAutomationScreenProps } from '@/types/interfaces/dashboard-automation-editor'
import { DashboardAutomationSettings } from '@/components/dashboard/dashboard-automation-settings'
import { DashboardAutomationActions } from '@/components/dashboard/dashboard-automation-actions'
import { DashboardAutomationRuns } from '@/components/dashboard/dashboard-automation-runs'
import { DashboardAutomationFlow } from '@/components/dashboard/dashboard-automation-flow'
import { DASHBOARD_LIVE_MS, DASHBOARD_LOADING_TITLE } from '@/constants/dashboard-live'
import { DashboardLimitNotice } from '@/components/dashboard/dashboard-limit-notice'
import { useDashboardBroadcastRefuser } from '@/hooks/use-dashboard-broadcast-refuser'
import { useDashboardAutomationStore } from '@/hooks/use-dashboard-automation-store'
import { useDashboardAutomationDraft } from '@/hooks/use-dashboard-automation-draft'
import { dashboardAutomationLook } from '@/constants/dashboard-automation-looks'
import { useDashboardAutomationTab } from '@/hooks/use-dashboard-automation-tab'
import { DASHBOARD_EDITOR_TABS } from '@/constants/dashboard-automation-tabs'
import { DashboardMissing } from '@/components/dashboard/dashboard-missing'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { StudioFigures } from '@repo/ui/components/shell/studio-figures'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { PageTabs, TabsContent } from '@repo/ui/components/page-tabs'
import { StudioTitle } from '@repo/ui/components/shell/studio-title'
import { DASHBOARD_NAME_MAX } from '@repo/api/constants/dashboard'
import { automationWaits } from '@/lib/dashboard-automation-rows'
import { marketingStepOf } from '@repo/api/marketing-steps'
import { designSystemPercent } from '@/lib/design-system-metrics'
import { dashboardGoKeys } from '@/constants/dashboard-commands'
import { useMutation, useQuery } from '@tanstack/react-query'
import { ScrollFade } from '@repo/ui/components/scroll-fade'
import { UsersThree, Warning } from '@phosphor-icons/react'
import { Studio } from '@repo/ui/components/shell/studio'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { Skeleton } from '@repo/ui/components/skeleton'
import { dashboardAgo } from '@/lib/dashboard-format'
import { Notice } from '@repo/ui/components/notice'
import { Badge } from '@repo/ui/components/badge'
import { useMemo } from 'react'

export function DashboardAutomationScreen({ id }: DashboardAutomationScreenProps) {
  const editorTabItems = useMemo(() => DASHBOARD_EDITOR_TAB_ITEMS(), [])
  const api = useDashboard()
  const { tab, setTab } = useDashboardAutomationTab()
  const store = useDashboardAutomationStore(id)
  const refuser = useDashboardBroadcastRefuser()
  const automation = useQuery(
    api.automations.get.queryOptions(
      { id },
      {
        refetchInterval: (query) => {
          const held = query.state.data
          return held &&
            (held.status === DASHBOARD_AUTOMATION_STATUSES.ACTIVE || held.stats.active > 0)
            ? DASHBOARD_LIVE_MS.STEADY
            : false
        },
      },
    ),
  )
  const rename = useMutation(
    api.automations.update.mutationOptions({
      onSuccess: store,
      onError: dashboardFailed(DASHBOARD_EDITOR_RENAME_FAILED_TITLE()),
    }),
  )
  const data = automation.data
  const editor = useDashboardAutomationDraft(id, data)

  if (automation.isError && !data) {
    return (
      <DashboardMissing
        eyebrow={DASHBOARD_EDITOR_EYEBROW()}
        description={DASHBOARD_EDITOR_MISSING()}
        backHref={dashboardPath(DASHBOARD_SCREENS.AUTOMATIONS)}
        onRetry={() => void automation.refetch()}
      />
    )
  }

  const waiting = data !== undefined && automationWaits(data)
  const look = data ? dashboardAutomationLook(data.status, waiting) : null
  const stats = data?.stats
  const entered = stats?.entered ?? 0
  const completed = stats?.completed ?? 0
  const held = data?.pausedReason && data.pausedReason !== DASHBOARD_AUTOMATION_PAUSE_REASONS.MANUAL

  return (
    <Studio
      label={DASHBOARD_EDITOR_EYEBROW()}
      back={{
        href: dashboardPath(DASHBOARD_SCREENS.AUTOMATIONS),
        label: DASHBOARD_EDITOR_BACK(),
        hint: DASHBOARD_EDITOR_BACK_HINT(),
        keys: dashboardGoKeys(DASHBOARD_SCREENS.AUTOMATIONS),
      }}
      title={
        <StudioTitle
          value={
            (rename.isPending ? rename.variables.name : data?.name) ?? DASHBOARD_LOADING_TITLE()
          }
          label={DASHBOARD_EDITOR_RENAME()}
          maxLength={DASHBOARD_NAME_MAX}
          onRename={data ? (name) => rename.mutate({ id, name }) : undefined}
        />
      }
      meta={
        <>
          {look ? <Badge variant={look.badge}>{look.label}</Badge> : null}
          {data?.changed ? <Badge variant="warning">{DASHBOARD_EDITOR_CHANGED()}</Badge> : null}
        </>
      }
      actions={data ? <DashboardAutomationActions automation={data} editor={editor} /> : null}
    >
      <PageTabs
        items={editorTabItems}
        value={tab}
        onValueChange={setTab}
        aria-label={DASHBOARD_EDITOR_TABS_LABEL()}
        className={DASHBOARD_EDITOR_TABS_CLASS}
        barClassName={DASHBOARD_EDITOR_BAR_CLASS}
        listClassName={DASHBOARD_EDITOR_TABS_LIST_CLASS}
        trailing={
          <StudioFigures
            aria-label={DASHBOARD_EDITOR_FIGURES_LABEL()}
            figures={[
              {
                id: 'entered',
                label: DASHBOARD_EDITOR_STAT_ENTERED(),
                value: entered.toLocaleString(getLocale()),
                detail: DASHBOARD_EDITOR_STAT_ENTERED_DETAIL(),
              },
              {
                id: 'active',
                label: DASHBOARD_EDITOR_STAT_ACTIVE(),
                value: (stats?.active ?? 0).toLocaleString(getLocale()),
                detail: DASHBOARD_EDITOR_STAT_ACTIVE_DETAIL(),
              },
              {
                id: 'completed',
                label: DASHBOARD_EDITOR_STAT_COMPLETED(),
                value: completed.toLocaleString(getLocale()),
                detail: editorCompletedDetail(
                  designSystemPercent(entered ? completed / entered : 0),
                ),
              },
              {
                id: 'sent',
                label: DASHBOARD_EDITOR_STAT_SENT(),
                value: (stats?.sent ?? 0).toLocaleString(getLocale()),
                detail: stats?.lastRunAt
                  ? editorSentDetail(dashboardAgo(stats.lastRunAt).toLowerCase())
                  : DASHBOARD_EDITOR_STAT_NEVER_RAN(),
              },
            ]}
          />
        }
      >
        {held ? (
          <div className={DASHBOARD_EDITOR_NOTICE_CLASS}>
            {waiting ? (
              <DashboardLimitNotice>{data.pausedDetail}</DashboardLimitNotice>
            ) : (
              <Notice tone="warn" icon={Warning}>
                {data.pausedDetail || DASHBOARD_EDITOR_PAUSED_FALLBACK()}
              </Notice>
            )}
          </div>
        ) : null}
        {refuser !== null && data && marketingStepOf(data) !== null ? (
          <div className={DASHBOARD_EDITOR_NOTICE_CLASS}>
            <Notice tone="warn" icon={Warning}>
              {editorMarketingOff(refuser)}
            </Notice>
          </div>
        ) : null}
        {data?.backfill?.status === DASHBOARD_BACKFILL_STATUSES.RUNNING ? (
          <div className={DASHBOARD_EDITOR_NOTICE_CLASS}>
            <Notice icon={UsersThree}>
              {editorBackfillProgress(
                data.backfill.checked,
                data.backfill.total,
                data.backfill.entered,
              )}
            </Notice>
          </div>
        ) : null}
        <TabsContent value={DASHBOARD_EDITOR_TABS.FLOW} className={DASHBOARD_EDITOR_PANEL_CLASS}>
          {data ? (
            <DashboardAutomationFlow automation={data} editor={editor} />
          ) : (
            <Skeleton className={DASHBOARD_EDITOR_SKELETON_CLASS} />
          )}
        </TabsContent>
        <TabsContent
          value={DASHBOARD_EDITOR_TABS.RUNS}
          className={DASHBOARD_EDITOR_SCROLL_PANEL_CLASS}
        >
          <ScrollFade className={DASHBOARD_EDITOR_SCROLL_AREA_CLASS}>
            <div className={DASHBOARD_EDITOR_SCROLL_BODY_CLASS}>
              <DashboardAutomationRuns automationId={id} steps={editor.draft?.steps ?? []} />
            </div>
          </ScrollFade>
        </TabsContent>
        <TabsContent
          value={DASHBOARD_EDITOR_TABS.SETTINGS}
          className={DASHBOARD_EDITOR_SCROLL_PANEL_CLASS}
        >
          <ScrollFade className={DASHBOARD_EDITOR_SCROLL_AREA_CLASS}>
            <div className={DASHBOARD_EDITOR_SCROLL_BODY_CLASS}>
              {data ? <DashboardAutomationSettings automation={data} /> : null}
            </div>
          </ScrollFade>
        </TabsContent>
      </PageTabs>
    </Studio>
  )
}
