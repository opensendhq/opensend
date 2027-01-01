import type { SesCostCalculatorCountProps } from '@/types/interfaces/site-tool-ses-cost-calculator'
import { m } from '@repo/messages/paraglide/messages'
import { Field } from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { useId } from 'react'

export function SesCostCalculatorCount({ tool, face }: SesCostCalculatorCountProps) {
  const id = useId()
  const unread = tool.unread.includes(face.id)

  return (
    <Field
      label={face.label()}
      hint={
        face.hint ? <span className="text-muted-foreground text-xs">{face.hint()}</span> : undefined
      }
      htmlFor={id}
      error={unread ? m['site.tools.sesCostCalculator.unread']() : undefined}
      errorId={`${id}-problem`}
      collapseError
    >
      <Input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        value={tool.texts[face.id]}
        placeholder={face.placeholder()}
        aria-invalid={unread || undefined}
        aria-describedby={`${id}-problem`}
        onChange={(event) => tool.setText(face.id, event.target.value)}
        className="tabular-nums"
      />
    </Field>
  )
}
