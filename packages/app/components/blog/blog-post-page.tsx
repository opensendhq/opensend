import { BlogAuthorCard } from '@/components/blog/blog-author-card'
import { BlogByline } from '@/components/blog/blog-byline'
import { BlogCover } from '@/components/blog/blog-cover'
import { BlogPostAside } from '@/components/blog/blog-post-aside'
import { BlogPostList } from '@/components/blog/blog-post-list'
import { BlogReferences } from '@/components/blog/blog-references'
import { BlogShare } from '@/components/blog/blog-share'
import { BlogTldr } from '@/components/blog/blog-tldr'
import { BlogTopicTag } from '@/components/blog/blog-topic-tag'
import { DocsBlocks } from '@/components/docs/docs-blocks'
import { DocsHeading } from '@/components/docs/docs-heading'
import { DocsTocInline } from '@/components/docs/docs-toc-inline'
import { HomepageFrame } from '@/components/homepage/homepage-frame'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteNotFound } from '@/components/site/site-not-found'
import { SitePage } from '@/components/site/site-page'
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
  blogPosts,
  blogTopicFor,
  blogTopicLinks,
  blogTopicsFor,
} from '@/lib/blog'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Breadcrumbs } from '@repo/ui/components/breadcrumbs'
import { ChoiceLinks } from '@repo/ui/components/choice-links'
import { Reveal } from '@repo/ui/components/reveal'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'
import { useParams } from 'react-router'

export function BlogPostPage() {
  const { post: slug } = useParams()
  const post = blogPostOf(slug)

  if (!post) return <SiteNotFound />

  const author = blogAuthorFor(post)
  const others = blogPosts().filter((other) => other.slug !== post.slug)
  const anchors = [
    { id: BLOG_TLDR_ID, label: m['blog.tldr']() },
    ...blogAnchors(post),
    ...(post.references.length > 0
      ? [{ id: BLOG_REFERENCES_ID, label: m['blog.references']() }]
      : []),
  ]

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
            <Reveal when="load" delay={0.04} className="mt-8">
              <BlogTopicTag topic={blogTopicFor(post)} />
            </Reveal>
            <Reveal
              when="load"
              as="h1"
              delay={0.08}
              className={cn(BLOG_TITLE_CLASS, 'mt-6 max-w-[24ch]')}
            >
              {post.title()}
            </Reveal>
            <Reveal
              when="load"
              as="p"
              delay={0.14}
              className={cn(HOMEPAGE_LEDE_CLASS, 'mt-5 max-w-[62ch] text-pretty')}
            >
              {post.description()}
            </Reveal>
            <Reveal
              when="load"
              delay={0.2}
              className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 xl:hidden"
            >
              <BlogByline post={post} />
              <BlogShare post={post} />
            </Reveal>
          </div>
        </HomepageSection>
        <HomepageSection className="xl:grid xl:grid-cols-[minmax(0,1fr)_21rem]">
          <article className={cn(HOMEPAGE_INSET_CLASS, 'min-w-0 py-10 lg:py-16')}>
            <div className={cn(BLOG_COLUMN_CLASS, 'ml-0 grid grid-cols-1 gap-12')}>
              <Reveal when="load" delay={0.26}>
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
                  listClassName="gap-2"
                />
                <BlogShare post={post} titled className="xl:hidden" />
              </Reveal>
              <Reveal>
                <BlogAuthorCard author={author} />
              </Reveal>
            </div>
          </article>
          <BlogPostAside post={post} anchors={anchors} />
        </HomepageSection>
        {others.length > 0 ? <BlogPostList posts={others} heading={m['blog.more']()} /> : null}
      </SitePage>
    </HomepageFrame>
  )
}
