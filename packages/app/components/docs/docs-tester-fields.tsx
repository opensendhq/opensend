import { DOCS_FIELD_LABEL_CLASS } from '@/constants/docs'
import {
  DOCS_TESTER_ANY,
  DOCS_TESTER_BOOLEAN_TYPE,
  DOCS_TESTER_BOOLEAN_VALUES,
  DOCS_TESTER_PLACE_LABELS,
  DOCS_TESTER_SECTION_CLASS,
} from '@/constants/docs-tester'
import type { DocsTesterFieldsProps } from '@/types/interfaces/docs'
import type { DashboardDocsField } from '@repo/api/types/interfaces/dashboard-docs'
import { m } from '@repo/messages/paraglide/messages'
import { Input } from '@repo/ui/components/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select'
import { useId } from 'react'

const choicesOf = (field: DashboardDocsField): string[] | null =>
  field.values ?? (field.type === DOCS_TESTER_BOOLEAN_TYPE ? DOCS_TESTER_BOOLEAN_VALUES : null)

export function DocsTesterFields({
  place,
  fields,
  values,
  samples,
  onChange,
}: DocsTesterFieldsProps) {
  const base = useId()

  return (
    <div className={DOCS_TESTER_SECTION_CLASS}>
      <p className={DOCS_FIELD_LABEL_CLASS}>{DOCS_TESTER_PLACE_LABELS[place]()}</p>
      <div className="grid grid-cols-1 gap-2">
        {fields.map((field) => {
          const id = `${base}-${field.path}`
          const choices = choicesOf(field)

          return (
            <div key={field.path} className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)] items-center gap-3">
              <label htmlFor={id} className="flex min-w-0 items-baseline gap-1.5">
                <code className="text-foreground truncate font-mono text-[13px]">{field.path}</code>
                {field.required ? (
                  <span className="text-warning-text shrink-0 text-xs">
                    {m['docs.fields.required']()}
                  </span>
                ) : null}
              </label>
              {choices ? (
                <Select
                  value={values[field.path] || DOCS_TESTER_ANY}
                  onValueChange={(next) =>
                    onChange(field.path, next === DOCS_TESTER_ANY ? '' : next)
                  }
                >
                  <SelectTrigger id={id} size="sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={DOCS_TESTER_ANY}>{m['docs.tester.any']()}</SelectItem>
                    {choices.map((choice) => (
                      <SelectItem key={choice} value={choice}>
                        {choice}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  id={id}
                  size="sm"
                  value={values[field.path] ?? ''}
                  onChange={(event) => onChange(field.path, event.target.value)}
                  placeholder={samples[field.path] ?? field.type}
                  autoComplete="off"
                  spellCheck={false}
                  className="font-mono"
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
