import {
  DASHBOARD_METRICS_DESCRIPTION,
  DASHBOARD_STATISTICS_ADDRESS_ENTRY,
  DASHBOARD_STATISTICS_TAG_ENTRY,
  DASHBOARD_STATISTICS_ANY,
  DASHBOARD_STATISTICS_ANY_RECIPIENT,
  DASHBOARD_STATISTICS_ANY_SENDER,
  DASHBOARD_STATISTICS_ANY_TAG,
  DASHBOARD_STATISTICS_CHART_HEIGHT,
  DASHBOARD_STATISTICS_CHART_HINTS,
  DASHBOARD_STATISTICS_CHART_SKELETON_CLASS,
  DASHBOARD_STATISTICS_CHART_TITLE,
  DASHBOARD_STATISTICS_CONTENT_LABEL,
  DASHBOARD_STATISTICS_DATES_LABEL,
  DASHBOARD_STATISTICS_GRAIN_LABEL,
  DASHBOARD_STATISTICS_GRAIN_LABELS,
  DASHBOARD_STATISTICS_KINDS_HINT,
  DASHBOARD_STATISTICS_KINDS_TITLE,
  DASHBOARD_STATISTICS_NO_MATCH,
  DASHBOARD_STATISTICS_NONE,
  DASHBOARD_STATISTICS_NONE_LISTED,
  DASHBOARD_STATISTICS_NOT_KEPT,
  DASHBOARD_STATISTICS_NOTE,
  DASHBOARD_STATISTICS_OFF,
  DASHBOARD_STATISTICS_RECIPIENT_LABEL,
  DASHBOARD_STATISTICS_SENDER_LABEL,
  DASHBOARD_STATISTICS_SENDERS_HINT,
  DASHBOARD_STATISTICS_SENDERS_TITLE,
  DASHBOARD_STATISTICS_SUPPRESSED_HINT,
  DASHBOARD_STATISTICS_SUPPRESSED_TITLE,
  DASHBOARD_STATISTICS_TAG_LABEL,
  DASHBOARD_METRICS_TILES_CLASS,
  DASHBOARD_STATISTICS_LIST_SKELETON_CLASS,
  DASHBOARD_STATISTICS_PANELS_CLASS,
} from '@/constants/dashboard-statistics'
import {
  dashboardStatisticsAutomaticGrain,
  dashboardStatisticsGrainOf,
  dashboardStatisticsGrains,
  dashboardStatisticsViewOf,
} from '@/lib/dashboard-statistics'
import {
  DASHBOARD_LIVE_MS,
  DASHBOARD_NOT_LOADED_DESCRIPTION,
  DASHBOARD_NOT_LOADED_TITLE,
} from '@/constants/dashboard-live'
import { CONTROL_TRIGGER_SIZES, EMPTY_SLOT_SIZES, TONE_VALUES } from '@repo/ui/constants/ui'
import { DESIGN_SYSTEM_METRICS_DEFAULT_TIME } from '@/constants/dashboard-list-windows'
import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import { DashboardMetricsTabs } from '@/components/dashboard/dashboard-metrics-tabs'
import { TimeRangeFilter } from '@repo/ui/components/analytics/time-range-filter'
import { useCalendarPreferences } from '@repo/ui/hooks/use-calendar-preferences'
import { EntityStack } from '@repo/ui/components/analytics/entity-stack'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { RankedBars } from '@repo/ui/components/analytics/ranked-bars'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { DASHBOARD_METRICS_TABS } from '@/constants/dashboard-tabs'
import { StatTile } from '@repo/ui/components/analytics/stat-tile'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { TIME_RANGE_LABELS } from '@repo/ui/constants/time-range'
import { useDashboardFilter } from '@/hooks/use-dashboard-filter'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { DASHBOARD_LIST_PARAMS } from '@/constants/list-params'
import { useDashboardTime } from '@/hooks/use-dashboard-time'
import { shownMessage } from '@repo/client/lib/shown-error'
import { dashboardWindowOf } from '@/lib/dashboard-filters'
import { Panel } from '@repo/ui/components/overview/panel'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { TIME_RANGES } from '@repo/api/constants/ranges'
import { Skeleton } from '@repo/ui/components/skeleton'
import { retryAction } from '@repo/ui/lib/empty-slot'
import { Notice } from '@repo/ui/components/notice'
import { Info } from '@phosphor-icons/react'

