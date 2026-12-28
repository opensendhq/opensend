import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import { DASHBOARD_LABEL_COLORS, DASHBOARD_LABEL_NAME_MAX } from '@repo/api/constants/dashboard-inboxes'
import type { DashboardLabelDialogProps } from '@/types/interfaces/dashboard-inboxes'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { DASHBOARD_CREATE_CANCEL } from '@/constants/dashboard-lists'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useResetOnOpen } from '@repo/ui/hooks/use-reset-on-open'
import { labelSwatchesOf, labelTaken, nextLabelColor } from '@/lib/dashboard-labels'
import { ColorSwatch } from '@repo/ui/components/color-swatch'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { FieldError } from '@repo/ui/components/field'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Input } from '@repo/ui/components/input'
import { Label } from '@repo/ui/components/label'
import { toast } from '@repo/ui/lib/toast'
import { useId, useState } from 'react'

export function DashboardLabelDialog({
  inboxId,
  labels,
  label,
  open,
  onOpenChange,
  onSaved,
  onCloseAutoFocus,
}: DashboardLabelDialogProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const formId = useId()
  const [name, setName] = useState('')
  const [color, setColor] = useState('')
  useResetOnOpen(open, () => {
    setName(label?.name ?? '')
    setColor(label?.color ?? nextLabelColor(labels))
  })

  const done = () => {
    void queryClient.invalidateQueries(api.inboxes.pathFilter())
    void queryClient.invalidateQueries(api.threads.pathFilter())
    onOpenChange(false)
  }
  const create = useMutation(
    api.labels.create.mutationOptions({
      onSuccess: (saved) => {
        done()
        onSaved?.(saved)
        toast.success(m['dashboard.inbox.labelCreated'](), {
          description: m['dashboard.inbox.labelCreatedLine']({ name: saved.name }),
        })
      },
      onError: dashboardFailed(m['dashboard.inbox.labelNotCreated']()),
    }),
  )
  const update = useMutation(
    api.labels.update.mutationOptions({
      onSuccess: (saved) => {
        done()
        onSaved?.(saved)
        toast.success(m['dashboard.inbox.labelChanged'](), {
          description: m['dashboard.inbox.labelChangedLine']({ name: saved.name }),
        })
      },
      onError: dashboardFailed(m['dashboard.inbox.labelNotChanged']()),
    }),
  )

  const typed = name.trim()
  const taken = labelTaken(labels, typed, label?.id)
  const busy = create.isPending || update.isPending
  const ready = typed !== '' && !taken && !busy
  const errorId = `${formId}-error`
  const title = label ? m['dashboard.inbox.editLabel']() : m['dashboard.inbox.newLabel']()

  const submit = () => {
    if (!ready) return
    if (label) update.mutate({ id: inboxId, label: label.id, name: typed, color })
    else create.mutate({ id: inboxId, name: typed, color })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        frameTitle={title}
        onFormSubmit={submit}
        onCloseAutoFocus={onCloseAutoFocus}
        frameActions={
          <>
            <DialogClose asChild>
              <Button type="button" variant="ghost">
                {DASHBOARD_CREATE_CANCEL()}
              </Button>
            </DialogClose>
            <Button type="submit" defaultAction data-demo="create-submit" disabled={!ready}>
              {label ? m['common.actions.save']() : m['dashboard.inbox.createLabel']()}
            </Button>
          </>
        }
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{m['dashboard.inbox.labelLine']()}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor={`${formId}-name`}>{m['dashboard.inbox.labelName']()}</Label>
            <Input
              id={`${formId}-name`}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={m['dashboard.inbox.labelNamePlaceholder']()}
              maxLength={DASHBOARD_LABEL_NAME_MAX}
              aria-required
              aria-invalid={taken || undefined}
              aria-describedby={taken ? errorId : undefined}
              autoComplete="off"
            />
            <FieldError
              id={errorId}
              collapse
              message={taken ? m['errors.dashboard.labelTaken']() : undefined}
            />
          </div>
          <div className="grid gap-2">
            <span id={`${formId}-color`} className="text-sm font-medium">
              {m['dashboard.inbox.labelColor']()}
            </span>
            <div
              role="group"
              aria-labelledby={`${formId}-color`}
              className="flex flex-wrap items-center gap-2"
            >
              {labelSwatchesOf(DASHBOARD_LABEL_COLORS, label?.color).map((swatch) => (
                <ColorSwatch
                  key={swatch}
                  color={swatch}
                  selected={swatch === color}
                  onSelect={() => setColor(swatch)}
                />
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
