import { TEMPLATE_THUMB_HEIGHT, TEMPLATE_THUMB_IMAGE_CLASS, TEMPLATE_THUMB_WIDTH } from '@/constants/templates'
import { templateCategoryLabel, templatePath, templateThumbPath } from '@/lib/templates'
import type { TemplateCardProps } from '@/types/interfaces/templates'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { ThumbCard } from '@repo/ui/components/thumb-card'
import { EMAIL_THUMB_SHEET_CLASS } from '@repo/ui/constants/email-thumb'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'

export function TemplateCard({ template }: TemplateCardProps) {
  return (
    <ThumbCard
      title={template.name}
      detail={template.description}
      href={templatePath(template)}
      meta={
        <Badge variant={TIMELINE_TONES.NEUTRAL}>{templateCategoryLabel(template.category)}</Badge>
      }
    >
      <div className={EMAIL_THUMB_SHEET_CLASS}>
        <img
          src={templateThumbPath(template)}
          alt={m['templates.thumbAlt']({ name: template.name })}
          width={TEMPLATE_THUMB_WIDTH}
          height={TEMPLATE_THUMB_HEIGHT}
          loading="lazy"
          decoding="async"
          className={TEMPLATE_THUMB_IMAGE_CLASS}
        />
      </div>
    </ThumbCard>
  )
}
