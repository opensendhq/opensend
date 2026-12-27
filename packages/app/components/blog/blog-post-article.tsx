import { BlogAuthorCard } from '@/components/blog/blog-author-card'
import { BlogCover } from '@/components/blog/blog-cover'
import { BlogPostAside } from '@/components/blog/blog-post-aside'
import { BlogReferences } from '@/components/blog/blog-references'
import { BlogShare } from '@/components/blog/blog-share'
import { BlogTldr } from '@/components/blog/blog-tldr'
import { DocsBlocks } from '@/components/docs/docs-blocks'
import { DocsHeading } from '@/components/docs/docs-heading'
import { DocsTocInline } from '@/components/docs/docs-toc-inline'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { BLOG_COLUMN_CLASS, BLOG_REFERENCES_ID, BLOG_TLDR_ID } from '@/constants/blog'
import { DOCS_SECTION_CLASS } from '@/constants/docs'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { blogAnchors, blogAuthorFor, blogTopicLinks, blogTopicsFor } from '@/lib/blog'
import { blogPostLoading } from '@/lib/blog-post-loading'
import type { BlogPostArticleProps } from '@/types/interfaces/blog'
import { m } from '@repo/messages/paraglide/messages'
import { ChoiceLinks } from '@repo/ui/components/choice-links'
import { Reveal } from '@repo/ui/components/reveal'
import { useKeptPromise } from '@repo/ui/hooks/use-kept-promise'
import { cn } from '@repo/ui/lib/utils'

export function BlogPostArticle({ head, article }: BlogPostArticleProps) {
  const post = useKeptPromise(blogPostLoading(head.slug))
  const anchors = [
    { id: BLOG_TLDR_ID, label: m['blog.tldr']() },
    ...blogAnchors(post),
    ...(post.references.length > 0
      ? [{ id: BLOG_REFERENCES_ID, label: m['blog.references']() }]
      : []),
  ]

  return (
    <HomepageSection className="xl:grid xl:grid-cols-[minmax(0,1fr)_21rem]">
      <article ref={article} className={cn(HOMEPAGE_INSET_CLASS, 'min-w-0 py-10 lg:py-16')}>
        <div className={cn(BLOG_COLUMN_CLASS, 'ml-0 grid grid-cols-1 gap-12')}>
          <Reveal when="load" delay={0.24}>
            <BlogCover post={head} lead />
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
              items={blogTopicLinks(blogTopicsFor(head))}
            />
            <BlogShare post={head} stacked />
          </Reveal>
          <Reveal>
            <BlogAuthorCard author={blogAuthorFor(head)} />
          </Reveal>
        </div>
      </article>
      <BlogPostAside post={head} anchors={anchors} />
    </HomepageSection>
  )
}
