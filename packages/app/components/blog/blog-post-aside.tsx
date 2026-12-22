import { BlogPostAuthor } from '@/components/blog/blog-post-author'
import { BlogShare } from '@/components/blog/blog-share'
import { DocsTocNav } from '@/components/docs/docs-toc-nav'
import { DOCS_PANE_CLASS } from '@/constants/docs'
import type { BlogPostAsideProps } from '@/types/interfaces/blog'
import { m } from '@repo/messages/paraglide/messages'
import { useScrollTrap } from '@repo/ui/hooks/use-scroll-trap'
import { cn } from '@repo/ui/lib/utils'

export function BlogPostAside({ post, anchors }: BlogPostAsideProps) {
  const pane = useScrollTrap<HTMLDivElement>()

  return (
    <aside aria-label={m['blog.aboutPost']()} className="hidden border-l xl:block">
      <div ref={pane} className={cn(DOCS_PANE_CLASS, 'pb-10 pl-8 pr-16 pt-16')}>
        <BlogPostAuthor post={post} />
        <BlogShare post={post} className="mt-5" />
        <DocsTocNav anchors={anchors} className="mt-7 border-t pt-7" />
      </div>
    </aside>
  )
}
