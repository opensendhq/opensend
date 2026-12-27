import { BlogPostRow } from '@/components/blog/blog-post-row'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { BLOG_ROWS_CLASS } from '@/constants/blog'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import type { BlogPostListProps } from '@/types/interfaces/blog'
import { Reveal } from '@repo/ui/components/reveal'
import { cn } from '@repo/ui/lib/utils'

export function BlogPostList({ posts, heading, aside, leads = false }: BlogPostListProps) {
  const rows = (
    <Reveal as="ul" data-cascade="deep" className={BLOG_ROWS_CLASS}>
      {posts.map((post, index) => (
        <li key={post.slug} className="bg-background grid">
          <BlogPostRow post={post} early={leads && index === 0} />
        </li>
      ))}
    </Reveal>
  )

  if (aside) {
    return (
      <HomepageSection className="grid lg:grid-cols-[17rem_minmax(0,1fr)]">
        <div className="border-b lg:border-b-0 lg:border-r">
          <div className="px-6 py-8 sm:px-10 lg:sticky lg:top-14 lg:py-10 lg:pl-16 lg:pr-6">
            {aside}
          </div>
        </div>
        <div className="min-w-0">
          <h2 className="sr-only">{heading}</h2>
          {rows}
        </div>
      </HomepageSection>
    )
  }

  return (
    <HomepageSection className="bg-border grid gap-px">
      <h2
        className={cn(
          HOMEPAGE_INSET_CLASS,
          'bg-background text-foreground py-6 text-sm font-medium',
        )}
      >
        {heading}
      </h2>
      {rows}
    </HomepageSection>
  )
}
