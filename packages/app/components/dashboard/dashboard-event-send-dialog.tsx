import { DashboardEventSendFields } from '@/components/dashboard/dashboard-event-send-fields'
import {
  DASHBOARD_EVENTS_KNOWN_MAX,
  DASHBOARD_EVENTS_SEND_DESCRIPTION,
  DASHBOARD_EVENTS_SEND_FRAME,
  DASHBOARD_EVENTS_SEND_TITLE,
} from '@/constants/dashboard-events'
import { m } from '@repo/messages/paraglide/messages'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import type { DashboardEventSendDialogProps } from '@/types/interfaces/dashboard-events'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { eventDataOf, eventOutcomeText } from '@/lib/dashboard-events'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useResetOnOpen } from '@repo/ui/hooks/use-reset-on-open'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { Button } from '@repo/ui/components/button'
import { toast } from '@repo/ui/lib/toast'
import { useState } from 'react'

export function DashboardEventSendDialog({
  open,
  onOpenChange,
  names,
  preset,
}: DashboardEventSendDialogProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const [name, setName] = useState(preset)
  const [email, setEmail] = useState('')
  const [text, setText] = useState('')
  const reading = eventDataOf(text)
  const send = useMutation(
    api.events.send.mutationOptions({
      onSuccess: (receipt) => {
        void queryClient.invalidateQueries(api.events.pathFilter())
        void queryClient.invalidateQueries(api.automations.pathFilter())
        toast.success(m['dashboard.eventSendDialog.eventSent'](), {
          description: eventOutcomeText(receipt),
        })
        onOpenChange(false)
      },
      onError: dashboardFailed(m['dashboard.eventSendDialog.eventNotSent']()),
    }),
  )

  useResetOnOpen(open, () => {
    setName(preset)
    setText('')
  })

  const typed = name.trim()
  const ready = Boolean(typed && email.trim()) && reading.problem === null
  const known = names
    .filter((entry) => entry !== typed && entry.includes(typed))
    .slice(0, DASHBOARD_EVENTS_KNOWN_MAX)

  const submit = () => {
    if (!ready || send.isPending) return
    send.mutate({ name: typed, email: email.trim(), data: reading.data })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        frameTitle={DASHBOARD_EVENTS_SEND_FRAME()}
        onFormSubmit={submit}
        frameActions={
          <>
            <DialogClose asChild>
              <Button type="button" variant="ghost">
                {m['common.actions.cancel']()}
              </Button>
            </DialogClose>
            <Button
              type="submit"
              defaultAction
              data-demo="send-event-submit"
              disabled={!ready || send.isPending}
            >
              {DASHBOARD_EVENTS_SEND_FRAME()}
            </Button>
          </>
        }
      >
        <DialogHeader>
          <DialogTitle>{DASHBOARD_EVENTS_SEND_TITLE()}</DialogTitle>
          <DialogDescription>{DASHBOARD_EVENTS_SEND_DESCRIPTION()}</DialogDescription>
        </DialogHeader>
        <DashboardEventSendFields
          name={name}
          email={email}
          text={text}
          problem={reading.problem}
          known={known}
          onName={setName}
          onEmail={setEmail}
          onText={setText}
        />
      </DialogContent>
    </Dialog>
  )
}
