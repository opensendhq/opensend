import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import { DashboardStarterCards } from '@/components/dashboard/dashboard-starter-cards'
import {
  DASHBOARD_STARTER_CATEGORY_LABEL,
  DASHBOARD_STARTER_DOWN_KEY,
  DASHBOARD_STARTER_ENTER_KEY,
  DASHBOARD_STARTER_SEARCH_CLASS,
  DASHBOARD_STARTER_SEARCH_LABEL,
  DASHBOARD_STARTER_SEARCH_PLACEHOLDER,
  DASHBOARD_STARTER_TOOLBAR_CLASS,
} from '@/constants/dashboard-starters'
import { starterCategoryOptions } from '@/lib/dashboard-starters'
import type { DashboardStarterBrowserProps } from '@/types/interfaces/dashboard-starters'
import { SearchField } from '@repo/ui/components/search-field'
import { useMemo } from 'react'

export function DashboardStarterBrowser({ gallery }: DashboardStarterBrowserProps) {
  const categories = useMemo(() => starterCategoryOptions(), [])

  return (
    <>
      <div className={DASHBOARD_STARTER_TOOLBAR_CLASS}>
        <SearchField
          value={gallery.query}
          onChange={gallery.search}
          onKeyDown={(event) => {
            if (
              event.key !== DASHBOARD_STARTER_ENTER_KEY &&
              event.key !== DASHBOARD_STARTER_DOWN_KEY
            ) {
              return
            }
            event.preventDefault()
            gallery.enterList()
          }}
          aria-label={DASHBOARD_STARTER_SEARCH_LABEL()}
          placeholder={DASHBOARD_STARTER_SEARCH_PLACEHOLDER()}
          className={DASHBOARD_STARTER_SEARCH_CLASS}
        />
        <DashboardFilterSelect
          label={DASHBOARD_STARTER_CATEGORY_LABEL()}
          value={gallery.category}
          onValueChange={gallery.filter}
          options={categories}
        />
      </div>
      <DashboardStarterCards
        entries={gallery.entries}
        picked={gallery.picked}
        style={gallery.style}
        pending={gallery.pending}
        failed={gallery.failed}
        list={gallery.list}
        listRef={gallery.listRef}
        onPick={gallery.choose}
        onSubmit={() => void gallery.create()}
        onRetry={gallery.retry}
      />
    </>
  )
}
