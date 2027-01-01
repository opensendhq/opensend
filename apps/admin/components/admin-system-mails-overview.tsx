import { AdminFigures } from '@/components/admin-figures'
import { AdminLoadFailed } from '@/components/admin-load-failed'
import { AdminSharePanel } from '@/components/admin-share-panel'
import { ADMIN_SYSTEM_MAIL_CLICK_COLUMNS } from '@/constants/admin-columns'
import {
  ADMIN_CHART_HEIGHT,
  ADMIN_TIGHT_STACK_CLASS,
  ADMIN_TILES_CLASS,
} from '@/constants/admin-data'
import { ADMIN_LETTER_LABELS, ADMIN_SYSTEM_MAIL_STATUS_LOOKS } from '@/constants/admin-labels'
import { adminMailFigures } from '@/lib/admin-figures'
import { adminCount, adminLabel, adminLook } from '@/lib/admin-format'
import { adminSystemMailClickItem } from '@/lib/admin-rows'
import {
  adminMailProblemCounts,
  adminMailProblems,
  adminMailProblemsPath,
  adminMailRows,
  adminMailSeries,
  adminTopLetters,
} from '@/lib/admin-system-mails'
import type { AdminSystemMailsOverviewProps } from '@/types/interfaces/admin-data'
import { CursorClick } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { EntityStack } from '@repo/ui/components/analytics/entity-stack'
import { Button } from '@repo/ui/components/button'
import { DataTable } from '@repo/ui/components/data-table'
import { Panel } from '@repo/ui/components/overview/panel'
import { PageLink } from '@repo/ui/components/page-link'

export function AdminSystemMailsOverview({
  summary,
  loading,
  failure,
  onRetry,
  time,
}: AdminSystemMailsOverviewProps) {
  if (failure) return <AdminLoadFailed message={failure} onRetry={onRetry} />

  const days = adminMailRows(summary)
  const oneDay = days.length === 1

  return (
    <div className={ADMIN_TIGHT_STACK_CLASS}>
      <AdminFigures
        figures={adminMailFigures(summary)}
        loading={loading}
        className={ADMIN_TILES_CLASS}
      />
      {oneDay ? null : (
        <Panel
          wide
          title={m['admin.systemMails.chart']()}
          hint={m['admin.systemMails.chartHint']()}
        >
          <EntityStack
            overlaid
            series={adminMailSeries(summary)}
            rows={days}
            height={ADMIN_CHART_HEIGHT}
            format={adminCount}
          />
        </Panel>
      )}
      <div className={ADMIN_TILES_CLASS}>
        <AdminSharePanel
          title={m['admin.systemMails.tabLetters']()}
          hint={m['admin.systemMails.lettersHint']()}
          rows={adminTopLetters(summary)}
          labelOf={(id) => adminLabel(ADMIN_LETTER_LABELS, id)}
          loading={loading}
        />
        <AdminSharePanel
          title={m['admin.systemMails.readers']()}
          hint={m['admin.systemMails.readersHint']()}
          rows={summary?.readers ?? []}
          labelOf={(id) => adminLabel({}, id)}
          loading={loading}
        />
        <AdminSharePanel
          title={m['admin.systemMails.problems']()}
          hint={m['admin.systemMails.problemsHint']()}
          rows={adminMailProblemCounts(summary?.totals)}
          labelOf={(id) => adminLook(ADMIN_SYSTEM_MAIL_STATUS_LOOKS, id).label()}
          loading={loading}
          action={
            adminMailProblems(summary?.totals) > 0 ? (
              <Button asChild variant="outline" size="sm">
                <PageLink to={adminMailProblemsPath(time)}>
                  {m['admin.systemMails.problemsAll']()}
                </PageLink>
              </Button>
            ) : null
          }
        />
      </div>
      <Panel
        wide
        title={m['admin.systemMails.links']()}
        hint={m['admin.systemMails.linksHint']()}
      >
        <DataTable
          items={summary?.clicks.map(adminSystemMailClickItem)}
          columns={ADMIN_SYSTEM_MAIL_CLICK_COLUMNS()}
          itemKey={(row) => row.id}
          isLoading={loading}
          rowLabel={(row) => row.url}
          empty={{
            icon: CursorClick,
            title: m['admin.systemMail.clicksEmptyTitle'](),
            description: m['admin.systemMail.clicksEmptyDescription'](),
          }}
        />
      </Panel>
    </div>
  )
}
