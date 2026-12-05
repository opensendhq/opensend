import { DashboardDesignLayers } from '@/components/dashboard/dashboard-design-layers'
import { DashboardDesignPalette } from '@/components/dashboard/dashboard-design-palette'
import {
  DASHBOARD_DESIGN_RAIL_BAR_CLASS,
  DASHBOARD_DESIGN_RAIL_LABEL,
  DASHBOARD_DESIGN_RAIL_PANEL_CLASS,
  DASHBOARD_DESIGN_RAIL_ROOT_CLASS,
  DASHBOARD_DESIGN_RAIL_SCROLL_CLASS,
  DASHBOARD_DESIGN_RAIL_TAB,
  DASHBOARD_DESIGN_RAIL_TAB_ITEMS,
  DASHBOARD_DESIGN_RAIL_TABS,
  DASHBOARD_DESIGN_RAIL_TABS_CLASS,
} from '@/constants/dashboard-design-panels'
import { designAncestorIds } from '@/lib/dashboard-design-layers'
import type { DashboardDesignRailProps } from '@/types/interfaces/dashboard-design'
import type { DashboardDesignRailTab } from '@/types/types/dashboard-design-panels'
import { ScrollFade } from '@repo/ui/components/scroll-fade'
import { SegmentedTabs, TabsContent } from '@repo/ui/components/segmented-tabs'
import { SEGMENTED_TABS_SIZES } from '@repo/ui/constants/ui'
import { cn } from '@repo/ui/lib/utils'
import { useState } from 'react'

export function DashboardDesignRail({
  body,
  selectedId,
  onSelect,
  onChange,
  className,
}: DashboardDesignRailProps) {
  const [tab, setTab] = useState<DashboardDesignRailTab>(DASHBOARD_DESIGN_RAIL_TAB)
  const [collapsed, setCollapsed] = useState(() => new Set<string>())

  const revealed = selectedId ? designAncestorIds(body, selectedId) : []
  const shown = revealed.some((id) => collapsed.has(id))
    ? new Set([...collapsed].filter((id) => !revealed.includes(id)))
    : collapsed

  const onToggle = (id: string, open: boolean) =>
    setCollapsed((current) => {
      const next = new Set(current)
      if (open) next.add(id)
      else next.delete(id)
      return next
    })

  return (
    <div className={cn(DASHBOARD_DESIGN_RAIL_ROOT_CLASS, className)}>
      <SegmentedTabs
        items={DASHBOARD_DESIGN_RAIL_TAB_ITEMS}
        size={SEGMENTED_TABS_SIZES.COMPACT}
        value={tab}
        onValueChange={setTab}
        aria-label={DASHBOARD_DESIGN_RAIL_LABEL}
        className={DASHBOARD_DESIGN_RAIL_TABS_CLASS}
        barClassName={DASHBOARD_DESIGN_RAIL_BAR_CLASS}
      >
        <TabsContent
          value={DASHBOARD_DESIGN_RAIL_TABS.BLOCKS}
          className={DASHBOARD_DESIGN_RAIL_PANEL_CLASS}
        >
          <ScrollFade className={DASHBOARD_DESIGN_RAIL_SCROLL_CLASS}>
            <DashboardDesignPalette
              body={body}
              selectedId={selectedId}
              onSelect={onSelect}
              onChange={onChange}
            />
          </ScrollFade>
        </TabsContent>
        <TabsContent
          value={DASHBOARD_DESIGN_RAIL_TABS.LAYERS}
          className={DASHBOARD_DESIGN_RAIL_PANEL_CLASS}
        >
          <ScrollFade className={DASHBOARD_DESIGN_RAIL_SCROLL_CLASS}>
            <DashboardDesignLayers
              body={body}
              selectedId={selectedId}
              collapsed={shown}
              onSelect={onSelect}
              onChange={onChange}
              onToggle={onToggle}
              onAdd={() => setTab(DASHBOARD_DESIGN_RAIL_TABS.BLOCKS)}
            />
          </ScrollFade>
        </TabsContent>
      </SegmentedTabs>
    </div>
  )
}
