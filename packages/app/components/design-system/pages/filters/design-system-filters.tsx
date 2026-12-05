import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DesignSystemFiltersMenus } from '@/components/design-system/pages/filters/design-system-filters-menus'
import { DesignSystemFiltersTime } from '@/components/design-system/pages/filters/design-system-filters-time'

export function DesignSystemFilters() {
  return (
    <>
      
      
      <DesignSystemExample
        title="Filter menus" uses={['filter-menu', 'filter-select', 'filter-trigger-label']}
        note="<FilterMenu label> <FilterSelect items value defaultValue> <FilterTriggerLabel iconOnly>"
        bodyClassName="block"
      >
        <DesignSystemFiltersMenus />
      </DesignSystemExample>
      
      <DesignSystemExample
        title="Time range"
        uses={[
          'analytics/time-range-filter',
          'analytics/time-range-options',
          'analytics/time-range-days',
        ]}
        note="<TimeRangeFilter value defaultRange limit>"
        bodyClassName="block"
      >
        <DesignSystemFiltersTime />
      </DesignSystemExample>
      
    </>
  )
}
