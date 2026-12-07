import { DashboardKeyAction } from '@/components/dashboard/dashboard-key-action'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DASHBOARD_DOMAIN_COLUMNS, DASHBOARD_DOMAINS, DASHBOARD_SCREENS } from '@/constants/dashboard'
import {
  DASHBOARD_DOMAINS_DESCRIPTION,
  DASHBOARD_DOMAINS_SEARCH_LABEL,
  DASHBOARD_DOMAINS_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-domain-copy'
import { dashboardEmpty } from '@/constants/dashboard-lists'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { DOCS_SCENE_DOMAIN, DOCS_SCENE_MARKS, DOCS_SCENE_PAGE_CLASS } from '@/constants/docs-scenes'
import type { DocsSceneDomainsPageProps } from '@/types/types/docs'
import { DataTable } from '@repo/ui/components/data-table'
import { SearchField } from '@repo/ui/components/search-field'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'

export function DocsSceneDomainsPage({ mark, step }: DocsSceneDomainsPageProps) {
  const rows = DASHBOARD_DOMAINS.filter((row) => row.name !== DOCS_SCENE_DOMAIN)

  return (
    <ShellPage
      title={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.DOMAINS]}
      description={DASHBOARD_DOMAINS_DESCRIPTION}
      className={DOCS_SCENE_PAGE_CLASS}
      actions={
        <DocsWalkthroughMark id={DOCS_SCENE_MARKS.ADD_DOMAIN} mark={mark} step={step}>
          <DashboardKeyAction screen={DASHBOARD_SCREENS.DOMAINS} bind={false} />
        </DocsWalkthroughMark>
      }
      toolbar={
        <SearchField
          value=""
          onChange={() => undefined}
          aria-label={DASHBOARD_DOMAINS_SEARCH_LABEL}
          placeholder={DASHBOARD_DOMAINS_SEARCH_PLACEHOLDER}
          className={SEARCH_TOOLBAR_CLASS}
        />
      }
    >
      <DataTable
        items={rows}
        columns={DASHBOARD_DOMAIN_COLUMNS}
        itemKey={(row) => row.id}
        empty={dashboardEmpty(DASHBOARD_SCREENS.DOMAINS, false, () => undefined)}
      />
    </ShellPage>
  )
}
