import { DASHBOARD_DESIGN_KIND_DETAILS } from '@/constants/dashboard-design-panels'
import {
  DASHBOARD_DESIGN_INSPECTOR_CRUMB_CLASS,
  DASHBOARD_DESIGN_PAGE_TITLE,
  DASHBOARD_DESIGN_PATH_LABEL,
} from '@/constants/dashboard-design-panels-inspector'
import type { DashboardDesignInspectorBreadcrumbProps } from '@/types/interfaces/dashboard-design-panels'
import { CaretRight } from '@phosphor-icons/react'
import { Fragment } from 'react'

export function DashboardDesignInspectorBreadcrumb({
  trail,
  current,
  onSelect,
}: DashboardDesignInspectorBreadcrumbProps) {
  return (
    <nav
      aria-label={DASHBOARD_DESIGN_PATH_LABEL()}
      className="-mx-1 mt-2 flex flex-wrap items-center gap-y-0.5 text-[11px]"
    >
      <button
        type="button"
        className={DASHBOARD_DESIGN_INSPECTOR_CRUMB_CLASS}
        onClick={() => onSelect(null)}
      >
        {DASHBOARD_DESIGN_PAGE_TITLE()}
      </button>
      {trail.map((ancestor) => (
        <Fragment key={ancestor.id}>
          <CaretRight aria-hidden className="text-muted-foreground/60 size-2.5 shrink-0" />
          <button
            type="button"
            className={DASHBOARD_DESIGN_INSPECTOR_CRUMB_CLASS}
            onClick={() => onSelect(ancestor.id)}
          >
            {DASHBOARD_DESIGN_KIND_DETAILS[ancestor.kind].label()}
          </button>
        </Fragment>
      ))}
      <CaretRight aria-hidden className="text-muted-foreground/60 size-2.5 shrink-0" />
      <span aria-current="location" className="text-foreground px-1 py-0.5 font-medium">
        {DASHBOARD_DESIGN_KIND_DETAILS[current.kind].label()}
      </span>
    </nav>
  )
}
