import { HOMEPAGE_INSET_CLASS, HOMEPAGE_LEDE_CLASS } from '@/constants/homepage'
import { SiteBlogChangelog } from '@/components/site/pages/site-blog-changelog'
import { ClockCounterClockwise, Newspaper, Rss } from '@phosphor-icons/react'
import { PIXEL_PATTERNS, PIXEL_STRIP_CELL } from '@repo/ui/constants/pixel'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { HomepageFrame } from '@/components/homepage/homepage-frame'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { BlogPostList } from '@/components/blog/blog-post-list'
import { PixelField } from '@repo/ui/components/pixel-field'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { ToneTag } from '@repo/ui/components/tone-tag'
import { SitePage } from '@/components/site/site-page'
import { SiteBand } from '@/components/site/site-band'
import { m } from '@repo/messages/paraglide/messages'
import { SITE_DISPLAY_CLASS } from '@/constants/site'
import { SITE_FEEDS } from '@repo/ui/constants/urls'
import { Reveal } from '@repo/ui/components/reveal'
import { Button } from '@repo/ui/components/button'
import { cn } from '@repo/ui/lib/utils'
import { blogPosts } from '@/lib/blog'

export function BlogIndexPage() {
  const posts = blogPosts()

  return (
    <HomepageFrame>
      <SitePage tone={FEATURE_TONES.NEUTRAL} related={false}>
        <HomepageSection className="relative isolate overflow-hidden">
          <div aria-hidden className="text-tone absolute inset-0 -z-10 max-md:opacity-30">
            <PixelField pattern={PIXEL_PATTERNS.HERO} cell={PIXEL_STRIP_CELL} alive />
          </div>
          <div className={cn(HOMEPAGE_INSET_CLASS, 'py-16 lg:py-24')}>
            <Reveal when="load" className="flex flex-wrap items-center gap-3">
              <ToneTag icon={Newspaper}>{m['blog.label']()}</ToneTag>
            </Reveal>
            <Reveal
              when="load"
              as="h1"
              delay={0.06}
              className={cn(SITE_DISPLAY_CLASS, 'mt-7 max-w-[18ch] text-balance')}
            >
              {m['blog.heroLead']()}
            </Reveal>
            <Reveal
              when="load"
              as="p"
              delay={0.12}
              className={cn(HOMEPAGE_LEDE_CLASS, 'mt-6 max-w-[48ch] text-pretty')}
            >
              {m['blog.heroRest']({ product: PRODUCT_NAME })}
            </Reveal>
            {SITE_FEEDS ? (
              <Reveal when="load" delay={0.18} className="mt-9 flex flex-wrap gap-3">
                <Button asChild variant="outline">
                  <a href={APP_PATHS.BLOG_FEED} className="no-underline">
                    <Rss />
                    {m['blog.feed']()}
                  </a>
                </Button>
              </Reveal>
            ) : null}
          </div>
        </HomepageSection>
        {posts.length > 0 ? (
          <BlogPostList posts={posts} heading={m['blog.posts']()} />
        ) : (
          <HomepageSection>
            <div className={cn(HOMEPAGE_INSET_CLASS, 'py-12')}>
              <EmptySlot
                framed
                icon={Newspaper}
                title={m['blog.emptyTitle']()}
                description={m['blog.emptyLine']()}
              />
            </div>
          </HomepageSection>
        )}
        <SiteBand
          icon={ClockCounterClockwise}
          label={m['site.blog.logLabel']()}
          lead={m['site.blog.logLead']()}
          rest={m['site.blog.logRest']()}
        >
          <SiteBlogChangelog />
        </SiteBand>
      </SitePage>
    </HomepageFrame>
  )
}
