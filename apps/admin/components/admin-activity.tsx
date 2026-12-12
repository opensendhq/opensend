import { AdminEntityFailed } from '@/components/admin-entity-failed'
import { AdminEntityMissing } from '@/components/admin-entity-missing'
import { AdminEntityPage } from '@/components/admin-entity-page'
import { AdminFacts } from '@/components/admin-facts'
import { ADMIN_ACTIVITY_AROUND_COLUMNS } from '@/constants/admin-columns'
import {
  ADMIN_JSON_INDENT,
  ADMIN_QUERY_KEYS,
  ADMIN_QUERY_SCOPE,
  ADMIN_STACK_CLASS,
} from '@/constants/admin-data'
import { ADMIN_ACTIVITY_KIND_LABELS, ADMIN_ACTIVITY_OUTCOME_LOOKS } from '@/constants/admin-labels'
import { adminActivityRead } from '@/lib/admin-api'
import { AdminMissing, adminDataOf } from '@/lib/admin-data'
import {
  adminActivityDeviceFacts,
  adminActivityFacts,
  adminActivityPageFacts,
  adminActivityWhatFacts,
} from '@/lib/admin-facts'
import { adminLabel, adminLook } from '@/lib/admin-format'
import { adminReachText } from '@/lib/admin-out-of-reach'
import { adminActivityItem } from '@/lib/admin-rows'
import { ClockCounterClockwise } from '@phosphor-icons/react'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { CopyButton } from '@repo/ui/components/copy-button'
import { DataTable } from '@repo/ui/components/data-table'
import { PageLink } from '@repo/ui/components/page-link'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { Skeleton } from '@repo/ui/components/skeleton'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'

export function AdminActivity() {
  const { id = '' } = useParams()
  const event = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.ACTIVITY, id],
    queryFn: () => adminDataOf(adminActivityRead(id)),
  })

  if (event.error instanceof AdminMissing) {
    return (
      <AdminEntityMissing
        eyebrow={m['admin.activity.eyebrow']()}
        title={m['admin.activity.missingTitle']()}
        description={m['admin.activity.missingDescription']()}
        backLabel={m['admin.activity.back']()}
        backHref={ADMIN_APP_PATHS.USERS}
      />
    )
  }
  if (event.isError && !event.data) {
    return (
      <AdminEntityFailed
        eyebrow={m['admin.activity.eyebrow']()}
        message={adminReachText(event.error)}
        backLabel={m['admin.activity.back']()}
        backHref={ADMIN_APP_PATHS.USERS}
        onRetry={() => void event.refetch()}
      />
    )
  }

  const data = event.data
  const outcome = data?.outcome ? adminLook(ADMIN_ACTIVITY_OUTCOME_LOOKS, data.outcome) : null
  const details = data && data.details !== null ? JSON.stringify(data.details, null, ADMIN_JSON_INDENT) : ''
  const facts = adminActivityFacts(data)?.map((item) => {
    if (item.id === 'person' && data?.userEmail) {
      return {
        ...item,
        value: (
          <PageLink
            to={fillPath(ADMIN_APP_PATHS.USER, { id: data.userId })}
            className="underline-offset-4 hover:underline"
          >
            {item.value}
          </PageLink>
        ),
      }
    }
    if (item.id === 'workspace' && data?.workspaceId && data.workspaceName) {
      return {
        ...item,
        value: (
          <PageLink
            to={fillPath(ADMIN_APP_PATHS.WORKSPACE, { id: data.workspaceId })}
            className="underline-offset-4 hover:underline"
          >
            {item.value}
          </PageLink>
        ),
      }
    }
    return item
  })

  return (
    <AdminEntityPage
      eyebrow={m['admin.activity.eyebrow']()}
      description={m['admin.activity.description']()}
      title={data ? data.name || m['admin.list.unknown']() : undefined}
      loadingTitle={m['admin.activity.loading']()}
      badges={
        data ? (
          <>
            <Badge variant="neutral">{adminLabel(ADMIN_ACTIVITY_KIND_LABELS, data.kind)}</Badge>
            {outcome ? <Badge variant={outcome.badge}>{outcome.label()}</Badge> : null}
          </>
        ) : null
      }
      facts={facts ?? null}
    >
      {data ? (
        <div className={ADMIN_STACK_CLASS}>
          <div>
            <SectionHeading
              title={m['admin.activity.whatTitle']()}
              description={m['admin.activity.whatDescription']()}
            />
            <AdminFacts items={adminActivityWhatFacts(data)} />
          </div>
          {details ? (
            <div>
              <SectionHeading
                title={m['admin.activity.detailsTitle']()}
                description={m['admin.activity.detailsDescription']()}
              />
              <CodeFigure
                code={details}
                language={CODE_LANGUAGES.JSON}
                caption={m['admin.activity.detailsCaption']()}
                actions={<CopyButton value={details} label={m['admin.activity.detailsCopy']()} />}
              />
            </div>
          ) : null}
          {data.path || data.viewId ? (
            <div>
              <SectionHeading
                title={m['admin.activity.pageTitle']()}
                description={m['admin.activity.pageDescription']()}
              />
              <AdminFacts items={adminActivityPageFacts(data)} />
              {data.visitId ? (
                <PageLink
                  to={fillPath(ADMIN_APP_PATHS.VISIT, { id: data.visitId })}
                  className="mt-2 inline-block text-sm underline-offset-4 hover:underline"
                >
                  {m['admin.activity.openVisit']()}
                </PageLink>
              ) : null}
            </div>
          ) : null}
          <div>
            <SectionHeading
              title={m['admin.activity.deviceTitle']()}
              description={m['admin.activity.deviceDescription']()}
            />
            <AdminFacts items={adminActivityDeviceFacts(data)} />
          </div>
          <div>
            <SectionHeading
              title={m['admin.activity.aroundTitle']()}
              description={m['admin.activity.aroundDescription']()}
            />
            <DataTable
              items={data.around.map(adminActivityItem)}
              columns={ADMIN_ACTIVITY_AROUND_COLUMNS()}
              itemKey={(row) => row.id}
              rowHref={(row) => fillPath(ADMIN_APP_PATHS.ACTIVITY, { id: row.id })}
              rowLabel={(row) => row.what}
              empty={{
                icon: ClockCounterClockwise,
                title: m['admin.activity.aroundEmptyTitle'](),
                description: m['admin.activity.aroundEmptyDescription'](),
              }}
            />
          </div>
        </div>
      ) : (
        <Skeleton className="rounded-surface h-64 w-full" />
      )}
    </AdminEntityPage>
  )
}
