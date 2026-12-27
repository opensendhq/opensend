import { BlogByline } from '@/components/blog/blog-byline'
import { BlogPostArticle } from '@/components/blog/blog-post-article'
import { BlogPostList } from '@/components/blog/blog-post-list'
import { BlogShare } from '@/components/blog/blog-share'
import { BlogTagList } from '@/components/blog/blog-tag-list'
import { HomepageFrame } from '@/components/homepage/homepage-frame'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteLoading } from '@/components/site/site-loading'
import { SiteNotFound } from '@/components/site/site-not-found'
import { SitePage } from '@/components/site/site-page'
import { SiteProgress } from '@/components/site/site-progress'
import { BLOG_TITLE_CLASS } from '@/constants/blog'
import { HOMEPAGE_INSET_CLASS, HOMEPAGE_LEDE_CLASS } from '@/constants/homepage'
import { blogPostOf, blogPostsNear, blogTopicFor, blogTopicPath } from '@/lib/blog'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Breadcrumbs } from '@repo/ui/components/breadcrumbs'
import { Reveal } from '@repo/ui/components/reveal'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'
import { Suspense, useRef } from 'react'
import { useParams } from 'react-router'

export function BlogPostPage() {
  const { post: slug } = useParams()
  const post = blogPostOf(slug)
  const article = useRef<HTMLElement>(null)

  if (!post) return <SiteNotFound />

  const topic = blogTopicFor(post)
  const near = blogPostsNear(post)

  return (
    <HomepageFrame>
      <SiteProgress target={article} />
      <SitePage tone={FEATURE_TONES.NEUTRAL} related={false}>
        <HomepageSection>
          <div className={cn(HOMEPAGE_INSET_CLASS, 'py-10 lg:py-16')}>
            <Reveal when="load" className="flex items-center justify-between gap-6">
              <Breadcrumbs
                ancestors
                aria-label={m['blog.crumbs']()}
                items={[
                  { id: 'blog', label: m['blog.label'](), href: APP_PATHS.BLOG },
                  {
                    id: topic.id,
                    label: topic.label(),
                    href: blogTopicPath(topic),
                    icon: topic.icon,
                  },
                ]}
              />
              <BlogShare post={post} className="-mr-2 shrink-0 max-sm:hidden" />
            </Reveal>
            <Reveal
              when="load"
              as="h1"
              delay={0.06}
              className={cn(BLOG_TITLE_CLASS, 'mt-8 max-w-[24ch]')}
            >
              {post.title}
            </Reveal>
            <Reveal
              when="load"
              as="p"
              delay={0.12}
              className={cn(HOMEPAGE_LEDE_CLASS, 'mt-5 max-w-[62ch] text-pretty')}
            >
              {post.description}
            </Reveal>
            <Reveal
              when="load"
              delay={0.18}
              className="mt-7 grid gap-5"
            >
              <BlogTagList post={post} />
              <BlogShare post={post} className="sm:hidden" />
            </Reveal>
            <Reveal when="load" delay={0.24} className="mt-8 border-t pt-6 xl:hidden">
              <BlogByline post={post} />
            </Reveal>
          </div>
        </HomepageSection>
        <Suspense fallback={<SiteLoading />}>
          <BlogPostArticle key={post.slug} head={post} article={article} />
        </Suspense>
        {near.length > 0 ? <BlogPostList posts={near} heading={m['blog.more']()} /> : null}
      </SitePage>
    </HomepageFrame>
  )
}
