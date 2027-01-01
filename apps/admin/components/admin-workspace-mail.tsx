import { AdminSystemMailList } from '@/components/admin-system-mail-list'
import { adminWaitingColumns } from '@/constants/admin-columns'
import {
  ADMIN_NEXT_MAIL_SIZE,
  ADMIN_PAGE_PARAMS,
  ADMIN_QUERY_KEYS,
  ADMIN_QUERY_SCOPE,
  ADMIN_STACK_CLASS,
  ADMIN_SYSTEM_MAILS_TABS,
} from '@/constants/admin-data'
import { adminSystemMailsWaitingRead } from '@/lib/admin-api'
import { adminDataOf } from '@/lib/admin-data'
import { adminCount } from '@/lib/admin-format'
import { adminWaitingItem } from '@/lib/admin-rows'
import type { AdminWorkspaceMailProps } from '@/types/interfaces/admin-data'
import type { AdminQuery } from '@/types/types/admin-data'
import { CalendarDots } from '@phosphor-icons/react'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { ADMIN_QUERY } from '@repo/api/constants/admin-contract'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { DataTable } from '@repo/ui/components/data-table'
import { PageLink } from '@repo/ui/components/page-link'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { useQuery } from '@tanstack/react-query'

export function AdminWorkspaceMail({ workspaceId }: AdminWorkspaceMailProps) {
  const query: AdminQuery = {
    [ADMIN_QUERY.WORKSPACE]: workspaceId,
    [ADMIN_QUERY.LIMIT]: ADMIN_NEXT_MAIL_SIZE,
  }
  const next = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.SYSTEM_MAILS_WAITING, query],
    queryFn: () => adminDataOf(adminSystemMailsWaitingRead(query)),
  })
  const total = next.data?.total ?? 0
  const all = new URLSearchParams({
    [ADMIN_PAGE_PARAMS.TAB]: ADMIN_SYSTEM_MAILS_TABS.SCHEDULED,
    [ADMIN_QUERY.WORKSPACE]: workspaceId,
  })

  return (
    <div className={ADMIN_STACK_CLASS}>
      <div>
        <SectionHeading
          title={m['admin.workspace.mailNextTitle']()}
          description={m['admin.workspace.mailNextDescription']()}
          action={
            total > ADMIN_NEXT_MAIL_SIZE ? (
              <Button asChild variant="outline" size="sm">
                <PageLink to={`${ADMIN_APP_PATHS.SYSTEM_MAILS}?${all}`}>
                  {m['admin.workspace.mailNextAll']({ count: adminCount(total) })}
                </PageLink>
              </Button>
            ) : null
          }
        />
        <DataTable
          items={next.data?.data.map(adminWaitingItem)}
          columns={adminWaitingColumns(true)}
          itemKey={(row) => row.id}
          isLoading={next.isPending}
          isError={next.isError}
          onRetry={() => void next.refetch()}
          rowHref={(row) => fillPath(ADMIN_APP_PATHS.SYSTEM_MAIL_LETTER, { id: row.letterId })}
          rowLabel={(row) => row.letter}
          empty={{
            icon: CalendarDots,
            title: m['admin.systemMails.scheduledEmptyTitle'](),
            description: m['admin.systemMails.scheduledEmptyDescription'](),
          }}
        />
      </div>
      <div>
        <SectionHeading
          title={m['admin.workspace.mailSentTitle']()}
          description={m['admin.workspace.mailSentDescription']()}
        />
        <AdminSystemMailList workspaceId={workspaceId} />
      </div>
    </div>
  )
}
