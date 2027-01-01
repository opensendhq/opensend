import { blogPosts, blogPostsIn, blogPostsTagged, blogTagOf, blogTopicOf } from '@/lib/blog'
import { HomepageHeroSection } from '@/components/homepage/homepage-hero-section'
import { HOMEPAGE_INSET_CLASS, HOMEPAGE_LEDE_CLASS } from '@/constants/homepage'
import { SiteBlogChangelog } from '@/components/site/pages/site-blog-changelog'
import { ClockCounterClockwise, Newspaper, Rss } from '@phosphor-icons/react'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { HomepageFrame } from '@/components/homepage/homepage-frame'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import type { BlogIndexPageProps } from '@/types/interfaces/blog'
import { SiteNotFound } from '@/components/site/site-not-found'
import { BlogPostList } from '@/components/blog/blog-post-list'
import { Breadcrumbs } from '@repo/ui/components/breadcrumbs'
import { BlogTagNav } from '@/components/blog/blog-tag-nav'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { ToneTag } from '@repo/ui/components/tone-tag'
import { SitePage } from '@/components/site/site-page'
import { SiteBand } from '@/components/site/site-band'
import { m } from '@repo/messages/paraglide/messages'
import { SITE_DISPLAY_CLASS } from '@/constants/site'
import { BlogNav } from '@/components/blog/blog-nav'
import { SITE_FEEDS } from '@repo/ui/constants/urls'
import { Reveal } from '@repo/ui/components/reveal'
import { Button } from '@repo/ui/components/button'
import { cn } from '@repo/ui/lib/utils'

export function BlogIndexPage({ topic, tag }: BlogIndexPageProps) {
  const shownTopic = blogTopicOf(topic)
  const shownTag = blogTagOf(tag)
  const shown = shownTopic ?? shownTag

  if ((topic ?? tag) !== undefined && !shown) return <SiteNotFound />

  const posts = shownTopic
    ? blogPostsIn(shownTopic)
    : shownTag
      ? blogPostsTagged(shownTag)
      : blogPosts()
  const heading = shownTopic
    ? m['blog.topicPosts']({ topic: shownTopic.label() })
    : shownTag
      ? m['blog.tagPosts']({ tag: shownTag.label() })
      : m['blog.posts']()

  return (
    <HomepageFrame>
      <SitePage tone={FEATURE_TONES.NEUTRAL} related={false}>
        <HomepageHeroSection>
          <div className={cn(HOMEPAGE_INSET_CLASS, 'py-16 lg:py-24')}>
            {shown ? (
              <Reveal when="load">
                <Breadcrumbs
                  aria-label={m['blog.crumbs']()}
                  items={[
                    { id: 'blog', label: m['blog.label'](), href: APP_PATHS.BLOG },
                    {
                      id: shown.id,
                      label: shown.label(),
                      icon: shown.icon,
                      plain: shown.plain,
                    },
                  ]}
                />
              </Reveal>
            ) : (
              <Reveal when="load">
                <ToneTag icon={Newspaper}>{m['blog.label']()}</ToneTag>
              </Reveal>
            )}
            <Reveal
              when="load"
              as="h1"
              delay={0.06}
              className={cn(SITE_DISPLAY_CLASS, 'mt-7 max-w-[18ch] text-balance')}
            >
              {shown ? shown.title() : m['blog.heroLead']()}
            </Reveal>
            <Reveal
              when="load"
              as="p"
              delay={0.12}
              className={cn(HOMEPAGE_LEDE_CLASS, 'mt-6 max-w-[48ch] text-pretty')}
            >
              {shown ? shown.line() : m['blog.heroRest']({ product: PRODUCT_NAME })}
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
        </HomepageHeroSection>
        {posts.length > 0 ? (
          <>
            <BlogPostList leads posts={posts} heading={heading} aside={<BlogNav />} />
            <HomepageSection className="lg:hidden">
              <BlogTagNav className={cn(HOMEPAGE_INSET_CLASS, 'py-8')} />
            </HomepageSection>
          </>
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
        {shown ? null : (
          <SiteBand
            icon={ClockCounterClockwise}
            label={m['site.blog.logLabel']()}
            lead={m['site.blog.logLead']()}
            rest={m['site.blog.logRest']()}
          >
            <SiteBlogChangelog />
          </SiteBand>
        )}
      </SitePage>
    </HomepageFrame>
  )
}
