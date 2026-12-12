import {
  DASHBOARD_EMAIL_LOOKS,
  DASHBOARD_LIST_LIMIT,
  DASHBOARD_LOADING_TITLE,
  DASHBOARD_PAGE_STACK_CLASS,
} from '@/constants/dashboard-live'
import {
  ArrowBendUpRight,
  CalendarBlank,
  ListMagnifyingGlass,
  Prohibit,
  TreeStructure,
} from '@phosphor-icons/react'
import {
  DASHBOARD_LOG_EMAIL_LOGS,
  DASHBOARD_LOG_PARAMS,
  dashboardLogsHref,
} from '@/constants/dashboard-logs'
import { m } from '@repo/messages/paraglide/messages'
import { MenuActionItem } from '@repo/ui/components/menu-action-item'
import { MoreMenu } from '@repo/ui/components/more-menu'
import { DASHBOARD_EMAIL_OPEN_RUN } from '@/constants/dashboard-automation-text'
import { automationRunHref } from '@/lib/dashboard-automation-text'
import { DASHBOARD_RESCHEDULE_FIELDS, dashboardMomentOf } from '@/constants/dashboard-lists'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardCreateDialog } from '@/components/dashboard/dashboard-create-dialog'
import { DashboardEmailEvents } from '@/components/dashboard/dashboard-email-events'
import { DashboardFactsCard } from '@/components/dashboard/dashboard-facts-card'
import { DashboardMessageTabs } from '@/components/dashboard/dashboard-message-tabs'
import {
  DASHBOARD_EMAIL_CANCEL,
  DASHBOARD_EMAIL_DESCRIPTION,
  DASHBOARD_EMAIL_EYEBROW,
  DASHBOARD_EMAIL_RESCHEDULE,
  DASHBOARD_EMAIL_UNSENT_TITLE,
} from '@/constants/dashboard-mail-copy'
import { DASHBOARD_EMAIL_STATUSES, DASHBOARD_MODES } from '@repo/api/constants/dashboard-sets'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DashboardMissing } from '@/components/dashboard/dashboard-missing'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import {
  DASHBOARD_SCREENS,
  DASHBOARD_TEST_EMAIL_LABEL,
  dashboardPath,
} from '@/constants/dashboard'
import { emailDetailsOf, emailEventsOf } from '@/lib/dashboard-rows'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { dashboardFailed, emailQueued } from '@/lib/dashboard-toasts'
import { dashboardMoment } from '@/lib/dashboard-format'
import { Link, useNavigate, useParams } from 'react-router'
import { Button } from '@repo/ui/components/button'
import { Badge } from '@repo/ui/components/badge'
import { emailPace } from '@/lib/dashboard-live'
import { toast } from '@repo/ui/lib/toast'
import { useMemo, useState } from 'react'

