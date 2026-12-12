import { DashboardAutomationRunSteps } from '@/components/dashboard/dashboard-automation-run-steps'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import {
  DASHBOARD_EDITOR_RUN_CANCEL,
  DASHBOARD_EDITOR_RUN_CANCEL_DESCRIPTION,
  DASHBOARD_EDITOR_RUN_CANCEL_TITLE,
  DASHBOARD_EDITOR_RUN_DATA_CAPTION,
  DASHBOARD_EDITOR_RUN_MISSING,
  DASHBOARD_EDITOR_RUN_RETRY,
  DASHBOARD_EDITOR_RUN_SHEET_DESCRIPTION,
  DASHBOARD_EDITOR_RUN_SHEET_TITLE,
  DASHBOARD_EDITOR_RUN_STEPS_TITLE,
} from '@/constants/dashboard-automation-editor'
import {
  DASHBOARD_EDITOR_RUN_CANCELED_TITLE,
  DASHBOARD_EDITOR_RUN_CANCEL_FAILED_TITLE,
  DASHBOARD_EDITOR_RUN_CANCEL_KEEP,
  DASHBOARD_EDITOR_RUN_FAILED_AGAIN_DETAIL,
  DASHBOARD_EDITOR_RUN_FAILED_AGAIN_TITLE,
  DASHBOARD_EDITOR_RUN_RETRIED_DETAIL,
  DASHBOARD_EDITOR_RUN_RETRIED_TITLE,
  DASHBOARD_EDITOR_RUN_RETRY_FAILED_TITLE,
  DASHBOARD_EDITOR_RUN_TEST_BADGE,
  editorRunCanceledDetail,
} from '@/constants/dashboard-automation-editor-copy'
import {
  DASHBOARD_RUN_LOOKS,
  DASHBOARD_RUN_REASON_LABELS,
} from '@/constants/dashboard-automation-text'
import { DASHBOARD_JSON_INDENT, DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { editorMomentsIn, editorRunFacts } from '@/lib/dashboard-automation-editor-runs'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import type { DashboardAutomationRunSheetProps } from '@/types/interfaces/dashboard-automation-editor'
import { ArrowClockwise, Prohibit, Warning } from '@phosphor-icons/react'
import {
  DASHBOARD_LIVE_RUN_STATUSES,
  DASHBOARD_RUN_STATUSES,
} from '@repo/api/constants/dashboard-automations'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { ScrollFade } from '@repo/ui/components/scroll-fade'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { EscapeCloseButton } from '@repo/ui/components/escape-close-button'
import { Notice } from '@repo/ui/components/notice'
import { PropertyList } from '@repo/ui/components/property-list'
import { SectionHeading } from '@repo/ui/components/section-heading'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@repo/ui/components/sheet'
import { Skeleton } from '@repo/ui/components/skeleton'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

export function DashboardAutomationRunSheet({
  automationId,
  runId,
  onClose,
}: DashboardAutomationRunSheetProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const [canceling, setCanceling] = useState(false)
  const run = useQuery(
    api.runs.get.queryOptions(
      { automationId, id: runId ?? '' },
      {
        enabled: runId !== null,
        refetchInterval: (query) =>
          query.state.data && DASHBOARD_LIVE_RUN_STATUSES.includes(query.state.data.status)
            ? DASHBOARD_LIVE_MS.FAST
            : false,
      },
    ),
  )
  const cancel = useMutation(
    api.runs.cancel.mutationOptions({
      onSuccess: (answer) => {
        queryClient.setQueryData(api.runs.get.queryKey({ automationId, id: answer.id }), answer)
        void queryClient.invalidateQueries(api.runs.list.queryFilter({ automationId }))
        void queryClient.invalidateQueries(api.automations.get.queryFilter({ id: automationId }))
        setCanceling(false)
        toast.success(DASHBOARD_EDITOR_RUN_CANCELED_TITLE(), {
          description: editorRunCanceledDetail(answer.email),
        })
      },
      onError: dashboardFailed(DASHBOARD_EDITOR_RUN_CANCEL_FAILED_TITLE()),
    }),
  )
  const retry = useMutation(
    api.runs.retry.mutationOptions({
      onSuccess: (answer) => {
        queryClient.setQueryData(api.runs.get.queryKey({ automationId, id: answer.id }), answer)
        void queryClient.invalidateQueries(api.runs.list.queryFilter({ automationId }))
        void queryClient.invalidateQueries(api.automations.get.queryFilter({ id: automationId }))
        if (answer.status === DASHBOARD_RUN_STATUSES.FAILED) {
          toast.warning(DASHBOARD_EDITOR_RUN_FAILED_AGAIN_TITLE(), {
            description: DASHBOARD_EDITOR_RUN_FAILED_AGAIN_DETAIL(),
          })
          return
        }
        toast.success(DASHBOARD_EDITOR_RUN_RETRIED_TITLE(), {
          description: DASHBOARD_EDITOR_RUN_RETRIED_DETAIL(),
        })
      },
      onError: dashboardFailed(DASHBOARD_EDITOR_RUN_RETRY_FAILED_TITLE()),
    }),
  )
  const data = runId === null ? undefined : run.data
  const look = data ? DASHBOARD_RUN_LOOKS()[data.status] : null
  const live = data ? DASHBOARD_LIVE_RUN_STATUSES.includes(data.status) : false

  return (
    <Sheet
      open={runId !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-[560px]">
        <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b pl-4 pr-2">
          <SheetTitle className="min-w-0 truncate text-sm font-semibold">
            {data?.email ?? DASHBOARD_EDITOR_RUN_SHEET_TITLE()}
          </SheetTitle>
          <SheetClose asChild>
            <EscapeCloseButton />
          </SheetClose>
        </div>
        <SheetDescription className="sr-only">
          {DASHBOARD_EDITOR_RUN_SHEET_DESCRIPTION()}
        </SheetDescription>
        <ScrollFade className="flex flex-1 flex-col gap-6 p-4">
          {run.isError ? (
            <Notice tone="bad" icon={Warning}>
              {DASHBOARD_EDITOR_RUN_MISSING()}
            </Notice>
          ) : null}
          {runId !== null && run.isPending ? <Skeleton className="h-40 w-full" /> : null}
          {data && look ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={look.badge}>{look.label}</Badge>
                {data.test ? (
                  <Badge variant="neutral">{DASHBOARD_EDITOR_RUN_TEST_BADGE()}</Badge>
                ) : null}
                {data.reason ? (
                  <span className="text-muted-foreground text-support">
                    {DASHBOARD_RUN_REASON_LABELS[data.reason]?.()}
                  </span>
                ) : null}
                {live ? (
                  <Button
                    size="sm"
                    variant="destructiveOutline"
                    data-demo="cancel-run"
                    className="ml-auto"
                    disabled={cancel.isPending}
                    onClick={() => setCanceling(true)}
                  >
                    <Prohibit />
                    {DASHBOARD_EDITOR_RUN_CANCEL()}
                  </Button>
                ) : null}
                {data.status === DASHBOARD_RUN_STATUSES.FAILED && !data.test ? (
                  <Button
                    size="sm"
                    variant="outline"
                    data-demo="retry-run"
                    className="ml-auto"
                    disabled={retry.isPending}
                    onClick={() => retry.mutate({ automationId, id: data.id })}
                  >
                    <ArrowClockwise />
                    {DASHBOARD_EDITOR_RUN_RETRY()}
                  </Button>
                ) : null}
              </div>
              {data.detail ? (
                <p className="text-muted-foreground text-support leading-5">
                  {editorMomentsIn(data.detail)}
                </p>
              ) : null}
              <PropertyList items={editorRunFacts(data)} columns={2} />
              <section data-demo="run-steps">
                <SectionHeading title={DASHBOARD_EDITOR_RUN_STEPS_TITLE()} />
                <DashboardAutomationRunSteps steps={data.steps} />
              </section>
              <CodeFigure
                code={JSON.stringify(data.data, null, DASHBOARD_JSON_INDENT)}
                plain
                caption={DASHBOARD_EDITOR_RUN_DATA_CAPTION()}
              />
            </>
          ) : null}
        </ScrollFade>
      </SheetContent>
      <DashboardRemoveDialog
        open={canceling}
        onOpenChange={setCanceling}
        title={DASHBOARD_EDITOR_RUN_CANCEL_TITLE()}
        description={DASHBOARD_EDITOR_RUN_CANCEL_DESCRIPTION()}
        actionLabel={DASHBOARD_EDITOR_RUN_CANCEL()}
        cancelLabel={DASHBOARD_EDITOR_RUN_CANCEL_KEEP()}
        busy={cancel.isPending}
        onConfirm={() => {
          if (data) cancel.mutate({ automationId, id: data.id })
        }}
      />
    </Sheet>
  )
}
