import { TemplateThumb } from '@/components/templates/template-thumb'
import { templateCategoryLabel, templatePath } from '@/lib/templates'
import type { TemplateCardProps } from '@/types/interfaces/templates'
import { Badge } from '@repo/ui/components/badge'
import { ThumbCard } from '@repo/ui/components/thumb-card'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'

export function TemplateCard({ template, brief = false }: TemplateCardProps) {
  return (
    <ThumbCard
      title={template.name}
      detail={brief ? undefined : template.description}
      href={templatePath(template)}
      meta={
        brief ? null : (
          <Badge variant={TIMELINE_TONES.NEUTRAL}>{templateCategoryLabel(template.category)}</Badge>
        )
      }
    >
      <TemplateThumb id={template.id} name={template.name} />
    </ThumbCard>
  )
}
