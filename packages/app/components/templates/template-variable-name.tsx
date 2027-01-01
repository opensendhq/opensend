import { TEMPLATE_VARIABLE_CLASS } from '@/constants/templates'
import type { TemplateVariableNameProps } from '@/types/interfaces/templates'
import { m } from '@repo/messages/paraglide/messages'
import { CopyButton } from '@repo/ui/components/copy-button'
import { COPY_REVEAL_GROUP_CLASS } from '@repo/ui/constants/ui'
import { cn } from '@repo/ui/lib/utils'

export function TemplateVariableName({ name }: TemplateVariableNameProps) {
  return (
    <span className={cn(COPY_REVEAL_GROUP_CLASS, TEMPLATE_VARIABLE_CLASS)}>
      <span className="min-w-0 [overflow-wrap:anywhere]">{name}</span>
      <CopyButton value={name} label={m['templates.variableCopy']()} />
    </span>
  )
}
