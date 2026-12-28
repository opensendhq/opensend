import type { DashboardComposerHandle } from '@/types/interfaces/dashboard-composer'
import { DASHBOARD_LIVE_MS, DASHBOARD_LOADING_TITLE } from '@/constants/dashboard-live'
import { DashboardInboxCrumbs } from '@/components/dashboard/dashboard-inbox-crumbs'
import { DashboardMissing } from '@/components/dashboard/dashboard-missing'
import { DASHBOARD_INBOX_SOURCES } from '@repo/api/constants/dashboard-inboxes'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DASHBOARD_COMPOSER } from '@/constants/dashboard-composer-late'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { dashboardInboxPath } from '@/constants/dashboard-inbox-tabs'
import { MenuActionItem } from '@repo/ui/components/menu-action-item'
import { DROPDOWN_MENU_ITEM_VARIANTS } from '@repo/ui/constants/ui'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { subjectShown, threadPath } from '@/lib/dashboard-threads'
import { DASHBOARD_INBOX_TABS } from '@/constants/dashboard-tabs'
import { ChatsCircle, Trash } from '@phosphor-icons/react'
import { MoreMenu } from '@repo/ui/components/more-menu'
import { PageLink } from '@repo/ui/components/page-link'
import { m } from '@repo/messages/paraglide/messages'
import { Skeleton } from '@repo/ui/components/skeleton'
import { startOfDraft } from '@/lib/dashboard-letters'
import { useNavigate, useParams } from 'react-router'
import { Button } from '@repo/ui/components/button'
import { Badge } from '@repo/ui/components/badge'
import { useQuery } from '@tanstack/react-query'
import { Suspense, useRef, useState } from 'react'

export function DashboardDraft() {
  const { id = '' } = useParams()
  const api = useDashboard()
  const navigate = useNavigate()
  const composer = useRef<DashboardComposerHandle>(null)
  const [opened, setOpened] = useState({ id, first: id })
  const first = opened.id === id ? opened.first : id
  const draft = useQuery(
    api.drafts.get.queryOptions({ id }, { refetchInterval: DASHBOARD_LIVE_MS.STEADY }),
  )
  const data = draft.data
  const inbox = useQuery(
    api.inboxes.get.queryOptions(
      { id: data?.inboxId ?? '' },
      { enabled: data !== undefined, refetchInterval: DASHBOARD_LIVE_MS.SLOW },
    ),
  )

  if (draft.isError && !data) {
    return (
      <DashboardMissing
        eyebrow={m['dashboard.draft.eyebrow']()}
        description={m['dashboard.draft.notLoaded']()}
        backHref={dashboardPath(DASHBOARD_SCREENS.INBOXES)}
        onRetry={() => void draft.refetch()}
      />
    )
  }

  const back = () => {
    const list = data
      ? dashboardInboxPath(data.inboxId, DASHBOARD_INBOX_TABS.DRAFTS)
      : dashboardPath(DASHBOARD_SCREENS.INBOXES)
    void navigate(list, { viewTransition: true })
  }

  return (
    <DashboardInboxCrumbs inbox={inbox.data}>
      <ShellPage
        eyebrow={m['dashboard.draft.eyebrow']()}
        title={
          <span className="flex flex-wrap items-center gap-3 [overflow-wrap:anywhere]">
            {data ? subjectShown(data.subject) : DASHBOARD_LOADING_TITLE()}
            {data?.source === DASHBOARD_INBOX_SOURCES.AGENT ? (
              <Badge variant="info">{m['dashboard.drafts.byAgent']()}</Badge>
            ) : null}
          </span>
        }
        description={
          data?.sentId ? m['dashboard.draft.sentLine']() : m['dashboard.draft.description']()
        }
        actions={
          <>
            {data && !data.sentId ? (
              <MoreMenu header iconOnly>
                <MenuActionItem
                  icon={Trash}
                  label={m['dashboard.drafts.discard']()}
                  variant={DROPDOWN_MENU_ITEM_VARIANTS.DESTRUCTIVE}
                  onSelect={() => composer.current?.discard()}
                />
              </MoreMenu>
            ) : null}
            {data?.threadId ? (
              <Button asChild size="sm" variant="outline">
                <PageLink to={threadPath(data.threadId)} viewTransition className="no-underline">
                  <ChatsCircle />
                  {m['dashboard.composer.openThread']()}
                </PageLink>
              </Button>
            ) : null}
          </>
        }
      >
        <div className="bg-card rounded-surface max-w-3xl border p-4" data-demo="draft">
          {data && inbox.data ? (
            <Suspense fallback={<Skeleton className="rounded-surface h-80 w-full" />}>
              <DASHBOARD_COMPOSER
                key={first}
                ref={composer}
                inbox={inbox.data}
                start={startOfDraft(data)}
                onDraft={(made) => {
                  if (made === id) return
                  setOpened({ id: made, first })
                  void navigate(dashboardPath(DASHBOARD_SCREENS.DRAFT, made), { replace: true })
                }}
                onSent={back}
                onClose={back}
              />
            </Suspense>
          ) : (
            <Skeleton className="rounded-surface h-80 w-full" />
          )}
        </div>
      </ShellPage>
    </DashboardInboxCrumbs>
  )
}
