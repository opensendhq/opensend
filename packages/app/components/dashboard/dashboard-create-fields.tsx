import { DashboardCreateFieldRow } from '@/components/dashboard/dashboard-create-field'
import { DASHBOARD_MORE_FIELDS_LABEL } from '@/constants/dashboard-lists'
import type {
  DashboardCreateField,
  DashboardCreateFieldsProps,
} from '@/types/interfaces/dashboard-lists'
import { CaretDown } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@repo/ui/components/collapsible'
import { Fragment, useId } from 'react'

export function DashboardCreateFields({
  fields,
  valueOf,
  filesOf,
  onChange,
  onFiles,
  moreOpen,
  wrapField,
}: DashboardCreateFieldsProps) {
  const formId = useId()
  const rowOf = (field: DashboardCreateField) => {
    const row = (
      <DashboardCreateFieldRow
        field={field}
        inputId={`${formId}-${field.id}`}
        value={valueOf(field)}
        files={filesOf(field)}
        onChange={(value) => onChange(field, value)}
        onFiles={(next) => onFiles(field, next)}
      />
    )
    return <Fragment key={field.id}>{wrapField ? wrapField(field, row) : row}</Fragment>
  }
  const more = fields.filter((field) => field.more)

  return (
    <div className="grid gap-4" data-demo="create-fields">
      {fields.filter((field) => !field.more).map(rowOf)}
      {more.length > 0 ? (
        <Collapsible className="grid gap-4" defaultOpen={moreOpen}>
          <CollapsibleTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              data-demo="more-fields"
              className="group justify-self-start"
            >
              <CaretDown className="transition-hover group-data-[state=open]:rotate-180" />
              {DASHBOARD_MORE_FIELDS_LABEL()}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="grid gap-4">{more.map(rowOf)}</div>
          </CollapsibleContent>
        </Collapsible>
      ) : null}
    </div>
  )
}
