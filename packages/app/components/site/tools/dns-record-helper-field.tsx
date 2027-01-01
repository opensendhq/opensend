import type { DnsRecordHelperFieldProps } from '@/types/interfaces/site-tool-dns-record-helper'
import { DNS_HELPER_PROBLEM_TEXTS } from '@/constants/site-tool-dns-record-helper'
import { Textarea } from '@repo/ui/components/textarea'
import { useId, type ClipboardEvent } from 'react'
import { Input } from '@repo/ui/components/input'
import { Field } from '@repo/ui/components/field'

export function DnsRecordHelperField({
  tool,
  field,
  label,
  placeholder,
  hint,
  long,
  brief,
  row,
  numeric,
}: DnsRecordHelperFieldProps) {
  const id = useId()
  const trouble = tool.reading.troubles[field]
  const shared = {
    id,
    value: tool.texts[field],
    placeholder,
    autoComplete: 'off',
    spellCheck: false,
    'aria-invalid': Boolean(trouble) || undefined,
    'aria-describedby': `${id}-problem`,
    onPaste: row
      ? (event: ClipboardEvent) => {
          if (tool.pasteRow(event.clipboardData.getData('text/plain'))) event.preventDefault()
        }
      : undefined,
  }

  return (
    <Field
      label={label}
      hint={
        hint ? (
          <span className="text-muted-foreground min-w-0 text-xs [overflow-wrap:anywhere]">
            {hint}
          </span>
        ) : undefined
      }
      htmlFor={id}
      error={trouble ? DNS_HELPER_PROBLEM_TEXTS[trouble](tool.reading) : undefined}
      errorId={`${id}-problem`}
      collapseError
      className="min-w-0"
    >
      {long ? (
        <Textarea
          {...shared}
          rows={brief ? 1 : 4}
          size={brief ? 'line' : undefined}
          onChange={(event) => tool.setText(field, event.target.value)}
          className="font-code [overflow-wrap:anywhere]"
        />
      ) : (
        <Input
          {...shared}
          inputMode={numeric ? 'numeric' : undefined}
          autoCapitalize="none"
          onChange={(event) => tool.setText(field, event.target.value)}
          className="font-code"
        />
      )}
    </Field>
  )
}
