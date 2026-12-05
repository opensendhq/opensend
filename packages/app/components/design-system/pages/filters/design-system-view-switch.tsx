import { DesignSystemExample } from '@/components/design-system/design-system-example'
import {
  DASHBOARD_VIEW_ITEMS,
  DASHBOARD_VIEWS,
} from '@/constants/dashboard-lists'
import type { DashboardView } from '@/types/types/dashboard-lists'
import { SegmentedToggle } from '@repo/ui/components/segmented-toggle'
import { useState } from 'react'

export function DesignSystemViewSwitch() {
  const [view, setView] = useState<DashboardView>(DASHBOARD_VIEWS.GRID)

  return (
    <DesignSystemExample
      title="View switch"
      uses={['segmented-toggle']}
      note="<SegmentedToggle items value onValueChange iconOnly> · one choice, no panels"
    >
      <SegmentedToggle
        items={DASHBOARD_VIEW_ITEMS}
        iconOnly
        value={view}
        onValueChange={setView}
        aria-label="View"
      />
      <SegmentedToggle
        items={DASHBOARD_VIEW_ITEMS}
        value={view}
        onValueChange={setView}
        aria-label="View"
      />
      <p className="text-muted-foreground text-support leading-5">
        Looks like segmented tabs, but it is a choice between two views of the same list. Use tabs
        only when each one opens its own panel.
      </p>
    </DesignSystemExample>
  )
}
