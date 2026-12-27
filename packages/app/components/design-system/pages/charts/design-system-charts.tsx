import {
  DESIGN_SYSTEM_RANKED_ROWS,
  DESIGN_SYSTEM_SENDS_SERIES,
  DESIGN_SYSTEM_STACK_ROWS,
  DESIGN_SYSTEM_STACK_SERIES,
  DESIGN_SYSTEM_TALLY_ANSWERS,
  DESIGN_SYSTEM_TALLY_YEARS,
} from '@/constants/design-system-data'
import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { StackedColumns } from '@repo/ui/components/analytics/stacked-columns'
import { DESIGN_SYSTEM_CHART_ACCENT } from '@/constants/design-system-context'
import { ActivityArea } from '@repo/ui/components/analytics/activity-area'
import { RankedBars } from '@repo/ui/components/analytics/ranked-bars'
import { ChartAccentContext } from '@repo/ui/lib/chart-accent-context'
import { StatTile } from '@repo/ui/components/analytics/stat-tile'
import { PixelTally } from '@repo/ui/components/pixel-tally'
import { Panel } from '@repo/ui/components/overview/panel'

export function DesignSystemCharts() {
  return (
    <ChartAccentContext value={DESIGN_SYSTEM_CHART_ACCENT}>
      <DesignSystemExample
        title="Stat tiles"
        uses={['analytics/stat-tile']}
        className="bg-background"
        bodyClassName="grid items-stretch gap-4 p-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatTile label="Sent" value="28,410" detail="Up 12% on last month" />
        <StatTile label="Delivered" value="99.2%" detail="28,183 accepted" />
        <StatTile label="Opened" value="46.8%" detail="13,190 unique opens" />
        <StatTile label="Bounced" value="0.8%" loading />
      </DesignSystemExample>
      <DesignSystemExample
        title="Charts"
        uses={[
          'analytics/activity-area',
          'analytics/stacked-columns',
          'analytics/ranked-bars',
          'overview/panel',
        ]}
        className="bg-background"
        bodyClassName="grid items-stretch gap-4 p-4 lg:grid-cols-2"
      >
        <Panel title="Emails sent" hint="Each day of the last two weeks" wide>
          <ActivityArea data={DESIGN_SYSTEM_SENDS_SERIES} label="Sent" />
        </Panel>
        <Panel title="Events" hint="Delivered, opened and bounced, by weekday">
          <StackedColumns series={DESIGN_SYSTEM_STACK_SERIES} rows={DESIGN_SYSTEM_STACK_ROWS} />
        </Panel>
        <Panel title="Top recipient domains" hint="By messages accepted">
          <RankedBars rows={DESIGN_SYSTEM_RANKED_ROWS} />
        </Panel>
      </DesignSystemExample>
      <DesignSystemExample
        title="Squares to count"
        uses={['pixel-tally', 'pixel-tally-squares']}
        note="<PixelTally caption unit groups total lines code> · in a text, with every value written beside it"
        className="bg-background"
        bodyClassName="grid items-start gap-4 p-4 lg:grid-cols-2"
      >
        <PixelTally {...DESIGN_SYSTEM_TALLY_YEARS} />
        <PixelTally {...DESIGN_SYSTEM_TALLY_ANSWERS} />
      </DesignSystemExample>
    </ChartAccentContext>
  )
}
