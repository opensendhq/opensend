import { BlogAuthorCard } from '@/components/blog/blog-author-card'
import { BlogByline } from '@/components/blog/blog-byline'
import { BlogCover } from '@/components/blog/blog-cover'
import { BlogPostList } from '@/components/blog/blog-post-list'
import { BlogReferences } from '@/components/blog/blog-references'
import { BlogTldr } from '@/components/blog/blog-tldr'
import { BlogToc } from '@/components/blog/blog-toc'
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
import { blogAnchors, blogAuthorFor, blogPostOf, blogPosts } from '@/lib/blog'
import { Newspaper } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Breadcrumbs } from '@repo/ui/components/breadcrumbs'
import { Reveal } from '@repo/ui/components/reveal'
import { ToneTag } from '@repo/ui/components/tone-tag'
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
              <ToneTag icon={Newspaper}>{post.topic()}</ToneTag>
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
            <Reveal when="load" delay={0.2} className="mt-8">
              <BlogByline post={post} />
            </Reveal>
          </div>
        </HomepageSection>
        <HomepageSection>
          <div className={cn(HOMEPAGE_INSET_CLASS, 'flex gap-12 py-10 lg:py-16')}>
            <article className="min-w-0 flex-1">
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
                <Reveal>
                  <BlogAuthorCard author={author} />
                </Reveal>
              </div>
            </article>
            <BlogToc anchors={anchors} />
          </div>
        </HomepageSection>
        {others.length > 0 ? <BlogPostList posts={others} heading={m['blog.more']()} /> : null}
      </SitePage>
    </HomepageFrame>
  )
}
