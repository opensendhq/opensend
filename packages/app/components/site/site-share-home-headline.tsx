import { BlogCoverTile } from '@/components/blog/blog-cover-tile'
import { SiteShareGround } from '@/components/site/site-share-ground'
import { SiteShareSticker } from '@/components/site/site-share-sticker'
import { siteFeaturesTone } from '@/constants/site-features'
import {
  SITE_SHARE_CHIP_CLASS,
  SITE_SHARE_CHIP_NAME_CLASS,
  SITE_SHARE_CHIP_TILE_CLASS,
  SITE_SHARE_CHIPS_CLASS,
  SITE_SHARE_HEADLINE_PLATE_CLASS,
  SITE_SHARE_HEADLINE_TITLE_CLASS,
  SITE_SHARE_PLATFORM_LINKS,
  SITE_SHARE_STICKER_TOP_RIGHT,
} from '@/constants/site-share'
import type { SiteShareCardProps } from '@/types/interfaces/site-share'
import { GithubLogo } from '@phosphor-icons/react'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { ProductLogo } from '@repo/ui/components/product-logo'

export function SiteShareHomeHeadline({ card, className }: SiteShareCardProps) {
  return (
    <SiteShareGround card={card} className={className}>
      <SiteShareSticker
        slot={SITE_SHARE_STICKER_TOP_RIGHT}
        icon={GithubLogo}
        label={m['homepage.openSource.name']()}
        value={m['site.share.openValue']()}
      />
      <div className={SITE_SHARE_HEADLINE_PLATE_CLASS}>
        <ProductLogo label={PRODUCT_NAME} className="h-[44px] self-start" />
        <p className={SITE_SHARE_HEADLINE_TITLE_CLASS}>{m['homepage.hero.title']()}</p>
        <div className={SITE_SHARE_CHIPS_CLASS}>
          {SITE_SHARE_PLATFORM_LINKS.map((link) =>
            link.icon ? (
              <span
                key={link.id}
                data-tone={siteFeaturesTone(link.id)}
                className={SITE_SHARE_CHIP_CLASS}
              >
                <BlogCoverTile icon={link.icon} className={SITE_SHARE_CHIP_TILE_CLASS} />
                <span className={SITE_SHARE_CHIP_NAME_CLASS}>{link.title()}</span>
              </span>
            ) : null,
          )}
        </div>
      </div>
    </SiteShareGround>
  )
}
