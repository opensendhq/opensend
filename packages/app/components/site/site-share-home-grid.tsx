import { BlogCoverPlate } from '@/components/blog/blog-cover-plate'
import { BlogCoverTile } from '@/components/blog/blog-cover-tile'
import { SiteShareGround } from '@/components/site/site-share-ground'
import { SiteShareSticker } from '@/components/site/site-share-sticker'
import { siteFeaturesTone } from '@/constants/site-features'
import {
  SITE_SHARE_GRID_CLASS,
  SITE_SHARE_GRID_NAME_CLASS,
  SITE_SHARE_GRID_PLATE_CLASS,
  SITE_SHARE_GRID_TILE_CLASS,
  SITE_SHARE_LOGO_PLATE_CLASS,
  SITE_SHARE_PLATFORM_LINKS,
  SITE_SHARE_STICKER_TOP_RIGHT,
} from '@/constants/site-share'
import type { SiteShareCardProps } from '@/types/interfaces/site-share'
import { GithubLogo } from '@phosphor-icons/react'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { ProductLogo } from '@repo/ui/components/product-logo'

export function SiteShareHomeGrid({ card, className }: SiteShareCardProps) {
  return (
    <SiteShareGround card={card} className={className}>
      <BlogCoverPlate className={SITE_SHARE_LOGO_PLATE_CLASS}>
        <ProductLogo label={PRODUCT_NAME} className="h-[46px]" />
      </BlogCoverPlate>
      <SiteShareSticker
        slot={SITE_SHARE_STICKER_TOP_RIGHT}
        icon={GithubLogo}
        label={m['homepage.openSource.name']()}
        value={m['site.share.openValue']()}
      />
      <div className={SITE_SHARE_GRID_CLASS}>
        {SITE_SHARE_PLATFORM_LINKS.map((link) =>
          link.icon ? (
            <BlogCoverPlate key={link.id} className={SITE_SHARE_GRID_PLATE_CLASS}>
              <span data-tone={siteFeaturesTone(link.id)} className="flex">
                <BlogCoverTile icon={link.icon} className={SITE_SHARE_GRID_TILE_CLASS} />
              </span>
              <span className={SITE_SHARE_GRID_NAME_CLASS}>{link.title()}</span>
            </BlogCoverPlate>
          ) : null,
        )}
      </div>
    </SiteShareGround>
  )
}
