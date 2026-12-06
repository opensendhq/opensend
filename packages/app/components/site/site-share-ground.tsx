import { BLOG_COVER_ART_CLASS, BLOG_COVER_CELL, BLOG_COVER_FIELD_CLASS } from '@/constants/blog-covers'
import type { SiteShareGroundProps } from '@/types/interfaces/site-share'
import { PixelField } from '@repo/ui/components/pixel-field'
import { PIXEL_PATTERNS } from '@repo/ui/constants/pixel'
import { cn } from '@repo/ui/lib/utils'

export function SiteShareGround({ card, className, children }: SiteShareGroundProps) {
  return (
    <div
      data-share-card={card.id}
      data-tone={card.tone}
      className={cn(BLOG_COVER_ART_CLASS, className)}
    >
      <div aria-hidden className={BLOG_COVER_FIELD_CLASS}>
        <PixelField
          pattern={PIXEL_PATTERNS.CLOUD}
          cell={BLOG_COVER_CELL}
          seed={card.seed}
          alive={false}
        />
      </div>
      {children}
    </div>
  )
}
