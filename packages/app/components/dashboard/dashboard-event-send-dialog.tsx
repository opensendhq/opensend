import {
  DASHBOARD_EVENTS_CODE_CLASS,
  DASHBOARD_EVENTS_DATA_HINT,
  DASHBOARD_EVENTS_DATA_PLACEHOLDER,
  DASHBOARD_EVENTS_DATA_ROWS,
  DASHBOARD_EVENTS_EMAIL_PLACEHOLDER,
  DASHBOARD_EVENTS_KNOWN_MAX,
  DASHBOARD_EVENTS_NAME_PLACEHOLDER,
  DASHBOARD_EVENTS_NOTE_CLASS,
} from '@/constants/dashboard-events'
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
import { FieldError } from '@repo/ui/components/field'
import { Textarea } from '@repo/ui/components/textarea'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { Button } from '@repo/ui/components/button'
import { Input } from '@repo/ui/components/input'
import { Label } from '@repo/ui/components/label'
import { toast } from '@repo/ui/lib/toast'
import { useId, useState } from 'react'

export function DashboardEventSendDialog({
  open,
  onOpenChange,
  names,
  preset,
}: DashboardEventSendDialogProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const formId = useId()
  const [name, setName] = useState(preset)
  const [email, setEmail] = useState('')
  const [text, setText] = useState('')
  const reading = eventDataOf(text)
  const send = useMutation(
    api.events.send.mutationOptions({
      onSuccess: (receipt) => {
        void queryClient.invalidateQueries(api.events.pathFilter())
        void queryClient.invalidateQueries(api.automations.pathFilter())
        toast.success('Event sent', { description: eventOutcomeText(receipt) })
        onOpenChange(false)
      },
      onError: dashboardFailed('Event not sent'),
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
        frameTitle="Send event"
        onFormSubmit={submit}
        frameActions={
          <>
            <DialogClose asChild>
              <Button type="button" variant="ghost">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" defaultAction disabled={!ready || send.isPending}>
              Send event
            </Button>
          </>
        }
      >
        <DialogHeader>
          <DialogTitle>Send an event</DialogTitle>
          <DialogDescription>
            It starts every active automation that listens for it.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor={`${formId}-name`}>Name</Label>
            <Input
              id={`${formId}-name`}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={DASHBOARD_EVENTS_NAME_PLACEHOLDER}
              className={DASHBOARD_EVENTS_CODE_CLASS}
              aria-required
              autoComplete="off"
            />
            {known.length > 0 ? (
              <div role="group" aria-label="Known events" className="flex flex-wrap gap-1.5">
                {known.map((entry) => (
                  <Button
                    key={entry}
                    type="button"
                    variant="outline"
                    size="tiny"
                    className="font-mono"
                    onClick={() => setName(entry)}
                  >
                    {entry}
                  </Button>
                ))}
              </div>
            ) : null}
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`${formId}-email`}>Address</Label>
            <Input
              id={`${formId}-email`}
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={DASHBOARD_EVENTS_EMAIL_PLACEHOLDER}
              aria-required
              autoComplete="off"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`${formId}-data`}>Data</Label>
            <Textarea
              id={`${formId}-data`}
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder={DASHBOARD_EVENTS_DATA_PLACEHOLDER}
              rows={DASHBOARD_EVENTS_DATA_ROWS}
              className={DASHBOARD_EVENTS_CODE_CLASS}
              aria-invalid={reading.problem !== null}
              aria-describedby={`${formId}-data-note ${formId}-data-problem`}
            />
            <p id={`${formId}-data-note`} className={DASHBOARD_EVENTS_NOTE_CLASS}>
              {DASHBOARD_EVENTS_DATA_HINT}
            </p>
            <FieldError
              id={`${formId}-data-problem`}
              message={reading.problem ?? undefined}
              collapse
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
