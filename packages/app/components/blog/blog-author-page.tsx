import { BlogAuthorLinks } from '@/components/blog/blog-author-links'
import { BlogAuthorPhoto } from '@/components/blog/blog-author-photo'
import { BlogPostList } from '@/components/blog/blog-post-list'
import { HomepageFrame } from '@/components/homepage/homepage-frame'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteNotFound } from '@/components/site/site-not-found'
import { SitePage } from '@/components/site/site-page'
import { BLOG_TITLE_CLASS } from '@/constants/blog'
import { HOMEPAGE_INSET_CLASS, HOMEPAGE_LEDE_CLASS } from '@/constants/homepage'
import { blogAuthorOf, blogPostsBy } from '@/lib/blog'
import { UserCircle } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Breadcrumbs } from '@repo/ui/components/breadcrumbs'
import { Reveal } from '@repo/ui/components/reveal'
import { ToneTag } from '@repo/ui/components/tone-tag'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'
import { useParams } from 'react-router'

export function BlogAuthorPage() {
  const { author: id } = useParams()
  const author = blogAuthorOf(id)

  if (!author) return <SiteNotFound />

  const posts = blogPostsBy(author)

  return (
    <HomepageFrame>
      <SitePage tone={FEATURE_TONES.NEUTRAL} related={false}>
        <HomepageSection>
          <div className={cn(HOMEPAGE_INSET_CLASS, 'py-10 lg:py-16')}>
            <Reveal when="load">
              <Breadcrumbs
                ancestors
                aria-label={m['blog.crumbs']()}
                items={[{ id: 'blog', label: m['blog.label'](), href: APP_PATHS.BLOG }]}
              />
            </Reveal>
            <div className="mt-8 flex flex-col gap-8 sm:flex-row sm:items-start sm:gap-10">
              <Reveal when="load" from="still" delay={0.04} className="shrink-0">
                <BlogAuthorPhoto author={author} className="size-24 sm:size-28" />
              </Reveal>
              <div className="min-w-0">
                <Reveal when="load" delay={0.06}>
                  <ToneTag icon={UserCircle}>{m['blog.authorLabel']()}</ToneTag>
                </Reveal>
                <Reveal when="load" as="h1" delay={0.1} className={cn(BLOG_TITLE_CLASS, 'mt-5')}>
                  {author.name}
                </Reveal>
                {author.role ? (
                  <Reveal
                    when="load"
                    as="p"
                    delay={0.14}
                    className="text-foreground mt-3 text-base font-medium"
                  >
                    {author.role()}
                  </Reveal>
                ) : null}
                <Reveal when="load" delay={0.16} className="mt-5 grid max-w-[62ch] gap-4">
                  {author.bio().map((line) => (
                    <p key={line} className={cn(HOMEPAGE_LEDE_CLASS, 'text-pretty')}>
                      {line}
                    </p>
                  ))}
                </Reveal>
                <Reveal when="load" delay={0.22} className="mt-6">
                  <BlogAuthorLinks author={author} className="-ml-2" />
                </Reveal>
              </div>
            </div>
          </div>
        </HomepageSection>
        {posts.length > 0 ? (
          <BlogPostList posts={posts} heading={m['blog.authorPosts']({ name: author.name })} />
        ) : null}
      </SitePage>
    </HomepageFrame>
  )
}
