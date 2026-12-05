import { DocsText } from '@/components/docs/docs-text'
import { BLOG_TLDR_ID } from '@/constants/blog'
import { DOCS_SCROLL_MARGIN_CLASS } from '@/constants/docs'
import type { BlogTldrProps } from '@/types/interfaces/blog'
import { m } from '@repo/messages/paraglide/messages'
import { STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function BlogTldr({ points, links }: BlogTldrProps) {
  return (
    <section
      id={BLOG_TLDR_ID}
      aria-labelledby={`${BLOG_TLDR_ID}-title`}
      className={cn('bg-card rounded-surface border p-5 sm:p-6', DOCS_SCROLL_MARGIN_CLASS)}
    >
      <h2 id={`${BLOG_TLDR_ID}-title`} className={cn(STRIP_LABEL_CLASS, 'text-foreground')}>
        {m['blog.tldr']()}
      </h2>
      <ul className="text-foreground marker:text-muted-foreground/60 mt-4 list-disc space-y-2.5 pl-5 text-[15px] leading-[1.65]">
        {points.map((point) => (
          <li key={point}>
            <DocsText text={point} links={links} />
          </li>
        ))}
      </ul>
    </section>
  )
}
