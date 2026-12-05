import {
  DOCS_HEADING_CLASS,
  DOCS_MINOR_HEADING_CLASS,
  DOCS_SCROLL_MARGIN_CLASS,
} from '@/constants/docs'
import { docsHashOf } from '@/lib/docs'
import type { DocsHeadingProps } from '@/types/interfaces/docs'
import { Hash } from '@phosphor-icons/react'
import { cn } from '@repo/ui/lib/utils'

export function DocsHeading({ id, children, minor }: DocsHeadingProps) {
  const link = (
    <a
      href={docsHashOf(id)}
      className="focus-visible:ring-ring flex min-w-0 items-center gap-2 rounded-sm no-underline outline-none focus-visible:ring-2"
    >
      <span className="min-w-0">{children}</span>
      <Hash
        aria-hidden
        className="text-muted-foreground size-4 shrink-0 opacity-0 transition-hover group-hover/heading:opacity-100"
      />
    </a>
  )

  return minor ? (
    <h3 id={id} className={cn(DOCS_MINOR_HEADING_CLASS, DOCS_SCROLL_MARGIN_CLASS)}>
      {link}
    </h3>
  ) : (
    <h2 id={id} className={cn(DOCS_HEADING_CLASS, DOCS_SCROLL_MARGIN_CLASS)}>
      {link}
    </h2>
  )
}
