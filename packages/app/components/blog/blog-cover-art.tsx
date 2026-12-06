import { BLOG_COVER_VIEWS } from '@/constants/blog-cover-views'
import {
  BLOG_COVER_ART_CLASS,
  BLOG_COVER_CELL,
  BLOG_COVER_FIELD_CLASS,
  BLOG_COVER_NEUTRAL_EDGE,
  BLOG_COVER_SCENE_CLASS,
  BLOG_COVER_STICKER_SLOTS,
} from '@/constants/blog-covers'
import { blogCoverSeed } from '@/lib/blog'
import type { BlogCoverArtProps } from '@/types/interfaces/blog'
import { PixelField } from '@repo/ui/components/pixel-field'
import { Sticker } from '@repo/ui/components/sticker'
import { PIXEL_PATTERNS } from '@repo/ui/constants/pixel'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function BlogCoverArt({ post, className }: BlogCoverArtProps) {
  const { cover } = post
  const Scene = BLOG_COVER_VIEWS[cover.scene]

  return (
    <div
      data-blog-cover={post.slug}
      data-tone={cover.tone}
      style={cover.tone === FEATURE_TONES.NEUTRAL ? BLOG_COVER_NEUTRAL_EDGE : undefined}
      className={cn(BLOG_COVER_ART_CLASS, className)}
    >
      <div aria-hidden className={BLOG_COVER_FIELD_CLASS}>
        <PixelField
          pattern={PIXEL_PATTERNS.CLOUD}
          cell={BLOG_COVER_CELL}
          seed={blogCoverSeed(post)}
          alive={false}
        />
      </div>
      <div className={BLOG_COVER_SCENE_CLASS}>
        <Scene cover={cover} />
      </div>
      {cover.stickers.map((sticker, index) => {
        const slot = BLOG_COVER_STICKER_SLOTS[index]

        return slot ? (
          <span key={sticker.id} className={slot.className}>
            <Sticker icon={sticker.icon} label={sticker.label()} tilt={slot.tilt}>
              {sticker.value()}
            </Sticker>
          </span>
        ) : null
      })}
    </div>
  )
}
