import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import type { DashboardApiKeyEnrollProps } from '@/types/interfaces/dashboard-live'
import { DASHBOARD_IMPORT_KEY_PROBLEM } from '@/constants/dashboard-import'
import { DASHBOARD_FOREIGN_KEY } from '@repo/api/constants/dashboard'
import { PasswordInput } from '@repo/ui/components/password-input'
import { FieldError } from '@repo/ui/components/field'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useResetOnOpen } from '@repo/ui/hooks/use-reset-on-open'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { Button } from '@repo/ui/components/button'
import { Notice } from '@repo/ui/components/notice'
import { Label } from '@repo/ui/components/label'
import { Input } from '@repo/ui/components/input'
import { Info } from '@phosphor-icons/react'
import { toast } from '@repo/ui/lib/toast'
import { useId, useState } from 'react'

export function DashboardApiKeyEnroll({ open, onOpenChange }: DashboardApiKeyEnrollProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const nameId = useId()
  const tokenId = useId()
  const problemId = useId()
  const [name, setName] = useState('')
  const [token, setToken] = useState('')
  const [problem, setProblem] = useState('')

  useResetOnOpen(open, () => {
    setName('')
    setToken('')
    setProblem('')
  })

  const enroll = useMutation(
    api.apiKeys.enroll.mutationOptions({
      onSuccess: (key) => {
        void queryClient.invalidateQueries(api.apiKeys.pathFilter())
        onOpenChange(false)
        toast.success('Key enrolled', {
          description: `${key.name} works here now, with ${key.access} access.`,
        })
      },
      onError: dashboardFailed('Key not enrolled'),
    }),
  )

  const label = name.trim()
  const secret = token.trim()
  const ready = Boolean(label) && Boolean(secret) && !enroll.isPending

  const submit = () => {
    if (!ready) return
    if (!DASHBOARD_FOREIGN_KEY.test(secret)) {
      setProblem(DASHBOARD_IMPORT_KEY_PROBLEM)
      return
    }
    enroll.mutate({ name: label, token: secret })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        frameTitle="API keys"
        onFormSubmit={submit}
        frameActions={
          <>
            <DialogClose asChild>
              <Button type="button" variant="ghost">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" defaultAction disabled={!ready}>
              Enroll key
            </Button>
          </>
        }
      >
        <DialogHeader>
          <DialogTitle>Enroll a Resend key</DialogTitle>
          <DialogDescription>Programs that hold it keep working here.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor={nameId}>Name</Label>
            <Input
              id={nameId}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Billing service"
              aria-required
              autoComplete="off"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={tokenId}>Key</Label>
            <PasswordInput
              id={tokenId}
              value={token}
              onChange={(event) => {
                setToken(event.target.value)
                setProblem('')
              }}
              placeholder="re_..."
              aria-required
              aria-invalid={problem ? true : undefined}
              aria-describedby={problemId}
              autoComplete="off"
              spellCheck={false}
            />
            <FieldError id={problemId} message={problem} collapse />
          </div>
          <Notice icon={Info}>
            The key is checked with Resend and kept as a hash, with the access it has there. Mail
            you send with it here leaves from here. The key still works at Resend until you delete
            it there.
          </Notice>
        </div>
      </DialogContent>
    </Dialog>
  )
}
