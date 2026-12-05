import { SiteWindow } from '@/components/site/site-window'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { dashboardEmpty } from '@/constants/dashboard-lists'
import {
  DASHBOARD_PEOPLE_BLANK,
  DASHBOARD_PEOPLE_TABS,
  DASHBOARD_PROPERTIES_BLANK,
  DASHBOARD_TOPICS_BLANK,
} from '@/constants/dashboard-people'
import {
  SITE_AUDIENCES_AUDIENCE_COLUMNS,
  SITE_AUDIENCES_AUDIENCE_ROWS,
  SITE_AUDIENCES_CONTACT_COLUMNS,
  SITE_AUDIENCES_CONTACT_ROWS,
  SITE_AUDIENCES_PROPERTY_COLUMNS,
  SITE_AUDIENCES_PROPERTY_ROWS,
  SITE_AUDIENCES_TABLE_CLASS,
  SITE_AUDIENCES_TABS,
  SITE_AUDIENCES_TOPIC_COLUMNS,
  SITE_AUDIENCES_TOPIC_ROWS,
} from '@/constants/site-audiences'
import type { SiteAudiencesListProps } from '@/types/interfaces/site-audiences'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'

export function SiteAudiencesList({ tab }: SiteAudiencesListProps) {
  const step = SITE_AUDIENCES_TABS.find((candidate) => candidate.id === tab)
  const Mark = step?.icon
  const name = step?.title() ?? ''

  return (
    <SiteWindow
      label={m['site.audiences.tableWindow']({ list: name })}
      title={
        <>
          {Mark ? (
            <span aria-hidden className="text-muted-foreground flex shrink-0">
              <Mark className="size-4" />
            </span>
          ) : null}
          <span className="min-w-0 flex-1 truncate">{name}</span>
        </>
      }
    >
      {tab === DASHBOARD_PEOPLE_TABS.AUDIENCES ? (
        <DataTable
          items={SITE_AUDIENCES_AUDIENCE_ROWS}
          columns={SITE_AUDIENCES_AUDIENCE_COLUMNS}
          itemKey={(row) => row.id}
          empty={dashboardEmpty(DASHBOARD_SCREENS.AUDIENCES, false)}
          className={SITE_AUDIENCES_TABLE_CLASS}
        />
      ) : null}
      {tab === DASHBOARD_PEOPLE_TABS.CONTACTS ? (
        <DataTable
          items={SITE_AUDIENCES_CONTACT_ROWS()}
          columns={SITE_AUDIENCES_CONTACT_COLUMNS}
          itemKey={(row) => row.id}
          empty={DASHBOARD_PEOPLE_BLANK}
          className={SITE_AUDIENCES_TABLE_CLASS}
        />
      ) : null}
      {tab === DASHBOARD_PEOPLE_TABS.TOPICS ? (
        <DataTable
          items={SITE_AUDIENCES_TOPIC_ROWS()}
          columns={SITE_AUDIENCES_TOPIC_COLUMNS}
          itemKey={(row) => row.id}
          empty={DASHBOARD_TOPICS_BLANK}
          className={SITE_AUDIENCES_TABLE_CLASS}
        />
      ) : null}
      {tab === DASHBOARD_PEOPLE_TABS.PROPERTIES ? (
        <DataTable
          items={SITE_AUDIENCES_PROPERTY_ROWS()}
          columns={SITE_AUDIENCES_PROPERTY_COLUMNS}
          itemKey={(row) => row.id}
          empty={DASHBOARD_PROPERTIES_BLANK}
          className={SITE_AUDIENCES_TABLE_CLASS}
        />
      ) : null}
    </SiteWindow>
  )
}
