import { BLOG_COVER_ART_CLASS, BLOG_COVER_CELL, BLOG_COVER_FIELD_CLASS } from '@/constants/blog-covers'
import {
  SHARE_CARD_BRAND_CLASS,
  SHARE_CARD_LABEL_CLASS,
  SHARE_CARD_LEDE_CLASS,
  SHARE_CARD_LOGO_CLASS,
  SHARE_CARD_PLATE_CLASS,
  SHARE_CARD_TITLE_CLASS,
  SHARE_CARD_TITLE_LONG_CLASS,
  SHARE_CARD_TITLE_LONG_FROM,
} from '@/constants/site-share'
import type { SiteShareCardProps } from '@/types/interfaces/site-share'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { PixelField } from '@repo/ui/components/pixel-field'
import { ProductLogo } from '@repo/ui/components/product-logo'
import { PIXEL_PATTERNS } from '@repo/ui/constants/pixel'
import { cn } from '@repo/ui/lib/utils'

export function SiteShareCard({ card, className }: SiteShareCardProps) {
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
      <div className={SHARE_CARD_PLATE_CLASS}>
        <div className={SHARE_CARD_BRAND_CLASS}>
          <ProductLogo label={PRODUCT_NAME} className={SHARE_CARD_LOGO_CLASS} />
          <span className={SHARE_CARD_LABEL_CLASS}>{card.label}</span>
        </div>
        <p
          className={
            card.title.length > SHARE_CARD_TITLE_LONG_FROM
              ? SHARE_CARD_TITLE_LONG_CLASS
              : SHARE_CARD_TITLE_CLASS
          }
        >
          {card.title}
        </p>
        {card.lede ? <p className={SHARE_CARD_LEDE_CLASS}>{card.lede}</p> : null}
      </div>
    </div>
  )
}
