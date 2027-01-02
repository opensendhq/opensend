import {
  DASHBOARD_CEILING_CHOICES,
  DASHBOARD_CEILING_DIGITS,
  DASHBOARD_CEILING_MODES,
  DASHBOARD_CEILING_PLACEHOLDER,
} from '@/constants/dashboard-billing-ceiling'
import { DASHBOARD_SERVER_NOT_DIGIT } from '@/constants/dashboard-server'
import { dashboardSettingsCount } from '@/constants/dashboard-settings'
import { dashboardCeilingRate } from '@/lib/dashboard-ceiling'
import {
  ceilingDraftOf,
  ceilingSavedLine,
  ceilingValueOf,
  dashboardCeilingCostText,
} from '@/lib/dashboard-ceiling-lines'
import { dashboardRateText } from '@/lib/dashboard-prices'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import type {
  DashboardBillingCeilingDialogProps,
  DashboardCeilingDraft,
} from '@/types/interfaces/dashboard-billing'
import { Warning } from '@phosphor-icons/react'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { Button } from '@repo/ui/components/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import { Field } from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { Notice } from '@repo/ui/components/notice'
import { RadioGroup, RadioGroupItem } from '@repo/ui/components/radio-group'
import { CHOICE_ROW_CLASS } from '@repo/ui/constants/ui'
import { useResetOnOpen } from '@repo/ui/hooks/use-reset-on-open'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useId, useState } from 'react'

export function DashboardBillingCeilingDialog({
  workspace,
  open,
  onOpenChange,
}: DashboardBillingCeilingDialogProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const inputId = useId()
  const hintId = useId()
  const [draft, setDraft] = useState<DashboardCeilingDraft>(() => ceilingDraftOf(workspace))
  useResetOnOpen(open, () => setDraft(ceilingDraftOf(workspace)))
  const rate = dashboardCeilingRate(workspace) ?? 0
  const value = ceilingValueOf(draft)
  const sent = workspace.extra.emails
  const dirty = value !== undefined && value !== workspace.extra.limit
  const stopsNow = typeof value === 'number' && sent > 0 && sent >= value
  const update = useMutation(
    api.billing.update.mutationOptions({
      onSuccess: (workspaceNow) => {
        queryClient.setQueryData(api.workspace.get.queryKey({}), workspaceNow)
        toast.success(m['dashboard.billingCeiling.saved'](), {
          description: ceilingSavedLine(workspaceNow.extra.limit),
        })
        onOpenChange(false)
      },
      onError: dashboardFailed(m['dashboard.billingCeiling.notSaved']()),
    }),
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        frameTitle={m['dashboard.billingCeiling.title']()}
        onFormSubmit={() => {
          if (dirty && !update.isPending) update.mutate({ extraLimit: value })
        }}
        frameActions={
          <>
            <DialogClose asChild>
              <Button type="button" variant="ghost" disabled={update.isPending}>
                {m['common.actions.cancel']()}
              </Button>
            </DialogClose>
            <Button
              type="submit"
              defaultAction
              data-demo="ceiling-save"
              disabled={!dirty || update.isPending}
              isLoading={update.isPending}
            >
              {m['common.actions.save']()}
            </Button>
          </>
        }
      >
        <DialogHeader>
          <DialogTitle>{m['dashboard.billingCeiling.title']()}</DialogTitle>
          <DialogDescription>
            {m['dashboard.billingCeiling.description']({
              name: workspace.plan.name,
              rate: dashboardRateText(rate),
            })}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-3">
          <RadioGroup
            value={draft.mode}
            aria-label={m['dashboard.billingCeiling.title']()}
            data-demo="ceiling-mode"
            onValueChange={(next) => {
              const picked = DASHBOARD_CEILING_CHOICES.find((choice) => choice.value === next)
              if (picked) setDraft({ ...draft, mode: picked.value })
            }}
          >
            {DASHBOARD_CEILING_CHOICES.map((choice) => (
              <label key={choice.value} className={CHOICE_ROW_CLASS}>
                <RadioGroupItem
                  value={choice.value}
                  data-demo={`ceiling-${choice.value}`}
                  className="mt-0.5"
                />
                <span className="min-w-0">
                  <span className="block text-support font-medium">{choice.label()}</span>
                  <span className="text-muted-foreground block text-xs">
                    {choice.description()}
                  </span>
                </span>
              </label>
            ))}
          </RadioGroup>
          {draft.mode === DASHBOARD_CEILING_MODES.NUMBER ? (
            <Field
              label={m['dashboard.billingCeiling.inputLabel']()}
              htmlFor={inputId}
              collapseError
            >
              <Input
                id={inputId}
                inputMode="numeric"
                autoComplete="off"
                autoFocus
                data-demo="ceiling-input"
                aria-describedby={hintId}
                placeholder={DASHBOARD_CEILING_PLACEHOLDER()}
                value={draft.digits}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    digits: event.target.value
                      .replace(DASHBOARD_SERVER_NOT_DIGIT, '')
                      .slice(0, DASHBOARD_CEILING_DIGITS),
                  })
                }
              />
              <p id={hintId} className="text-muted-foreground mt-1.5 text-xs">
                {typeof value === 'number' ? (
                  <AnimatedNumber
                    value={m['dashboard.billingCeiling.costsAtMost']({
                      amount: dashboardCeilingCostText(workspace, value),
                    })}
                  />
                ) : (
                  m['dashboard.billingCeiling.costsHint']()
                )}
              </p>
            </Field>
          ) : null}
          {stopsNow ? (
            <Notice tone="warn" icon={Warning}>
              <span className="min-w-0 flex-1 basis-60">
                {m['dashboard.billingCeiling.stopsNow']({ count: dashboardSettingsCount(sent) })}
              </span>
            </Notice>
          ) : null}
          <p className="text-muted-foreground text-xs">
            {m['dashboard.billingCeiling.finePrint']()}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
