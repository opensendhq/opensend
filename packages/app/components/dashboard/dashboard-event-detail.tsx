import {
  DASHBOARD_EVENTS_CODE_CLASS,
  DASHBOARD_EVENTS_FIELDS_HINT,
  DASHBOARD_EVENTS_FIELDS_PLACEHOLDER,
  DASHBOARD_EVENTS_FIELD_ROWS,
  DASHBOARD_EVENTS_NOTE_CLASS,
  DASHBOARD_EVENTS_RECEIPT_COLUMNS,
  DASHBOARD_EVENTS_RECEIPT_EMPTY,
} from '@/constants/dashboard-events'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import type { DashboardEventDetailProps } from '@/types/interfaces/dashboard-events'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { eventSchemaLines, eventSchemaOf } from '@/lib/dashboard-events'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { DataTable } from '@repo/ui/components/data-table'
import { FieldError } from '@repo/ui/components/field'
import { Textarea } from '@repo/ui/components/textarea'
import { eventReceiptRowOf } from '@/lib/dashboard-rows'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { PaperPlaneTilt } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { Label } from '@repo/ui/components/label'
import { toast } from '@repo/ui/lib/toast'
import { useId, useState } from 'react'

export function DashboardEventDetail({ event, onClose, onSend }: DashboardEventDetailProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const formId = useId()
  const [text, setText] = useState('')
  const [seen, setSeen] = useState('')
  const detail = useQuery(
    api.events.get.queryOptions(
      { id: event?.id ?? '' },
      { enabled: event !== null, refetchInterval: DASHBOARD_LIVE_MS.STEADY },
    ),
  )
  const save = useMutation(
    api.events.update.mutationOptions({
      onSuccess: (saved) => {
        void queryClient.invalidateQueries(api.events.pathFilter())
        toast.success('Event saved', {
          description: saved.schema
            ? 'Its data is checked against these fields from now on.'
            : 'It takes any data from now on.',
        })
      },
      onError: dashboardFailed('Event not saved'),
    }),
  )

  const loaded = event !== null && detail.data?.id === event.id ? detail.data : undefined
  const kept = loaded ? eventSchemaLines(loaded.schema) : ''
  const stamp = loaded ? `${loaded.id}\n${kept}` : ''
  if (stamp !== seen) {
    setSeen(stamp)
    setText(kept)
  }

  const reading = eventSchemaOf(text)
  const changed = reading.problem === null && eventSchemaLines(reading.schema) !== kept
  const ready = loaded !== undefined && changed && !save.isPending

  const submit = () => {
    if (!ready || !loaded) return
    save.mutate({ id: loaded.id, schema: reading.schema })
  }

  return (
    <Dialog
      open={event !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent
        frameTitle="Event"
        className="sm:max-w-2xl"
        onFormSubmit={submit}
        frameActions={
          <>
            <DialogClose asChild>
              <Button type="button" variant="ghost">
                Close
              </Button>
            </DialogClose>
            <Button
              type="button"
              variant="outline"
              disabled={event === null}
              onClick={() => {
                if (event) onSend(event.name)
              }}
            >
              <PaperPlaneTilt />
              Send this event
            </Button>
            <Button type="submit" defaultAction disabled={!ready}>
              Save fields
            </Button>
          </>
        }
      >
        <DialogHeader>
          <DialogTitle className="font-mono">{event?.name ?? ''}</DialogTitle>
          <DialogDescription>Its fields and the latest times it was sent.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-6">
          <div className="grid gap-2">
            <Label htmlFor={`${formId}-fields`}>Fields</Label>
            <Textarea
              id={`${formId}-fields`}
              value={text}
              onChange={(change) => setText(change.target.value)}
              placeholder={DASHBOARD_EVENTS_FIELDS_PLACEHOLDER}
              rows={DASHBOARD_EVENTS_FIELD_ROWS}
              className={DASHBOARD_EVENTS_CODE_CLASS}
              disabled={loaded === undefined}
              aria-invalid={reading.problem !== null}
              aria-describedby={`${formId}-fields-note ${formId}-fields-problem`}
            />
            <p id={`${formId}-fields-note`} className={DASHBOARD_EVENTS_NOTE_CLASS}>
              {DASHBOARD_EVENTS_FIELDS_HINT}
            </p>
            <FieldError
              id={`${formId}-fields-problem`}
              message={reading.problem ?? undefined}
              collapse
            />
          </div>
          <div>
            <SectionHeading title="Latest" />
            <DataTable
              items={loaded?.recent.map(eventReceiptRowOf)}
              columns={DASHBOARD_EVENTS_RECEIPT_COLUMNS}
              itemKey={(row) => row.id}
              isLoading={detail.isPending}
              isError={detail.isError}
              onRetry={() => void detail.refetch()}
              empty={DASHBOARD_EVENTS_RECEIPT_EMPTY}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
