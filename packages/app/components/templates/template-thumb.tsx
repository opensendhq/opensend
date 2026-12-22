import {
  TEMPLATE_THUMB_HEIGHT,
  TEMPLATE_THUMB_IMAGE_CLASS,
  TEMPLATE_THUMB_WIDTH,
} from '@/constants/templates'
import { templateThumbPathOf } from '@/lib/template-addresses'
import type { TemplateThumbProps } from '@/types/interfaces/templates'
import { m } from '@repo/messages/paraglide/messages'
import { EMAIL_THUMB_SHEET_CLASS } from '@repo/ui/constants/email-thumb'

export function TemplateThumb({ id, name }: TemplateThumbProps) {
  return (
    <div className={EMAIL_THUMB_SHEET_CLASS}>
      <img
        src={templateThumbPathOf(id)}
        alt={m['templates.thumbAlt']({ name })}
        width={TEMPLATE_THUMB_WIDTH}
        height={TEMPLATE_THUMB_HEIGHT}
        loading="lazy"
        decoding="async"
        className={TEMPLATE_THUMB_IMAGE_CLASS}
      />
    </div>
  )
}
