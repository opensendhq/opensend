import { BlogAuthorCard } from '@/components/blog/blog-author-card'
import { BlogByline } from '@/components/blog/blog-byline'
import { BlogCover } from '@/components/blog/blog-cover'
import { BlogPostAside } from '@/components/blog/blog-post-aside'
import { BlogPostList } from '@/components/blog/blog-post-list'
import { BlogReferences } from '@/components/blog/blog-references'
import { BlogShare } from '@/components/blog/blog-share'
import { BlogTagList } from '@/components/blog/blog-tag-list'
import { BlogTldr } from '@/components/blog/blog-tldr'
import { DocsBlocks } from '@/components/docs/docs-blocks'
import { DocsHeading } from '@/components/docs/docs-heading'
import { DocsTocInline } from '@/components/docs/docs-toc-inline'
import { HomepageFrame } from '@/components/homepage/homepage-frame'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteNotFound } from '@/components/site/site-not-found'
import { SitePage } from '@/components/site/site-page'
import { SiteProgress } from '@/components/site/site-progress'
import {
  BLOG_COLUMN_CLASS,
  BLOG_REFERENCES_ID,
  BLOG_TITLE_CLASS,
  BLOG_TLDR_ID,
} from '@/constants/blog'
import { DOCS_SECTION_CLASS } from '@/constants/docs'
import { HOMEPAGE_INSET_CLASS, HOMEPAGE_LEDE_CLASS } from '@/constants/homepage'
import {
  blogAnchors,
  blogAuthorFor,
  blogPostOf,
  blogPostsNear,
  blogTopicFor,
  blogTopicLinks,
  blogTopicPath,
  blogTopicsFor,
} from '@/lib/blog'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Breadcrumbs } from '@repo/ui/components/breadcrumbs'
import { ChoiceLinks } from '@repo/ui/components/choice-links'
import { Reveal } from '@repo/ui/components/reveal'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'
import { useRef } from 'react'
import { useParams } from 'react-router'

export function BlogPostPage() {
  const { post: slug } = useParams()
  const post = blogPostOf(slug)
  const article = useRef<HTMLElement>(null)

  if (!post) return <SiteNotFound />

  const author = blogAuthorFor(post)
  const topic = blogTopicFor(post)
  const near = blogPostsNear(post)
  const anchors = [
    { id: BLOG_TLDR_ID, label: m['blog.tldr']() },
    ...blogAnchors(post),
    ...(post.references.length > 0
      ? [{ id: BLOG_REFERENCES_ID, label: m['blog.references']() }]
      : []),
  ]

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
              {post.title()}
            </Reveal>
            <Reveal
              when="load"
              as="p"
              delay={0.12}
              className={cn(HOMEPAGE_LEDE_CLASS, 'mt-5 max-w-[62ch] text-pretty')}
            >
              {post.description()}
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
        <HomepageSection className="xl:grid xl:grid-cols-[minmax(0,1fr)_21rem]">
          <article
            ref={article}
            className={cn(HOMEPAGE_INSET_CLASS, 'min-w-0 py-10 lg:py-16')}
          >
            <div className={cn(BLOG_COLUMN_CLASS, 'ml-0 grid grid-cols-1 gap-12')}>
              <Reveal when="load" delay={0.24}>
                <BlogCover post={post} lead />
              </Reveal>
              <Reveal>
                <BlogTldr points={post.tldr()} links={post.links} />
                <DocsTocInline anchors={anchors} />
              </Reveal>
              {post.sections().map((section) => (
                <Reveal as="section" key={section.id} className={DOCS_SECTION_CLASS}>
                  <DocsHeading id={section.id}>{section.title}</DocsHeading>
                  <DocsBlocks blocks={section.blocks} links={post.links} />
                </Reveal>
              ))}
              <Reveal>
                <BlogReferences references={post.references} />
              </Reveal>
              <Reveal className="flex flex-wrap items-start justify-between gap-x-10 gap-y-7 border-t pt-8">
                <ChoiceLinks
                  title={m['blog.topicsLabel']()}
                  rel="tag"
                  items={blogTopicLinks(blogTopicsFor(post))}
                />
                <BlogShare post={post} stacked />
              </Reveal>
              <Reveal>
                <BlogAuthorCard author={author} />
              </Reveal>
            </div>
          </article>
          <BlogPostAside post={post} anchors={anchors} />
        </HomepageSection>
        {near.length > 0 ? <BlogPostList posts={near} heading={m['blog.more']()} /> : null}
      </SitePage>
    </HomepageFrame>
  )
}
