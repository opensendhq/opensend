import { DashboardCreateFields } from '@/components/dashboard/dashboard-create-fields'
import {
  DASHBOARD_CREATE_CANCEL,
  DASHBOARD_FIELD_KINDS,
  DASHBOARD_FIELD_NONE,
} from '@/constants/dashboard-lists'
import type {
  DashboardCreateDialogProps,
  DashboardCreateField,
} from '@/types/interfaces/dashboard-lists'
import type { DashboardCreateFiles, DashboardCreateValues } from '@/types/types/dashboard-lists'
import { Button } from '@repo/ui/components/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import { useResetOnOpen } from '@repo/ui/hooks/use-reset-on-open'
import { useState } from 'react'

export function DashboardCreateDialog({
  open,
  onOpenChange,
  title,
  description,
  fields,
  submitLabel,
  onCreate,
}: DashboardCreateDialogProps) {
  const [values, setValues] = useState<DashboardCreateValues>({})
  const [files, setFiles] = useState<DashboardCreateFiles>({})
  const [busy, setBusy] = useState(false)

  useResetOnOpen(open, () => {
    setValues({})
    setFiles({})
  })

  const valueOf = (field: DashboardCreateField) =>
    values[field.id] ?? field.initial ?? field.options?.[0]?.value ?? ''
  const filled = (field: DashboardCreateField | undefined) => {
    if (!field) return false
    if (field.kind === DASHBOARD_FIELD_KINDS.FILES) return (files[field.id]?.length ?? 0) > 0
    const value = valueOf(field).trim()
    return value !== '' && value !== DASHBOARD_FIELD_NONE
  }
  const needed = (field: DashboardCreateField) =>
    Boolean(field.required) &&
    !filled(fields.find((other) => other.id === field.optionalWith))
  const ready = fields.every((field) => !needed(field) || filled(field))

  const create = async () => {
    if (!ready || busy) return
    setBusy(true)
    try {
      await onCreate(
        Object.fromEntries(
          fields.map((field) => [field.id, filled(field) ? valueOf(field).trim() : '']),
        ),
        files,
      )
      onOpenChange(false)
    } catch {
      return
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        frameTitle={title}
        onFormSubmit={() => void create()}
        frameActions={
          <>
            <DialogClose asChild>
              <Button type="button" variant="ghost">
                {DASHBOARD_CREATE_CANCEL}
              </Button>
            </DialogClose>
            <Button
              type="submit"
              defaultAction
              data-demo="create-submit"
              disabled={!ready || busy}
            >
              {submitLabel}
            </Button>
          </>
        }
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DashboardCreateFields
          fields={fields.map((field) => ({ ...field, required: needed(field) }))}
          valueOf={valueOf}
          filesOf={(field) => files[field.id] ?? []}
          onChange={(field, value) => setValues((current) => ({ ...current, [field.id]: value }))}
          onFiles={(field, next) => setFiles((current) => ({ ...current, [field.id]: next }))}
        />
      </DialogContent>
    </Dialog>
  )
}
