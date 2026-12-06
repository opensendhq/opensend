import { BlogCoverPlate } from '@/components/blog/blog-cover-plate'
import { BlogCoverTile } from '@/components/blog/blog-cover-tile'
import { SiteShareGround } from '@/components/site/site-share-ground'
import { SiteShareSticker } from '@/components/site/site-share-sticker'
import { BLOG_COVER_BAR_CLASS } from '@/constants/blog-covers'
import { siteFeaturesTone } from '@/constants/site-features'
import {
  SITE_SHARE_CONSOLE_BAR_CLASS,
  SITE_SHARE_CONSOLE_CLASS,
  SITE_SHARE_CONSOLE_MAIN_CLASS,
  SITE_SHARE_CONSOLE_NAME_CLASS,
  SITE_SHARE_CONSOLE_ROW_ACTIVE_CLASS,
  SITE_SHARE_CONSOLE_ROW_CLASS,
  SITE_SHARE_CONSOLE_SIDE_CLASS,
  SITE_SHARE_CONSOLE_TILE_CLASS,
  SITE_SHARE_MAIL_CLASS,
  SITE_SHARE_PLATFORM_LINKS,
  SITE_SHARE_STICKER_TOP_LEFT,
  SITE_SHARE_STICKER_TOP_RIGHT,
} from '@/constants/site-share'
import type { SiteShareCardProps } from '@/types/interfaces/site-share'
import { Database, GithubLogo } from '@phosphor-icons/react'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { ProductLogo } from '@repo/ui/components/product-logo'
import { cn } from '@repo/ui/lib/utils'

export function SiteShareHomeConsole({ card, className }: SiteShareCardProps) {
  return (
    <SiteShareGround card={card} className={className}>
      <SiteShareSticker
        slot={SITE_SHARE_STICKER_TOP_LEFT}
        icon={GithubLogo}
        label={m['homepage.openSource.name']()}
        value={m['site.share.openValue']()}
      />
      <SiteShareSticker
        slot={SITE_SHARE_STICKER_TOP_RIGHT}
        icon={Database}
        label={m['homepage.openSource.privacyTitle']()}
        value={m['site.share.privacyValue']()}
      />
      <BlogCoverPlate className={SITE_SHARE_CONSOLE_CLASS}>
        <div className={SITE_SHARE_CONSOLE_BAR_CLASS}>
          <ProductLogo label={PRODUCT_NAME} className="h-[38px]" />
          <span className="bg-gray-4 h-[16px] w-[220px] rounded-[5px]" />
        </div>
        <div className="flex">
          <div className={SITE_SHARE_CONSOLE_SIDE_CLASS}>
            {SITE_SHARE_PLATFORM_LINKS.map((link, index) =>
              link.icon ? (
                <span
                  key={link.id}
                  data-tone={siteFeaturesTone(link.id)}
                  className={cn(
                    SITE_SHARE_CONSOLE_ROW_CLASS,
                    index === 0 && SITE_SHARE_CONSOLE_ROW_ACTIVE_CLASS,
                  )}
                >
                  <BlogCoverTile icon={link.icon} className={SITE_SHARE_CONSOLE_TILE_CLASS} />
                  <span className={SITE_SHARE_CONSOLE_NAME_CLASS}>{link.title()}</span>
                </span>
              ) : null,
            )}
          </div>
          <div className={SITE_SHARE_CONSOLE_MAIN_CLASS}>
            <div className={SITE_SHARE_MAIL_CLASS}>
              <span className={cn(BLOG_COVER_BAR_CLASS, 'bg-tone w-[110px]')} />
              <span className={cn(BLOG_COVER_BAR_CLASS, 'bg-gray-7 h-[26px] w-[330px]')} />
              <span className={cn(BLOG_COVER_BAR_CLASS, 'bg-gray-4 w-full')} />
              <span className={cn(BLOG_COVER_BAR_CLASS, 'bg-gray-4 w-[78%]')} />
              <span className={cn(BLOG_COVER_BAR_CLASS, 'bg-gray-4 w-[64%]')} />
              <span className="bg-tone mt-2 h-[46px] w-[180px] rounded-[10px]" />
            </div>
          </div>
        </div>
      </BlogCoverPlate>
    </SiteShareGround>
  )
}
