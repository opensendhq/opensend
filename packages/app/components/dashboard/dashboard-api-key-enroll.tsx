import { m } from '@repo/messages/paraglide/messages'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import type { DashboardApiKeyEnrollProps } from '@/types/interfaces/dashboard-live'
import { DashboardApiKeyEnrollFields } from '@/components/dashboard/dashboard-api-key-enroll-fields'
import {
  DASHBOARD_API_KEY_ENROLL_DESCRIPTION,
  DASHBOARD_API_KEY_ENROLL_FRAME,
  DASHBOARD_API_KEY_ENROLL_SUBMIT,
  DASHBOARD_API_KEY_ENROLL_TITLE,
} from '@/constants/dashboard-api-key-copy'
import { DASHBOARD_IMPORT_KEY_PROBLEM } from '@/constants/dashboard-import'
import { DASHBOARD_FOREIGN_KEY } from '@repo/api/constants/dashboard'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useResetOnOpen } from '@repo/ui/hooks/use-reset-on-open'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { Button } from '@repo/ui/components/button'
import { toast } from '@repo/ui/lib/toast'
import { useState } from 'react'

export function DashboardApiKeyEnroll({ open, onOpenChange }: DashboardApiKeyEnrollProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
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
        toast.success(m['dashboard.apiKeyEnroll.keyEnrolled'](), {
          description: m['dashboard.apiKeyEnroll.worksHereNowWith']({
            name: key.name,
            access: key.access,
          }),
        })
      },
      onError: dashboardFailed(m['dashboard.apiKeyEnroll.keyNotEnrolled']()),
    }),
  )

  const label = name.trim()
  const secret = token.trim()
  const ready = Boolean(label) && Boolean(secret) && !enroll.isPending

  const submit = () => {
    if (!ready) return
    if (!DASHBOARD_FOREIGN_KEY.test(secret)) {
      setProblem(DASHBOARD_IMPORT_KEY_PROBLEM())
      return
    }
    enroll.mutate({ name: label, token: secret })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        frameTitle={DASHBOARD_API_KEY_ENROLL_FRAME()}
        onFormSubmit={submit}
        frameActions={
          <>
            <DialogClose asChild>
              <Button type="button" variant="ghost">
                {m['common.actions.cancel']()}
              </Button>
            </DialogClose>
            <Button type="submit" defaultAction data-demo="enroll-key-submit" disabled={!ready}>
              {DASHBOARD_API_KEY_ENROLL_SUBMIT()}
            </Button>
          </>
        }
      >
        <DialogHeader>
          <DialogTitle>{DASHBOARD_API_KEY_ENROLL_TITLE()}</DialogTitle>
          <DialogDescription>{DASHBOARD_API_KEY_ENROLL_DESCRIPTION()}</DialogDescription>
        </DialogHeader>
        <DashboardApiKeyEnrollFields
          name={name}
          token={token}
          problem={problem}
          onName={setName}
          onToken={(value) => {
            setToken(value)
            setProblem('')
          }}
        />
      </DialogContent>
    </Dialog>
  )
}
