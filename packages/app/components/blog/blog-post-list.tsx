import { BlogPostRow } from '@/components/blog/blog-post-row'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import type { BlogPostListProps } from '@/types/interfaces/blog'
import { Reveal } from '@repo/ui/components/reveal'
import { cn } from '@repo/ui/lib/utils'

export function BlogPostList({ posts, heading }: BlogPostListProps) {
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
      <Reveal as="ul" data-cascade="deep" className="bg-border grid gap-px">
        {posts.map((post) => (
          <li key={post.slug} className="bg-background grid">
            <BlogPostRow post={post} />
          </li>
        ))}
      </Reveal>
    </HomepageSection>
  )
}