export function DashboardStatistics() {
  const [time, setTime] = useDashboardTime(DESIGN_SYSTEM_METRICS_DEFAULT_TIME)
  const [chosenGrain, setGrain] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.GRAIN,
    dashboardStatisticsAutomaticGrain(time),
    dashboardStatisticsGrains(time),
  )
  const [sender, setSender] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.SENDER,
    DASHBOARD_STATISTICS_ANY,
  )
  const [recipient, setRecipient] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.RECIPIENT,
    DASHBOARD_STATISTICS_ANY,
  )
  const [tag, setTag] = useDashboardFilter(DASHBOARD_LIST_PARAMS.TAG, DASHBOARD_STATISTICS_ANY)
  const { timezone } = useCalendarPreferences()
  const chosen = (value: string): string | undefined =>
    value === DASHBOARD_STATISTICS_ANY ? undefined : value
  const api = useDashboard()
  const grain = dashboardStatisticsGrainOf(time, chosenGrain)
  const statistics = useQuery(
    api.metrics.inspect.queryOptions(
      {
        ...dashboardWindowOf(time),
        grain,
        sender: chosen(sender),
        recipient: chosen(recipient),
        tag: chosen(tag),
        timezone,
      },
      { placeholderData: keepPreviousData, refetchInterval: DASHBOARD_LIVE_MS.SLOW },
    ),
  )
  const answer = statistics.data
  const view = dashboardStatisticsViewOf(answer)
  const narrowed = Boolean(chosen(sender) || chosen(recipient) || chosen(tag))
  const loading = statistics.isPending

  return (
    <ShellPage
      title={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.METRICS]?.()}
      description={DASHBOARD_METRICS_DESCRIPTION()}
      contentLabel={DASHBOARD_STATISTICS_CONTENT_LABEL()}
      tabs={<DashboardMetricsTabs value={DASHBOARD_METRICS_TABS.STATISTICS} />}
      actions={
        <TimeRangeFilter
          size={CONTROL_TRIGGER_SIZES.SM}
          label={DASHBOARD_STATISTICS_DATES_LABEL()}
          text={TIME_RANGE_LABELS()[time.range]}
          value={time}
          onChange={setTime}
          defaultRange={TIME_RANGES.MONTH}
        />
      }
      toolbar={
        <>
          <DashboardFilterSelect
            label={DASHBOARD_STATISTICS_SENDER_LABEL()}
            value={sender}
            onValueChange={setSender}
            custom={DASHBOARD_STATISTICS_ADDRESS_ENTRY}
            options={[
              {
                value: DASHBOARD_STATISTICS_ANY,
                label: DASHBOARD_STATISTICS_ANY_SENDER(),
                description: '',
              },
              ...(answer?.senders ?? []).map((sender) => ({
                value: sender.address,
                label: sender.address,
                description: '',
              })),
            ]}
          />
          <DashboardFilterSelect
            label={DASHBOARD_STATISTICS_RECIPIENT_LABEL()}
            value={recipient}
            onValueChange={setRecipient}
            custom={DASHBOARD_STATISTICS_ADDRESS_ENTRY}
            options={[
              {
                value: DASHBOARD_STATISTICS_ANY,
                label: DASHBOARD_STATISTICS_ANY_RECIPIENT(),
                description: '',
              },
            ]}
          />
          <DashboardFilterSelect
            label={DASHBOARD_STATISTICS_TAG_LABEL()}
            value={tag}
            onValueChange={setTag}
            custom={DASHBOARD_STATISTICS_TAG_ENTRY}
            options={[
              {
                value: DASHBOARD_STATISTICS_ANY,
                label: DASHBOARD_STATISTICS_ANY_TAG(),
                description: '',
              },
            ]}
          />
          <DashboardFilterSelect
            label={DASHBOARD_STATISTICS_GRAIN_LABEL()}
            value={grain}
            onValueChange={setGrain}
            options={dashboardStatisticsGrains(time).map((choice) => ({
              value: choice,
              label: DASHBOARD_STATISTICS_GRAIN_LABELS[choice]?.(),
              description: '',
            }))}
          />
        </>
      }
    >
      <div className="grid gap-4">
        <Notice icon={Info}>{DASHBOARD_STATISTICS_NOTE()}</Notice>
        {statistics.isError && !answer ? (
          <EmptySlot
            framed
            tone={TONE_VALUES.ERROR}
            title={DASHBOARD_NOT_LOADED_TITLE()}
            description={shownMessage(statistics.error, () => DASHBOARD_NOT_LOADED_DESCRIPTION())}
            action={retryAction(() => void statistics.refetch())}
          />
        ) : answer && !answer.connected ? (
          <EmptySlot framed {...DASHBOARD_STATISTICS_OFF()} />
        ) : (
          <>
            <div className={DASHBOARD_METRICS_TILES_CLASS}>
              {view.tiles.map((tile) => (
                <StatTile
                  key={tile.id}
                  label={tile.label}
                  value={tile.value}
                  detail={tile.detail}
                  loading={loading}
                />
              ))}
            </div>
            {answer && answer.totals.sent === 0 ? (
              <EmptySlot
                framed
                {...(narrowed ? DASHBOARD_STATISTICS_NO_MATCH() : DASHBOARD_STATISTICS_NONE())}
              />
            ) : (
              <div className={DASHBOARD_STATISTICS_PANELS_CLASS}>
                <Panel
                  wide
                  title={DASHBOARD_STATISTICS_CHART_TITLE()}
                  hint={DASHBOARD_STATISTICS_CHART_HINTS[grain]?.()}
                >
                  {loading ? (
                    <Skeleton className={DASHBOARD_STATISTICS_CHART_SKELETON_CLASS} />
                  ) : (
                    <EntityStack
                      overlaid
                      series={view.series}
                      rows={view.rows}
                      height={DASHBOARD_STATISTICS_CHART_HEIGHT}
                    />
                  )}
                </Panel>
                <Panel
                  title={DASHBOARD_STATISTICS_KINDS_TITLE()}
                  hint={DASHBOARD_STATISTICS_KINDS_HINT()}
                >
                  {loading ? (
                    <Skeleton className={DASHBOARD_STATISTICS_LIST_SKELETON_CLASS} />
                  ) : (
                    <RankedBars rows={view.kinds} />
                  )}
                </Panel>
                <Panel
                  title={DASHBOARD_STATISTICS_SENDERS_TITLE()}
                  hint={DASHBOARD_STATISTICS_SENDERS_HINT()}
                >
                  {loading ? (
                    <Skeleton className={DASHBOARD_STATISTICS_LIST_SKELETON_CLASS} />
                  ) : (
                    <RankedBars rows={view.senders} />
                  )}
                </Panel>
                <Panel
                  title={DASHBOARD_STATISTICS_SUPPRESSED_TITLE()}
                  hint={DASHBOARD_STATISTICS_SUPPRESSED_HINT()}
                >
                  {loading ? (
                    <Skeleton className={DASHBOARD_STATISTICS_LIST_SKELETON_CLASS} />
                  ) : narrowed ? (
                    <EmptySlot
                      size={EMPTY_SLOT_SIZES.COMPACT}
                      {...DASHBOARD_STATISTICS_NOT_KEPT()}
                    />
                  ) : view.suppressed.length === 0 ? (
                    <EmptySlot
                      size={EMPTY_SLOT_SIZES.COMPACT}
                      {...DASHBOARD_STATISTICS_NONE_LISTED()}
                    />
                  ) : (
                    <RankedBars rows={view.suppressed} />
                  )}
                </Panel>
              </div>
            )}
          </>
        )}
      </div>
    </ShellPage>
  )
}
