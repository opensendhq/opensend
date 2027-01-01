import { TemplateCard } from '@/components/templates/template-card'
import { TEMPLATE_GRID_CLASS } from '@/constants/templates'
import type { TemplateGridProps } from '@/types/interfaces/templates'
import { Reveal } from '@repo/ui/components/reveal'
import { cn } from '@repo/ui/lib/utils'

export function TemplateGrid({ templates, brief = false, className }: TemplateGridProps) {
  return (
    <Reveal as="ul" data-cascade className={cn(TEMPLATE_GRID_CLASS, className)}>
      {templates.map((template) => (
        <li key={template.id} className="min-w-0">
          <TemplateCard template={template} brief={brief} />
        </li>
      ))}
    </Reveal>
  )
}
