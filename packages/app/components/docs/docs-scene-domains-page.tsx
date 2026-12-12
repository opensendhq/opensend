import { DocsSceneKeyAction } from '@/components/docs/docs-scene-key-action'
import { DocsScenePage } from '@/components/docs/docs-scene-page'
import { DASHBOARD_DOMAIN_COLUMNS, DASHBOARD_DOMAINS, DASHBOARD_SCREENS } from '@/constants/dashboard'
import {
  DASHBOARD_DOMAINS_DESCRIPTION,
  DASHBOARD_DOMAINS_SEARCH_LABEL,
  DASHBOARD_DOMAINS_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-domain-copy'
import { dashboardEmpty } from '@/constants/dashboard-lists'
import { DOCS_SCENE_DOMAIN, DOCS_SCENE_MARKS } from '@/constants/docs-scenes'
import type { DocsSceneDomainsPageProps } from '@/types/types/docs'
import { DataTable } from '@repo/ui/components/data-table'
import { useMemo } from 'react'

export function DocsSceneDomainsPage({ mark, step }: DocsSceneDomainsPageProps) {
  const domainColumns = useMemo(() => DASHBOARD_DOMAIN_COLUMNS(), [])
  const rows = DASHBOARD_DOMAINS().filter((row) => row.name !== DOCS_SCENE_DOMAIN)

  return (
    <DocsScenePage
      screen={DASHBOARD_SCREENS.DOMAINS}
      description={DASHBOARD_DOMAINS_DESCRIPTION()}
      searchLabel={DASHBOARD_DOMAINS_SEARCH_LABEL()}
      searchPlaceholder={DASHBOARD_DOMAINS_SEARCH_PLACEHOLDER()}
      action={
        <DocsSceneKeyAction
          id={DOCS_SCENE_MARKS.ADD_DOMAIN}
          screen={DASHBOARD_SCREENS.DOMAINS}
          mark={mark}
          step={step}
        />
      }
    >
      <DataTable
        items={rows}
        columns={domainColumns}
        itemKey={(row) => row.id}
        empty={dashboardEmpty(DASHBOARD_SCREENS.DOMAINS, false)}
      />
    </DocsScenePage>
  )
}
