import { SiteShareGround } from '@/components/site/site-share-ground'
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
import { ProductLogo } from '@repo/ui/components/product-logo'

export function SiteShareCard({ card, className }: SiteShareCardProps) {
  return (
    <SiteShareGround card={card} className={className}>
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
    </SiteShareGround>
  )
}
