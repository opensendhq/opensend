import type { WebhookCheckerFieldProps } from '@/types/interfaces/site-tool-webhook-signature-checker'
import { Field } from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { Textarea } from '@repo/ui/components/textarea'
import { useId } from 'react'

export function WebhookSignatureCheckerField({
  state,
  field,
  label,
  hint,
  placeholder,
  rows,
}: WebhookCheckerFieldProps) {
  const id = useId()
  const shared = {
    id,
    value: state.texts[field],
    placeholder,
    autoComplete: 'off',
    spellCheck: false,
  }

  return (
    <Field
      label={label}
      hint={hint ? <span className="text-muted-foreground text-xs">{hint}</span> : undefined}
      htmlFor={id}
      collapseError
      className="min-w-0"
    >
      {rows > 1 ? (
        <Textarea
          {...shared}
          rows={rows}
          onChange={(event) => state.setText(field, event.target.value)}
          className="font-mono [overflow-wrap:anywhere] md:pointer-fine:text-xs"
        />
      ) : (
        <Input
          {...shared}
          autoCapitalize="none"
          onChange={(event) => state.setText(field, event.target.value)}
          className="font-code"
        />
      )}
    </Field>
  )
}
