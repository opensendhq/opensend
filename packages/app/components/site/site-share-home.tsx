import {
  SHARE_CARD_PLATE_CLASS,
  SITE_SHARE_CELL_CLASS,
  SITE_SHARE_CELL_NAME_CLASS,
  SITE_SHARE_CELL_TILE_CLASS,
  SITE_SHARE_CELLS_CLASS,
  SITE_SHARE_HOME_LOGO_CLASS,
  SITE_SHARE_HOME_TITLE_CLASS,
  SITE_SHARE_PLATFORM_LINKS,
  SITE_SHARE_STICKER_TOP_RIGHT,
} from '@/constants/site-share'
import { SiteShareSticker } from '@/components/site/site-share-sticker'
import type { SiteShareCardProps } from '@/types/interfaces/site-share'
import { SiteShareGround } from '@/components/site/site-share-ground'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { BlogCoverTile } from '@/components/blog/blog-cover-tile'
import { ProductLogo } from '@repo/ui/components/product-logo'
import { siteFeaturesTone } from '@/constants/site-features-tones'
import { m } from '@repo/messages/paraglide/messages'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'

export function SiteShareHome({ card, className }: SiteShareCardProps) {
  return (
    <SiteShareGround card={card} className={className}>
      <SiteShareSticker
        slot={SITE_SHARE_STICKER_TOP_RIGHT}
        icon={BRAND_ICONS.GITHUB}
        label={m['homepage.openSource.name']()}
        value={m['site.share.privacyValue']()}
      />
      <div className={SHARE_CARD_PLATE_CLASS}>
        <ProductLogo label={PRODUCT_NAME} className={SITE_SHARE_HOME_LOGO_CLASS} />
        <p className={SITE_SHARE_HOME_TITLE_CLASS}>{m['homepage.hero.title']()}</p>
        <div className={SITE_SHARE_CELLS_CLASS}>
          {SITE_SHARE_PLATFORM_LINKS.map((link) =>
            link.icon ? (
              <span
                key={link.id}
                data-tone={siteFeaturesTone(link.id)}
                className={SITE_SHARE_CELL_CLASS}
              >
                <BlogCoverTile icon={link.icon} className={SITE_SHARE_CELL_TILE_CLASS} />
                <span className={SITE_SHARE_CELL_NAME_CLASS}>{link.title()}</span>
              </span>
            ) : null,
          )}
        </div>
      </div>
    </SiteShareGround>
  )
}
