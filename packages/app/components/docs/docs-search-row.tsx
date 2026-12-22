import { DOCS_SEARCH_ICONS } from '@/constants/docs-search'
import { docsSnippet } from '@/lib/docs-search-pages'
import type { DocsSearchRowProps } from '@/types/interfaces/docs'
import { textWords } from '@repo/api/text-match'
import { HighlightedText } from '@repo/ui/components/highlighted-text'
import { MethodTag } from '@repo/ui/components/method-tag'

export function DocsSearchRow({ entry, query, current }: DocsSearchRowProps) {
  const terms = textWords(query)
  const Icon = DOCS_SEARCH_ICONS[entry.kind]
  const snippet = terms.length > 0 ? docsSnippet(entry.body, terms) : entry.body

  return (
    <span data-current={current || undefined} className="flex min-w-0 flex-1 items-start gap-3">
      <span className="flex h-5 w-10 shrink-0 items-center justify-center">
        {entry.verb ? (
          <MethodTag method={entry.verb} />
        ) : (
          <Icon aria-hidden className="text-muted-foreground size-4" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex min-w-0 items-baseline gap-3">
          <span className="text-foreground min-w-0 truncate font-medium">
            <HighlightedText text={entry.title} highlight={terms} tight />
          </span>
          <span className="text-muted-foreground ml-auto max-w-[45%] shrink-0 truncate text-xs">
            {entry.context}
          </span>
        </span>
        {snippet ? (
          <span className="text-muted-foreground mt-0.5 block truncate text-[13px] leading-5">
            <HighlightedText text={snippet} highlight={terms} tight />
          </span>
        ) : null}
      </span>
    </span>
  )
}
