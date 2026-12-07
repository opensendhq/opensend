import { DashboardCreateFieldRow } from '@/components/dashboard/dashboard-create-field'
import {
  DASHBOARD_CREATE_CANCEL,
  DASHBOARD_FIELD_KINDS,
  DASHBOARD_FIELD_NONE,
  DASHBOARD_MORE_FIELDS_LABEL,
} from '@/constants/dashboard-lists'
import type {
  DashboardCreateDialogProps,
  DashboardCreateField,
} from '@/types/interfaces/dashboard-lists'
import type { DashboardCreateFiles, DashboardCreateValues } from '@/types/types/dashboard-lists'
import { CaretDown } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@repo/ui/components/collapsible'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import { useResetOnOpen } from '@repo/ui/hooks/use-reset-on-open'
import { useId, useState } from 'react'

export function DashboardCreateDialog({
  open,
  onOpenChange,
  title,
  description,
  fields,
  submitLabel,
  onCreate,
}: DashboardCreateDialogProps) {
  const formId = useId()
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

  const rowOf = (field: DashboardCreateField) => (
    <DashboardCreateFieldRow
      key={field.id}
      field={{ ...field, required: needed(field) }}
      inputId={`${formId}-${field.id}`}
      value={valueOf(field)}
      files={files[field.id] ?? []}
      onChange={(value) => setValues((current) => ({ ...current, [field.id]: value }))}
      onFiles={(next) => setFiles((current) => ({ ...current, [field.id]: next }))}
    />
  )
  const more = fields.filter((field) => field.more)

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
        <div className="grid gap-4">
          {fields.filter((field) => !field.more).map(rowOf)}
          {more.length > 0 ? (
            <Collapsible className="grid gap-4">
              <CollapsibleTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  data-demo="more-fields"
                  className="group justify-self-start"
                >
                  <CaretDown className="transition-hover group-data-[state=open]:rotate-180" />
                  {DASHBOARD_MORE_FIELDS_LABEL}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="grid gap-4">{more.map(rowOf)}</div>
              </CollapsibleContent>
            </Collapsible>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  )
}
