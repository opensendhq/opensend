import {
  DASHBOARD_DESIGN_INSPECTOR_SECTION_CLASS,
  DASHBOARD_DESIGN_INSPECTOR_TRIGGER_CLASS,
} from '@/constants/dashboard-design-panels-inspector'
import type { DashboardDesignInspectorSectionProps } from '@/types/interfaces/dashboard-design-panels'
import { CaretRight } from '@phosphor-icons/react'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@repo/ui/components/collapsible'

export function DashboardDesignInspectorSection({
  title,
  children,
  defaultOpen = true,
}: DashboardDesignInspectorSectionProps) {
  return (
    <Collapsible defaultOpen={defaultOpen} className={DASHBOARD_DESIGN_INSPECTOR_SECTION_CLASS}>
      <CollapsibleTrigger className={DASHBOARD_DESIGN_INSPECTOR_TRIGGER_CLASS}>
        <CaretRight
          aria-hidden
          className="size-3 shrink-0 transition-hover group-data-[state=open]/section:rotate-90"
        />
        {title}
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="flex flex-col gap-2.5 px-3 pb-3.5">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  )
}
