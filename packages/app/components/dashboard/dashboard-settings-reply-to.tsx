import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { ArrowBendUpLeft } from '@phosphor-icons/react'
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

export function DashboardSettingsReplyTo() {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const workspace = useDashboardWorkspace()
  const problemId = useId()
  const [draft, setDraft] = useState<string | null>(null)
  const [problem, setProblem] = useState('')
  const saved = workspace.data?.replyTo ?? ''
  const value = draft ?? saved
  const next = value.trim()
  const dirty = next !== saved
  const update = useMutation(
    api.workspace.update.mutationOptions({
      onSuccess: (workspaceNow) => {
        queryClient.setQueryData(api.workspace.get.queryKey({}), workspaceNow)
        setDraft(null)
        if (workspaceNow.replyTo) {
          toast.success(m['dashboard.settingsReplyTo.replyToAddressSaved'](), {
            description: m['dashboard.settingsReplyTo.repliesGoToUnless']({
              replyTo: workspaceNow.replyTo,
            }),
          })
          return
        }
        toast.success(m['dashboard.settingsReplyTo.replyToAddressRemoved'](), {
          description: m['dashboard.settingsReplyTo.repliesGoToThe'](),
        })
      },
      onError: dashboardFailed(m['dashboard.settingsReplyTo.replyToAddressNot']()),
    }),
  )

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!dirty || update.isPending) return
    if (next && !EMAIL.test(next)) {
      setProblem(m['dashboard.settingsReplyTo.enterAFullAddress']())
      return
    }
    update.mutate({ replyTo: next })
  }

  return (
    <SettingsRow
      label={m['dashboard.settingsReplyTo.replyToAddress']()}
      icon={ArrowBendUpLeft}
      hint={m['dashboard.settingsReplyTo.repliesGoHereWhen']()}
    >
      <form noValidate className="flex max-w-md flex-wrap items-start gap-2" onSubmit={save}>
        <div className="min-w-0 flex-1 basis-56">
          <Input
            type="email"
            autoComplete="off"
            data-demo="reply-to"
            aria-label={m['dashboard.settingsReplyTo.replyToAddress2']()}
            aria-invalid={problem ? true : undefined}
            aria-describedby={problemId}
            placeholder={m['dashboard.settingsReplyTo.supportExampleCom']()}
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
