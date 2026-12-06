import { DocsSearchRow } from '@/components/docs/docs-search-row'
import {
  DOCS_SEARCH_DIALOG_CLASS,
  DOCS_SEARCH_HINTS,
  DOCS_SEARCH_OPTION_CLASS,
} from '@/constants/docs-search'
import { docsSearchHaystacks, docsSearchResults, docsSearchStarters } from '@/lib/docs-search'
import type { DocsSearchEntry, DocsSearchProps } from '@/types/interfaces/docs'
import { m } from '@repo/messages/paraglide/messages'
import { Dialog, DialogContent, DialogTitle } from '@repo/ui/components/dialog'
import { Kbd } from '@repo/ui/components/kbd'
import { SearchList } from '@repo/ui/components/search-list'
import {
  COMMAND_MENU_FIELD_CLASS,
  COMMAND_MENU_FIELD_WRAP_CLASS,
  COMMAND_MENU_LIST_CLASS,
} from '@repo/ui/constants/shell'
import { KBD_SEPARATORS } from '@repo/ui/constants/ui'
import { useCurrentPage } from '@repo/ui/hooks/use-current-page'
import { isSearching } from '@repo/ui/lib/search-list'
import { useDeferredValue, useState } from 'react'
import { useNavigate } from 'react-router'

const entryKey = (entry: DocsSearchEntry): string => entry.id

const entryPath = (entry: DocsSearchEntry): string => entry.to

export function DocsSearch({ open, onOpenChange }: DocsSearchProps) {
  const [query, setQuery] = useState('')
  const shown = useDeferredValue(query)
  const navigate = useNavigate()
  const isCurrent = useCurrentPage()
  const sections = isSearching(shown) ? docsSearchResults(shown) : docsSearchStarters()

  const leave = (next: boolean) => {
    if (!next) setQuery('')
    onOpenChange(next)
  }

  return (
    <Dialog open={open} onOpenChange={leave}>
      <DialogContent
        framed={false}
        hideClose
        aria-describedby={undefined}
        className={DOCS_SEARCH_DIALOG_CLASS}
      >
        <DialogTitle className="sr-only">{m['docs.search.title']()}</DialogTitle>
        <SearchList
          sections={sections}
          itemKey={entryKey}
          haystacks={docsSearchHaystacks}
          hrefFor={entryPath}
          filter={false}
          query={query}
          onQueryChange={setQuery}
          renderItem={(entry) => (
            <DocsSearchRow entry={entry} query={shown} current={isCurrent(entry.to)} />
          )}
          onSelect={(entry) => {
            leave(false)
            if (!isCurrent(entry.to)) void navigate(entry.to)
          }}
          placeholder={m['docs.search.placeholder']()}
          ariaLabel={m['docs.search.title']()}
          emptyLabel={m['docs.search.empty']()}
          className="min-h-0 flex-1"
          fieldWrapClassName={COMMAND_MENU_FIELD_WRAP_CLASS}
          fieldClassName={COMMAND_MENU_FIELD_CLASS}
          listClassName={COMMAND_MENU_LIST_CLASS}
          optionClassName={DOCS_SEARCH_OPTION_CLASS}
        />
        <div className="text-muted-foreground flex shrink-0 items-center gap-4 border-t px-3 py-2 text-[13px] leading-5">
          {DOCS_SEARCH_HINTS.map((hint) => (
            <span key={hint.id} className="flex items-center gap-1.5">
              <Kbd keys={hint.keys} separator={KBD_SEPARATORS.NONE} />
              {hint.label()}
            </span>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
