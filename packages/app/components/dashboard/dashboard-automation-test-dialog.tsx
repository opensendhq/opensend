import { DashboardAutomationFieldFrame } from '@/components/dashboard/dashboard-automation-field-frame'
import { DashboardAutomationRunSteps } from '@/components/dashboard/dashboard-automation-run-steps'
import {
  DASHBOARD_EDITOR_DATA_INVALID,
  DASHBOARD_EDITOR_LINES_ROWS,
  DASHBOARD_EDITOR_TEST_AGAIN,
  DASHBOARD_EDITOR_TEST_DATA_LABEL,
  DASHBOARD_EDITOR_TEST_DATA_PLACEHOLDER,
  DASHBOARD_EDITOR_TEST_DESCRIPTION,
  DASHBOARD_EDITOR_TEST_EMAIL_LABEL,
  DASHBOARD_EDITOR_TEST_EMAIL_PLACEHOLDER,
  DASHBOARD_EDITOR_TEST_RESULT,
  DASHBOARD_EDITOR_TEST_RUN,
  DASHBOARD_EDITOR_TEST_TITLE,
} from '@/constants/dashboard-automation-editor'
import {
  DASHBOARD_EDITOR_TEST_CLOSE,
  DASHBOARD_EDITOR_TEST_FAILED_TITLE,
} from '@/constants/dashboard-automation-editor-copy'
import {
  DASHBOARD_RUN_LOOKS,
  DASHBOARD_RUN_REASON_LABELS,
} from '@/constants/dashboard-automation-text'
import { editorDataOf } from '@/lib/dashboard-automation-editor'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import type { DashboardAutomationTestDialogProps } from '@/types/interfaces/dashboard-automation-editor'
import type { DashboardApiRun } from '@/types/types/dashboard-api'
import { DASHBOARD_NAME_MAX } from '@repo/api/constants/dashboard'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import { Input } from '@repo/ui/components/input'
import { Textarea } from '@repo/ui/components/textarea'
import { useResetOnOpen } from '@repo/ui/hooks/use-reset-on-open'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useId, useState } from 'react'

export function DashboardAutomationTestDialog({
  automationId,
  open,
  onOpenChange,
  onBeforeRun,
}: DashboardAutomationTestDialogProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const formId = useId()
  const [email, setEmail] = useState('')
  const [data, setData] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<DashboardApiRun | null>(null)
  const test = useMutation(api.automations.test.mutationOptions())
  const parsed = editorDataOf(data)
  const ready = email.trim() !== '' && parsed !== null

  useResetOnOpen(open, () => setResult(null))

  const run = async () => {
    if (parsed === null || !ready || busy) return
    setBusy(true)
    try {
      if (!(await onBeforeRun())) return
      setResult(await test.mutateAsync({ id: automationId, email: email.trim(), data: parsed }))
      void queryClient.invalidateQueries(api.runs.list.queryFilter({ automationId }))
      void queryClient.invalidateQueries(api.automations.get.queryFilter({ id: automationId }))
      void queryClient.invalidateQueries(api.emails.list.queryFilter())
    } catch (error) {
      dashboardFailed(DASHBOARD_EDITOR_TEST_FAILED_TITLE())(error)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        frameTitle={DASHBOARD_EDITOR_TEST_TITLE()}
        onFormSubmit={() => void run()}
        frameActions={
          <>
            <DialogClose asChild>
              <Button type="button" variant="ghost">
                {DASHBOARD_EDITOR_TEST_CLOSE()}
              </Button>
            </DialogClose>
            <Button type="submit" defaultAction disabled={!ready || busy} isLoading={busy}>
              {result ? DASHBOARD_EDITOR_TEST_AGAIN() : DASHBOARD_EDITOR_TEST_RUN()}
            </Button>
          </>
        }
      >
        <DialogHeader>
          <DialogTitle>{DASHBOARD_EDITOR_TEST_TITLE()}</DialogTitle>
          <DialogDescription>{DASHBOARD_EDITOR_TEST_DESCRIPTION()}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <DashboardAutomationFieldFrame
            label={DASHBOARD_EDITOR_TEST_EMAIL_LABEL()}
            htmlFor={`${formId}-email`}
          >
            <Input
              id={`${formId}-email`}
              type="email"
              value={email}
              maxLength={DASHBOARD_NAME_MAX}
              placeholder={DASHBOARD_EDITOR_TEST_EMAIL_PLACEHOLDER()}
              autoComplete="email"
              onChange={(event) => setEmail(event.target.value)}
            />
          </DashboardAutomationFieldFrame>
          <DashboardAutomationFieldFrame
            label={DASHBOARD_EDITOR_TEST_DATA_LABEL()}
            hint={parsed === null ? DASHBOARD_EDITOR_DATA_INVALID() : undefined}
            htmlFor={`${formId}-data`}
          >
            <Textarea
              id={`${formId}-data`}
              value={data}
              rows={DASHBOARD_EDITOR_LINES_ROWS}
              placeholder={DASHBOARD_EDITOR_TEST_DATA_PLACEHOLDER}
              spellCheck={false}
              aria-invalid={parsed === null || undefined}
              className="font-mono text-xs"
              onChange={(event) => setData(event.target.value)}
            />
          </DashboardAutomationFieldFrame>
          {result ? (
            <div className="grid gap-3 border-t pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-medium">{DASHBOARD_EDITOR_TEST_RESULT()}</p>
                <Badge variant={DASHBOARD_RUN_LOOKS()[result.status].badge}>
                  {DASHBOARD_RUN_LOOKS()[result.status].label}
                </Badge>
                {result.reason ? (
                  <span className="text-muted-foreground text-xs">
                    {DASHBOARD_RUN_REASON_LABELS[result.reason]?.()}
                  </span>
                ) : null}
              </div>
              <DashboardAutomationRunSteps steps={result.steps} />
            </div>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  )
}
