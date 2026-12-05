import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { ArrowBendUpLeft } from '@phosphor-icons/react'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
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
          toast.success('Reply-to address saved', {
            description: `Replies go to ${workspaceNow.replyTo} unless a message names another address.`,
          })
          return
        }
        toast.success('Reply-to address removed', {
          description: 'Replies go to the sender unless a message names another address.',
        })
      },
      onError: dashboardFailed('Reply-to address not saved'),
    }),
  )

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!dirty || update.isPending) return
    if (next && !EMAIL.test(next)) {
      setProblem('Enter a full address, like support@example.com, or leave it empty.')
      return
    }
    update.mutate({ replyTo: next })
  }

  return (
    <SettingsRow
      label="Reply-to address"
      icon={ArrowBendUpLeft}
      hint="Replies go here when a message, its template or its broadcast names no other address."
    >
      <form noValidate className="flex max-w-md flex-wrap items-start gap-2" onSubmit={save}>
        <div className="min-w-0 flex-1 basis-56">
          <Input
            type="email"
            autoComplete="off"
            data-demo="reply-to"
            aria-label="Reply-to address"
            aria-invalid={problem ? true : undefined}
            aria-describedby={problemId}
            placeholder="support@example.com"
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
          Save
        </Button>
      </form>
    </SettingsRow>
  )
}
