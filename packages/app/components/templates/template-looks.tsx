import { siteTemplateLooks, templateLookLabel } from '@/lib/templates'
import type { TemplateLooksProps } from '@/types/interfaces/templates'
import { m } from '@repo/messages/paraglide/messages'
import { ChoiceChips } from '@repo/ui/components/choice-chips'

export function TemplateLooks({ look, onLookChange }: TemplateLooksProps) {
  return (
    <ChoiceChips
      aria-label={m['templates.look']()}
      value={look}
      onValueChange={onLookChange}
      options={siteTemplateLooks().map((entry) => ({
        value: entry,
        label: templateLookLabel(entry),
      }))}
    />
  )
}
