import { TEMPLATE_TEXT_CLASS } from '@/constants/templates'
import { templateCodeLoading } from '@/lib/template-code'
import type { TemplateLookProps } from '@/types/interfaces/templates'
import { TextAlignLeft } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { use, useDeferredValue } from 'react'

export function TemplateWords({ template, look }: TemplateLookProps) {
  const code = use(templateCodeLoading(template, useDeferredValue(look), 0))

  return code ? (
    <pre className={TEMPLATE_TEXT_CLASS}>{code.text}</pre>
  ) : (
    <EmptySlot
      framed
      icon={TextAlignLeft}
      title={m['templates.code.failedTitle']()}
      description={m['templates.code.failedLine']()}
    />
  )
}
