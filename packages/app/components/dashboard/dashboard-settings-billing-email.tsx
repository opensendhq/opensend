import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { dashboardManages } from '@/lib/dashboard-plan-state'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { EnvelopeSimple } from '@phosphor-icons/react'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { FieldError } from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { EMAIL } from '@repo/ui/constants/lib'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { DASHBOARD_BILLING_EMAIL_PLACEHOLDER } from '@/constants/dashboard-placeholders'

export function DashboardSettingsBillingEmail() {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const workspace = useDashboardWorkspace()
  const problemId = useId()
  const [draft, setDraft] = useState<string | null>(null)
  const [problem, setProblem] = useState('')
  const saved = workspace.data?.billingEmail ?? ''
  const value = draft ?? saved
  const next = value.trim().toLowerCase()
  const dirty = next !== saved
  const update = useMutation(
    api.workspace.update.mutationOptions({
      onSuccess: (workspaceNow) => {
        queryClient.setQueryData(api.workspace.get.queryKey({}), workspaceNow)
        setDraft(null)
        toast.success(m['dashboard.settingsBillingEmail.billingEmailSaved'](), {
          description: m['dashboard.settingsBillingEmail.invoicesAndReceiptsGo']({
            billingEmail: workspaceNow.billingEmail,
          }),
        })
      },
      onError: dashboardFailed(m['dashboard.settingsBillingEmail.billingEmailNotSaved']()),
    }),
  )

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!dirty || update.isPending) return
    if (!EMAIL.test(next)) {
      setProblem(m['dashboard.settingsBillingEmail.enterAFullAddress']())
      return
    }
    update.mutate({ billingEmail: next })
  }

  if (workspace.data && !dashboardManages(workspace.data)) {
    return (
      <SettingsRow
        label={m['dashboard.settingsBillingEmail.billingEmail']()}
        icon={EnvelopeSimple}
        value={saved}
        hint={m['dashboard.settingsBillingEmail.invoicesReceiptsAndFailed']()}
      />
    )
  }

  return (
    <SettingsRow
      label={m['dashboard.settingsBillingEmail.billingEmail']()}
      icon={EnvelopeSimple}
      hint={m['dashboard.settingsBillingEmail.invoicesReceiptsAndFailed']()}
    >
      <form noValidate className="flex max-w-md flex-wrap items-start gap-2" onSubmit={save}>
        <div className="min-w-0 flex-1 basis-56">
          <Input
            placeholder={DASHBOARD_BILLING_EMAIL_PLACEHOLDER()}
            type="email"
            autoComplete="email"
            data-demo="billing-email"
            aria-label={m['dashboard.settingsBillingEmail.billingEmail2']()}
            aria-invalid={problem ? true : undefined}
            aria-describedby={problemId}
            disabled={!workspace.data}
            value={value}
            onChange={(event) => {
              setDraft(event.target.value)
              setProblem('')
            }}
          />
          <FieldError id={problemId} message={problem} collapse />
        </div>
        <Button type="submit" variant="outline" disabled={!dirty || update.isPending}>
          {m['common.actions.save']()}
        </Button>
      </form>
    </SettingsRow>
  )
}
