import { DOCS_SEARCH_KEYS } from '@/constants/docs'
import type { DocsSearchButtonProps } from '@/types/interfaces/docs'
import { MagnifyingGlass } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Kbd } from '@repo/ui/components/kbd'

export function DocsSearchButton({ onSearch }: DocsSearchButtonProps) {
  return (
    <button
      type="button"
      onClick={onSearch}
      className="bg-card border-input text-muted-foreground hover:text-foreground focus-visible:ring-ring flex h-9 w-full cursor-pointer items-center gap-2 rounded-lg border px-2.5 text-sm shadow-[0_1px_2px_rgb(0_0_0/0.05)] outline-none transition-hover focus-visible:ring-2"
    >
      <MagnifyingGlass aria-hidden className="size-4 shrink-0" />
      <span className="min-w-0 flex-1 truncate text-left">{m['docs.search.placeholder']()}</span>
      <Kbd keys={DOCS_SEARCH_KEYS} tone="ghost" />
    </button>
  )
}
