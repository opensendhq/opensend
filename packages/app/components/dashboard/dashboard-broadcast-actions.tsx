import {
  DASHBOARD_BROADCAST_CONFIRM_FIELDS,
  DASHBOARD_BROADCAST_DELETED_DETAIL,
  DASHBOARD_BROADCAST_DELETED_TITLE,
  DASHBOARD_BROADCAST_DELETE_ACTION,
  DASHBOARD_BROADCAST_DELETE_DESCRIPTION,
  DASHBOARD_BROADCAST_DELETE_FAILED_TITLE,
  DASHBOARD_BROADCAST_DUPLICATED_DETAIL,
  DASHBOARD_BROADCAST_DUPLICATED_TITLE,
  DASHBOARD_BROADCAST_DUPLICATE_FAILED_TITLE,
  DASHBOARD_BROADCAST_NO_RECIPIENTS,
  DASHBOARD_BROADCAST_NO_SENDER,
  DASHBOARD_BROADCAST_SCHEDULE,
  DASHBOARD_BROADCAST_SCHEDULED_TITLE,
  DASHBOARD_BROADCAST_SCHEDULE_DESCRIPTION,
  DASHBOARD_BROADCAST_SCHEDULE_TITLE,
  DASHBOARD_BROADCAST_SEND,
  DASHBOARD_BROADCAST_SEND_FAILED_TITLE,
  DASHBOARD_BROADCAST_SENT_TITLE,
  DASHBOARD_BROADCAST_SUBJECT_PROBLEM,
  DASHBOARD_BROADCAST_TEST_DESCRIPTION,
  DASHBOARD_STUDIO_DELETE,
  DASHBOARD_STUDIO_DUPLICATE,
  DASHBOARD_STUDIO_MORE_LABEL,
  DASHBOARD_STUDIO_SAVE_FAILED_HINT,
  DASHBOARD_STUDIO_SAVE_HINT,
  DASHBOARD_STUDIO_TEST,
  DASHBOARD_STUDIO_TEST_FAILED_TITLE,
  DASHBOARD_STUDIO_TEST_SENT_TITLE,
  DASHBOARD_STUDIO_TEST_TITLE,
  broadcastDeleteTitle,
  broadcastScheduledDetail,
  broadcastSendTitle,
  broadcastSentDetail,
  studioTestSentDetail,
} from '@/constants/dashboard-studio'
import {
  DASHBOARD_BROADCAST_CONVERT_COPY,
  DASHBOARD_BROADCAST_STARTER_HEADING,
  DASHBOARD_DESIGN_TO_BLOCKS,
} from '@/constants/dashboard-design-studio'
import {
  CalendarBlank,
  Copy,
  Flask,
  PaperPlaneTilt,
  SquaresFour,
  Trash,
} from '@phosphor-icons/react'
import { DashboardDesignConvertDialog } from '@/components/dashboard/dashboard-design-convert-dialog'
import { broadcastDraftProblem, studioBodyProblem, studioTestFields } from '@/lib/dashboard-studio'
import { DashboardDesignConvertItem } from '@/components/dashboard/dashboard-design-convert-item'
import type { DashboardBroadcastActionsProps } from '@/types/interfaces/dashboard-studio'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardCreateDialog } from '@/components/dashboard/dashboard-create-dialog'
import { dashboardAddresses, dashboardMomentOf } from '@/constants/dashboard-lists'
import { DashboardDesignUndo } from '@/components/dashboard/dashboard-design-undo'
import { DASHBOARD_BROADCAST_STATUSES } from '@repo/api/constants/dashboard-sets'
import { designFromHtml, designTurnedToast } from '@/lib/dashboard-design-studio'
import { DASHBOARD_RESCHEDULE_FIELDS } from '@/constants/dashboard-email-lists'
import { useDashboardBroadcastRefuser } from '@/hooks/use-dashboard-broadcast-refuser'
import { useDashboardSavedFirst } from '@/hooks/use-dashboard-saved-first'
import { SAVE_INDICATOR_STATES } from '@repo/ui/constants/save-indicator'
import { DropdownMenuSeparator } from '@repo/ui/components/dropdown-menu'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { broadcastSendLine } from '@/lib/dashboard-broadcast-cost'
import { MenuActionItem } from '@repo/ui/components/menu-action-item'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { DROPDOWN_MENU_ITEM_VARIANTS } from '@repo/ui/constants/ui'
import { SaveIndicator } from '@repo/ui/components/save-indicator'
import { SubmitButton } from '@repo/ui/components/submit-button'
import { MoreMenu } from '@repo/ui/components/more-menu'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { dashboardMoment } from '@/lib/dashboard-format'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { toast } from '@repo/ui/lib/toast'
import { useNavigate } from 'react-router'
import { useMemo, useState } from 'react'

