import { AdminEntityFailed } from '@/components/admin-entity-failed'
import { AdminEntityMissing } from '@/components/admin-entity-missing'
import { AdminEntityPage } from '@/components/admin-entity-page'
import { AdminFigures } from '@/components/admin-figures'
import { AdminSendPreview } from '@/components/admin-send-preview'
import { AdminSendText } from '@/components/admin-send-text'
import { AdminSystemMailList } from '@/components/admin-system-mail-list'
import { AdminTimeFilter } from '@/components/admin-time-filter'
import { ADMIN_SLOW_POLL_MS } from '@/constants/admin'
import {
  ADMIN_FOUR_TILES_CLASS,
  ADMIN_LETTER_TABS,
  ADMIN_QUERY_KEYS,
  ADMIN_QUERY_SCOPE,
  ADMIN_TIME_KINDS,
  ADMIN_TIME_NAMES,
} from '@/constants/admin-data'
import { ADMIN_LETTER_LABELS } from '@/constants/admin-labels'
import { ADMIN_LETTER_TAB_ITEMS } from '@/constants/admin-tabs'
import { useAdminTab } from '@/hooks/use-admin-tab'
import { useAdminTime } from '@/hooks/use-admin-time'
import { adminLetterRead } from '@/lib/admin-api'
import { AdminMissing, adminDataOf } from '@/lib/admin-data'
import { adminLetterFacts } from '@/lib/admin-facts'
import { adminLetterFigures } from '@/lib/admin-figures'
import { adminLabel } from '@/lib/admin-format'
import { adminReachText } from '@/lib/admin-out-of-reach'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { valuesOf } from '@repo/api/constants/sets'
import { m } from '@repo/messages/paraglide/messages'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'

export function AdminLetter() {
  const { id = '' } = useParams()
  const time = useAdminTime(ADMIN_TIME_KINDS.PERIOD)
  const tabs = useAdminTab(
    valuesOf(ADMIN_LETTER_TABS),
    ADMIN_LETTER_TABS.OVERVIEW,
    valuesOf(ADMIN_TIME_NAMES),
  )
  const letter = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.LETTER, id, time.query],
    queryFn: () => adminDataOf(adminLetterRead(id, time.query)),
    placeholderData: keepPreviousData,
    refetchInterval: ADMIN_SLOW_POLL_MS,
  })

  if (letter.error instanceof AdminMissing) {
    return (
      <AdminEntityMissing
        eyebrow={m['admin.letter.eyebrow']()}
        title={m['admin.letter.missingTitle']()}
        description={m['admin.letter.missingDescription']()}
        backLabel={m['admin.systemMail.back']()}
        backHref={ADMIN_APP_PATHS.SYSTEM_MAILS}
      />
    )
  }
  if (letter.isError && !letter.data) {
    return (
      <AdminEntityFailed
        eyebrow={m['admin.letter.eyebrow']()}
        message={adminReachText(letter.error)}
        backLabel={m['admin.systemMail.back']()}
        backHref={ADMIN_APP_PATHS.SYSTEM_MAILS}
        onRetry={() => void letter.refetch()}
      />
    )
  }

  const data = letter.data
  const loading = letter.isPending

  return (
    <AdminEntityPage
      eyebrow={m['admin.letter.eyebrow']()}
      description={m['admin.letter.description']()}
      title={data ? adminLabel(ADMIN_LETTER_LABELS, data.letter) : undefined}
      loadingTitle={m['admin.letter.loading']()}
      facts={adminLetterFacts(data)}
      figures={
        <AdminFigures
          figures={adminLetterFigures(data)}
          loading={loading}
          className={ADMIN_FOUR_TILES_CLASS}
        />
      }
      actions={
        tabs.tab === ADMIN_LETTER_TABS.OVERVIEW ? (
          <AdminTimeFilter
            label={m['admin.time.label']()}
            time={time}
            kind={ADMIN_TIME_KINDS.PERIOD}
          />
        ) : null
      }
      tabs={ADMIN_LETTER_TAB_ITEMS}
      tabsLabel={m['admin.letter.tabsLabel']()}
      tab={tabs.tab}
      onTab={tabs.setTab}
      overview={ADMIN_LETTER_TABS.OVERVIEW}
    >
      {tabs.tab === ADMIN_LETTER_TABS.PREVIEW ? (
        <div>
          <SectionHeading
            title={m['admin.send.tabPreview']()}
            description={m['admin.letter.sample']()}
          />
          <AdminSendPreview ours email={data} loading={loading} />
        </div>
      ) : null}
      {tabs.tab === ADMIN_LETTER_TABS.TEXT ? (
        <div>
          <SectionHeading
            title={m['admin.send.tabText']()}
            description={m['admin.letter.sample']()}
          />
          <AdminSendText email={data} loading={loading} />
        </div>
      ) : null}
      {tabs.tab === ADMIN_LETTER_TABS.EMAILS ? <AdminSystemMailList letter={id} /> : null}
    </AdminEntityPage>
  )
}
