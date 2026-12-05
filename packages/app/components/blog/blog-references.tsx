import { DocsHeading } from '@/components/docs/docs-heading'
import { BLOG_REFERENCES_ID } from '@/constants/blog'
import { DOCS_LINK_CLASS, DOCS_SECTION_CLASS } from '@/constants/docs'
import type { BlogReferencesProps } from '@/types/interfaces/blog'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '@repo/ui/lib/utils'

export function BlogReferences({ references }: BlogReferencesProps) {
  if (references.length === 0) return null

  return (
    <section className={DOCS_SECTION_CLASS}>
      <DocsHeading id={BLOG_REFERENCES_ID}>{m['blog.references']()}</DocsHeading>
      <ol
        className={cn(
          DOCS_LINK_CLASS,
          'text-muted-foreground marker:text-muted-foreground/60 list-decimal space-y-2 pl-5 text-[15px] leading-[1.65]',
        )}
      >
        {references.map((reference) => (
          <li key={reference.url} className="break-words">
            <a href={reference.url} target="_blank" rel="noopener noreferrer">
              {reference.title}
            </a>
            <span>{`, ${reference.publisher}`}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