export function DashboardBroadcastActions({
  broadcast,
  editor,
  design,
}: DashboardBroadcastActionsProps) {
  const rescheduleFields = useMemo(() => DASHBOARD_RESCHEDULE_FIELDS(), [])
  const api = useDashboard()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const workspace = useDashboardWorkspace()
  const refuser = useDashboardBroadcastRefuser()
  const { working, held, after } = useDashboardSavedFirst(editor)
  const [testing, setTesting] = useState(false)
  const [scheduling, setScheduling] = useState(false)
  const [sending, setSending] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [converting, setConverting] = useState(false)
  const id = broadcast.id
  const draft = editor.draft
  const failed = editor.state === SAVE_INDICATOR_STATES.FAILED
  const problem = refuser
    ? m['dashboard.broadcasts.sendingOff']({ name: refuser })
    : draft
      ? (broadcastDraftProblem(draft) ??
        (!draft.from.trim()
          ? DASHBOARD_BROADCAST_NO_SENDER()
          : (studioBodyProblem(draft) ??
            (broadcast.recipients === 0 ? DASHBOARD_BROADCAST_NO_RECIPIENTS() : null))))
      : null
  const untestable = draft
    ? !draft.subject.trim()
      ? DASHBOARD_BROADCAST_SUBJECT_PROBLEM()
      : !draft.from.trim()
        ? DASHBOARD_BROADCAST_NO_SENDER()
        : studioBodyProblem(draft)
    : null
  const refresh = () => {
    void queryClient.invalidateQueries(api.broadcasts.pathFilter())
    void queryClient.invalidateQueries(api.workspace.pathFilter())
  }

  const send = useMutation(
    api.broadcasts.send.mutationOptions({
      onSuccess: (sent) => {
        refresh()
        const scheduled =
          sent.status === DASHBOARD_BROADCAST_STATUSES.SCHEDULED && Boolean(sent.scheduledAt)
        toast.success(
          scheduled ? DASHBOARD_BROADCAST_SCHEDULED_TITLE() : DASHBOARD_BROADCAST_SENT_TITLE(),
          {
            description:
              scheduled && sent.scheduledAt
                ? broadcastScheduledDetail(sent.recipients, dashboardMoment(sent.scheduledAt))
                : broadcastSentDetail(sent.recipients, sent.audienceName),
          },
        )
      },
      onError: dashboardFailed(DASHBOARD_BROADCAST_SEND_FAILED_TITLE()),
    }),
  )
  const test = useMutation(
    api.broadcasts.test.mutationOptions({
      onSuccess: (email) => {
        toast.success(DASHBOARD_STUDIO_TEST_SENT_TITLE(), {
          description: studioTestSentDetail(email.to),
        })
      },
      onError: dashboardFailed(DASHBOARD_STUDIO_TEST_FAILED_TITLE()),
    }),
  )
  const duplicate = useMutation(
    api.broadcasts.duplicate.mutationOptions({
      onSuccess: (copy) => {
        refresh()
        toast.success(DASHBOARD_BROADCAST_DUPLICATED_TITLE(), {
          description: DASHBOARD_BROADCAST_DUPLICATED_DETAIL(),
        })
        void navigate(dashboardPath(DASHBOARD_SCREENS.BROADCAST, copy.id), { viewTransition: true })
      },
      onError: dashboardFailed(DASHBOARD_BROADCAST_DUPLICATE_FAILED_TITLE()),
    }),
  )
  const built = broadcast.design !== null
  const convert = useMutation(
    api.broadcasts.update.mutationOptions({
      onSuccess: (answer) => {
        queryClient.setQueryData(api.broadcasts.get.queryKey({ id }), answer)
        void queryClient.invalidateQueries(api.broadcasts.list.queryFilter())
        setConverting(false)
        designTurnedToast(answer.design, DASHBOARD_BROADCAST_CONVERT_COPY)
      },
      onError: dashboardFailed(DASHBOARD_BROADCAST_CONVERT_COPY.failedTitle()),
    }),
  )
  const remove = useMutation(
    api.broadcasts.remove.mutationOptions({
      onSuccess: () => {
        refresh()
        toast.success(DASHBOARD_BROADCAST_DELETED_TITLE(), {
          description: DASHBOARD_BROADCAST_DELETED_DETAIL(),
        })
        void navigate(dashboardPath(DASHBOARD_SCREENS.BROADCASTS), { viewTransition: true })
      },
      onError: dashboardFailed(DASHBOARD_BROADCAST_DELETE_FAILED_TITLE()),
    }),
  )

  return (
    <>
      {design ? <DashboardDesignUndo design={design} /> : null}
      <SaveIndicator
        state={editor.state}
        hint={failed ? DASHBOARD_STUDIO_SAVE_FAILED_HINT() : DASHBOARD_STUDIO_SAVE_HINT()}
        onRetry={() => void editor.flush()}
      />
      {built ? null : (
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={working || convert.isPending}
          onClick={() => setConverting(true)}
        >
          <SquaresFour />
          <span className="max-md:sr-only">{DASHBOARD_DESIGN_TO_BLOCKS()}</span>
        </Button>
      )}
      <SubmitButton
        type="button"
        size="sm"
        variant="outline"
        data-demo="test-broadcast"
        blockedReason={untestable}
        onClick={() => setTesting(true)}
      >
        <Flask />
        <span className="max-sm:sr-only">{DASHBOARD_STUDIO_TEST()}</span>
      </SubmitButton>
      <SubmitButton
        type="button"
        size="sm"
        variant="outline"
        data-demo="schedule-broadcast"
        disabled={send.isPending}
        blockedReason={problem}
        onClick={() => setScheduling(true)}
      >
        <CalendarBlank />
        <span className="max-sm:sr-only">{DASHBOARD_BROADCAST_SCHEDULE()}</span>
      </SubmitButton>
      <SubmitButton
        type="button"
        size="sm"
        data-demo="send-broadcast"
        disabled={send.isPending}
        blockedReason={problem}
        onClick={() => setSending(true)}
      >
        <PaperPlaneTilt />
        {DASHBOARD_BROADCAST_SEND()}
      </SubmitButton>
      <MoreMenu
        header
        iconOnly
        label={DASHBOARD_STUDIO_MORE_LABEL()}
        busy={duplicate.isPending || remove.isPending}
      >
        <MenuActionItem
          icon={Copy}
          label={DASHBOARD_STUDIO_DUPLICATE()}
          onSelect={() =>
            void after(DASHBOARD_BROADCAST_DUPLICATE_FAILED_TITLE(), () =>
              duplicate.mutateAsync({ id }),
            )
          }
        />
        <DashboardDesignConvertItem built={built} onSelect={() => setConverting(true)} />
        <DropdownMenuSeparator />
        <MenuActionItem
          icon={Trash}
          label={DASHBOARD_STUDIO_DELETE()}
          variant={DROPDOWN_MENU_ITEM_VARIANTS.DESTRUCTIVE}
          onSelect={() => setRemoving(true)}
        />
      </MoreMenu>
      <DashboardCreateDialog
        open={testing}
        onOpenChange={setTesting}
        title={DASHBOARD_STUDIO_TEST_TITLE()}
        description={DASHBOARD_BROADCAST_TEST_DESCRIPTION()}
        fields={studioTestFields(workspace.data?.viewer.email ?? '', false)}
        submitLabel={DASHBOARD_STUDIO_TEST()}
        onCreate={async (values) => {
          await held(DASHBOARD_STUDIO_TEST_FAILED_TITLE())
          await test.mutateAsync({ id, to: dashboardAddresses(values.to) ?? [] })
        }}
      />
      <DashboardCreateDialog
        open={scheduling}
        onOpenChange={setScheduling}
        title={DASHBOARD_BROADCAST_SCHEDULE_TITLE()}
        description={DASHBOARD_BROADCAST_SCHEDULE_DESCRIPTION()}
        fields={rescheduleFields}
        submitLabel={DASHBOARD_BROADCAST_SCHEDULE()}
        onCreate={async (values) => {
          await held(DASHBOARD_BROADCAST_SEND_FAILED_TITLE())
          await send.mutateAsync({ id, scheduledAt: dashboardMomentOf(values.scheduledAt) })
        }}
      />
      <DashboardCreateDialog
        open={sending}
        onOpenChange={setSending}
        title={broadcastSendTitle(broadcast.recipients)}
        description={broadcastSendLine(
          workspace.data,
          broadcast.audienceName,
          broadcast.recipients,
        )}
        fields={DASHBOARD_BROADCAST_CONFIRM_FIELDS}
        submitLabel={DASHBOARD_BROADCAST_SEND()}
        onCreate={async () => {
          await held(DASHBOARD_BROADCAST_SEND_FAILED_TITLE())
          await send.mutateAsync({ id })
        }}
      />
      <DashboardDesignConvertDialog
        open={converting}
        onOpenChange={setConverting}
        built={built}
        copy={DASHBOARD_BROADCAST_CONVERT_COPY}
        busy={working || convert.isPending}
        onConfirm={() =>
          void after(DASHBOARD_BROADCAST_CONVERT_COPY.failedTitle(), () =>
            convert.mutateAsync(
              built
                ? { id, design: null }
                : {
                    id,
                    design: designFromHtml(
                      broadcast.html ?? '',
                      DASHBOARD_BROADCAST_STARTER_HEADING(),
                    ),
                  },
            ),
          )
        }
      />
      <DashboardRemoveDialog
        open={removing}
        onOpenChange={setRemoving}
        title={broadcastDeleteTitle(broadcast.name)}
        description={DASHBOARD_BROADCAST_DELETE_DESCRIPTION()}
        actionLabel={DASHBOARD_BROADCAST_DELETE_ACTION()}
        busy={remove.isPending}
        onConfirm={() => remove.mutate({ id })}
      />
    </>
  )
}