export function DashboardEmail() {
  const rescheduleFields = useMemo(() => DASHBOARD_RESCHEDULE_FIELDS(), [])
  const { id = '' } = useParams()
  const api = useDashboard()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const email = useQuery(
    api.emails.get.queryOptions(
      { id },
      { refetchInterval: (query) => emailPace(query.state.data?.status) },
    ),
  )
  const topics = useQuery(
    api.topics.list.queryOptions(
      { limit: DASHBOARD_LIST_LIMIT },
      { enabled: Boolean(email.data?.topicId) },
    ),
  )
  const again = useMutation(
    api.emails.send.mutationOptions({
      onSuccess: (sent) => {
        void queryClient.invalidateQueries(api.emails.pathFilter())
        void queryClient.invalidateQueries(api.workspace.pathFilter())
        emailQueued(
          sent,
          email.data && email.data.attachments.length > 0
            ? m['dashboard.email.aNewCopyGoes']({ to: sent.to.join(', ') })
            : m['dashboard.email.aNewCopyGoes2']({ to: sent.to.join(', ') }),
        )
        void navigate(dashboardPath(DASHBOARD_SCREENS.EMAIL, sent.id), { viewTransition: true })
      },
      onError: dashboardFailed(DASHBOARD_EMAIL_UNSENT_TITLE()),
    }),
  )
  const logged = useQuery(api.logs.list.queryOptions({ resourceId: id, limit: 1 }))
  const [cancelling, setCancelling] = useState(false)
  const [moving, setMoving] = useState(false)
  const move = useMutation(
    api.emails.update.mutationOptions({
      onSuccess: (moved) => {
        void queryClient.invalidateQueries(api.emails.pathFilter())
        toast.success(m['dashboard.email.emailMoved'](), {
          description: moved.scheduledAt
            ? m['dashboard.email.itIsSent']({ moment: dashboardMoment(moved.scheduledAt) })
            : m['dashboard.email.itHasANew'](),
        })
      },
      onError: dashboardFailed(m['dashboard.email.emailNotMoved']()),
    }),
  )
  const cancel = useMutation(
    api.emails.cancel.mutationOptions({
      onSuccess: () => {
        setCancelling(false)
        void queryClient.invalidateQueries(api.emails.pathFilter())
        void queryClient.invalidateQueries(api.workspace.pathFilter())
        toast.success(m['dashboard.email.emailCancelled'](), {
          description: m['dashboard.email.itWillNotBe'](),
        })
      },
      onError: dashboardFailed(m['dashboard.email.emailNotCancelled']()),
    }),
  )

  if (email.isError) {
    return (
      <DashboardMissing
        eyebrow={DASHBOARD_EMAIL_EYEBROW()}
        description={m['dashboard.email.thisEmailCouldNot']()}
        backHref={dashboardPath(DASHBOARD_SCREENS.EMAILS)}
        onRetry={() => void email.refetch()}
      />
    )
  }

  const data = email.data
  const look = data ? DASHBOARD_EMAIL_LOOKS()[data.status] : null

  return (
    <ShellPage
      eyebrow={DASHBOARD_EMAIL_EYEBROW()}
      description={DASHBOARD_EMAIL_DESCRIPTION()}
      title={
        <span className="flex flex-wrap items-center gap-3">
          {data?.subject ?? DASHBOARD_LOADING_TITLE()}
          {look ? <Badge variant={look.badge}>{look.label}</Badge> : null}
          {data?.mode === DASHBOARD_MODES.TEST ? (
            <Badge variant="neutral" data-demo="test-email">
              {DASHBOARD_TEST_EMAIL_LABEL()}
            </Badge>
          ) : null}
        </span>
      }
      actions={
        <>
          {logged.data && logged.data.total > 0 ? (
            <MoreMenu header iconOnly>
              <MenuActionItem
                icon={ListMagnifyingGlass}
                label={DASHBOARD_LOG_EMAIL_LOGS()}
                onSelect={() =>
                  void navigate(dashboardLogsHref({ [DASHBOARD_LOG_PARAMS.RESOURCE]: id }), {
                    viewTransition: true,
                  })
                }
              />
            </MoreMenu>
          ) : null}
          {data?.automation ? (
            <Button asChild size="sm" variant="outline">
              <Link
                to={automationRunHref(data.automation.id, data.automation.runId)}
                className="no-underline"
              >
                <TreeStructure />
                {DASHBOARD_EMAIL_OPEN_RUN()}
              </Link>
            </Button>
          ) : null}
          {data?.status === DASHBOARD_EMAIL_STATUSES.SCHEDULED ? (
            <>
              <Button
                size="sm"
                variant="outline"
                data-demo="move-email"
                disabled={move.isPending}
                onClick={() => setMoving(true)}
              >
                <CalendarBlank />
                {DASHBOARD_EMAIL_RESCHEDULE()}
              </Button>
              <Button
                size="sm"
                variant="outline"
                data-demo="cancel-email"
                disabled={cancel.isPending}
                onClick={() => setCancelling(true)}
              >
                <Prohibit />
                {DASHBOARD_EMAIL_CANCEL()}
              </Button>
            </>
          ) : null}
          {data?.mode === DASHBOARD_MODES.TEST ? null : (
            <Button
              size="sm"
              variant="outline"
              disabled={!data || again.isPending}
              onClick={() => {
                if (!data || data.mode === DASHBOARD_MODES.TEST) return
                again.mutate({
                  from: data.from,
                  to: data.to,
                  cc: data.cc.length > 0 ? data.cc : undefined,
                  bcc: data.bcc.length > 0 ? data.bcc : undefined,
                  replyTo: data.replyTo ?? undefined,
                  subject: data.subject,
                  html: data.html ?? undefined,
                  text: data.text ?? undefined,
                  headers: Object.keys(data.headers).length > 0 ? data.headers : undefined,
                  tags: Object.keys(data.tags).length > 0 ? data.tags : undefined,
                  topicId: data.topicId ?? undefined,
                })
              }}
            >
              <ArrowBendUpRight />
              {m['dashboard.email.sendAgain']()}
            </Button>
          )}
        </>
      }
    >
      <div className={DASHBOARD_PAGE_STACK_CLASS}>
        <DashboardFactsCard
          data-demo="email-facts"
          items={data ? emailDetailsOf(data, topics.isError ? [] : topics.data?.data) : []}
        />
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <DashboardMessageTabs
            subject={data?.subject ?? ''}
            html={data?.html}
            text={data?.text}
            source={data}
          />
          <DashboardEmailEvents items={data ? emailEventsOf(data).reverse() : []} />
        </div>
      </div>
      <DashboardCreateDialog
        open={moving}
        onOpenChange={setMoving}
        title={m['dashboard.email.rescheduleEmail']()}
        description={m['dashboard.email.pickTheNewTime']()}
        fields={rescheduleFields}
        submitLabel={DASHBOARD_EMAIL_RESCHEDULE()}
        onCreate={(values) =>
          move.mutateAsync({ id, scheduledAt: dashboardMomentOf(values.scheduledAt) ?? '' })
        }
      />
      <DashboardRemoveDialog
        open={cancelling}
        onOpenChange={setCancelling}
        title={m['dashboard.email.cancelThisEmail']()}
        description={m['dashboard.email.itIsTakenOff']()}
        actionLabel={DASHBOARD_EMAIL_CANCEL()}
        cancelLabel={m['dashboard.email.keepIt']()}
        busy={cancel.isPending}
        onConfirm={() => cancel.mutate({ id })}
      />
    </ShellPage>
  )
}
