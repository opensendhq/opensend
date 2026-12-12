import { DashboardDesignInspectorRow } from '@/components/dashboard/dashboard-design-inspector-row'
import { DashboardDesignInspectorSection } from '@/components/dashboard/dashboard-design-inspector-section'
import {
  DASHBOARD_DESIGN_DEVICE_VISIBILITIES,
  DASHBOARD_DESIGN_LABEL_SHOW_ON,
  DASHBOARD_DESIGN_LABEL_STACK,
  DASHBOARD_DESIGN_SECTION_PHONE,
  DASHBOARD_DESIGN_VISIBILITIES,
  DASHBOARD_DESIGN_VISIBILITY_DEVICES,
  DASHBOARD_DESIGN_VISIBILITY_ITEMS,
} from '@/constants/dashboard-design-devices'
import { DASHBOARD_DESIGN_INSPECTOR_LABEL_CLASS } from '@/constants/dashboard-design-panels-inspector'
import type { DashboardDesignPhoneControlsProps } from '@/types/interfaces/dashboard-design-panels'
import { DASHBOARD_DESIGN_KINDS } from '@repo/api/constants/dashboard-design'
import { SegmentedToggle } from '@repo/ui/components/segmented-toggle'
import { Switch } from '@repo/ui/components/switch'
import { SEGMENTED_TABS_SIZES } from '@repo/ui/constants/ui'
import { useId, useMemo } from 'react'

export function DashboardDesignPhoneControls({
  block,
  onOnly,
  onStack,
}: DashboardDesignPhoneControlsProps) {
  const designVisibilityItems = useMemo(() => DASHBOARD_DESIGN_VISIBILITY_ITEMS(), [])
  const id = useId()

  return (
    <DashboardDesignInspectorSection
      title={DASHBOARD_DESIGN_SECTION_PHONE()}
      defaultOpen={block.only !== undefined || block.stack === true}
    >
      <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_LABEL_SHOW_ON()}>
        <SegmentedToggle
          iconOnly
          items={designVisibilityItems}
          size={SEGMENTED_TABS_SIZES.PANEL}
          value={
            block.only
              ? DASHBOARD_DESIGN_DEVICE_VISIBILITIES[block.only]
              : DASHBOARD_DESIGN_VISIBILITIES.ALL
          }
          onValueChange={(next) => onOnly(DASHBOARD_DESIGN_VISIBILITY_DEVICES[next])}
          aria-label={DASHBOARD_DESIGN_LABEL_SHOW_ON()}
        />
      </DashboardDesignInspectorRow>
      {block.kind === DASHBOARD_DESIGN_KINDS.ROW ? (
        <label htmlFor={id} className="flex min-h-8 items-center justify-between gap-3">
          <span className={DASHBOARD_DESIGN_INSPECTOR_LABEL_CLASS}>
            {DASHBOARD_DESIGN_LABEL_STACK()}
          </span>
          <Switch id={id} checked={block.stack === true} onCheckedChange={onStack} />
        </label>
      ) : null}
    </DashboardDesignInspectorSection>
  )
}
