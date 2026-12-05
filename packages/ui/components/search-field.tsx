import { MagnifyingGlass, X } from '@phosphor-icons/react'
import * as React from 'react'

import { MENU_ITEM_ROLE_SELECTOR, MENU_ROLE_SELECTOR } from '#ui/constants/search'
import { SEARCH_FOCUS_KEY, SEARCH_SHELL_CLASS } from '#ui/constants/ui'
import { useFocusShortcut } from '#ui/hooks/use-focus-shortcut'
import type { SearchFieldProps } from '#ui/types/interfaces/ui'
import { isComposingKey } from '#ui/lib/search-list'
import { Kbd } from '#ui/components/kbd'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '#ui/lib/utils'

export const SearchField = React.forwardRef<HTMLInputElement, SearchFieldProps>(
  function SearchField(
    {
      value,
      onChange,
      clearable = true,
      shortcut = true,
      className,
      onKeyDown,
      trailing,
      ...props
    },
    forwardedRef,
  ) {
    const inputRef = React.useRef<HTMLInputElement>(null)
    React.useImperativeHandle(forwardedRef, () => inputRef.current!, [])
    const owns = useFocusShortcut(inputRef, shortcut)

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event)
      if (event.defaultPrevented || isComposingKey(event)) return
      if (event.key === 'Escape') {
        if (value) {
          event.preventDefault()
          onChange('')
        } else {
          event.currentTarget.blur()
        }
        return
      }
      if (event.key === 'ArrowDown') {
        const input = event.currentTarget
        const items = input
          .closest(MENU_ROLE_SELECTOR)
          ?.querySelectorAll<HTMLElement>(MENU_ITEM_ROLE_SELECTOR)
        const first = Array.from(items ?? []).find(
          (item) => input.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_FOLLOWING,
        )
        if (first) {
          event.preventDefault()
          first.focus()
        }
        return
      }
      if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.stopPropagation()
      }
    }

    return (
      <div className={cn(SEARCH_SHELL_CLASS, 'focus-within:border-foreground/25', className)}>
        <MagnifyingGlass className="size-3.5 shrink-0" />
        <input
          ref={inputRef}
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          aria-keyshortcuts={owns ? SEARCH_FOCUS_KEY : undefined}
          className="text-foreground placeholder:text-muted-foreground min-w-0 flex-1 appearance-none bg-transparent text-base focus:outline-none md:text-support ds:md:text-sm [&::-webkit-search-cancel-button]:appearance-none"
          {...props}
        />
        {trailing}
        {clearable && value ? (
          <button
            type="button"
            aria-label={m['common.notes.clearSearch']()}
            onClick={() => {
              onChange('')
              inputRef.current?.focus()
            }}
            className="text-muted-foreground hover:bg-muted hover:text-foreground -mr-1 flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full transition-hover"
          >
            <X className="size-3" />
          </button>
        ) : owns ? (
          <Kbd keys={SEARCH_FOCUS_KEY} className="ds:max-sm:hidden" />
        ) : null}
      </div>
    )
  },
)
