import { SearchListGroups } from '#ui/components/search-list/search-list-groups'
import { SearchListField } from '#ui/components/search-list/search-list-field'
import { GLASS_TRACK_KINDS } from '#ui/constants/lib'
import { SEARCH_LIST_EMPTY_CLASS, SEARCH_LIST_LISTBOX_CLASS } from '#ui/constants/search'
import { EmptySlot } from '#ui/components/empty-slot'
import { EMPTY_SLOT_SIZES } from '#ui/constants/ui'
import { MagnifyingGlass } from '@phosphor-icons/react'
import type { SearchListProps } from '#ui/types/interfaces/search'
import { useSearchList } from '#ui/hooks/use-search-list'
import { useId, useRef } from 'react'
import { cn } from '#ui/lib/utils'

export function SearchList<T>(props: SearchListProps<T>) {
  const {
    renderItem,
    onSelect,
    hrefFor,
    placeholder,
    ariaLabel,
    emptyLabel,
    autoFocus = true,
    className,
    listClassName,
    optionClassName,
    fieldClassName,
    fieldWrapClassName,
  } = props
  const baseId = useId()
  const listId = `${baseId}-list`
  const listRef = useRef<HTMLDivElement>(null)
  const list = useSearchList(props, baseId, listRef)

  const label = ariaLabel ?? placeholder

  return (
    <div className={cn('flex min-h-0 flex-col', className)}>
      <SearchListField
        query={list.query}
        changeQuery={list.changeQuery}
        hasOptions={list.hasOptions}
        listId={listId}
        activeId={list.activeId}
        handleKeyDown={list.handleKeyDown}
        label={label}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className={fieldClassName}
        wrapClassName={fieldWrapClassName}
      />
      {list.hasOptions ? (
        <div
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={label}
          data-glass-track={GLASS_TRACK_KINDS.HIGHLIGHT}
          className={cn('relative', SEARCH_LIST_LISTBOX_CLASS, listClassName)}
        >
          <SearchListGroups
            groups={list.groups}
            activeId={list.activeId}
            shownQuery={list.shownQuery}
            setActive={list.setActive}
            hrefFor={hrefFor}
            onSelect={onSelect}
            renderItem={renderItem}
            optionClassName={optionClassName}
          />
        </div>
      ) : (
        <div role="status" className={SEARCH_LIST_EMPTY_CLASS}>
          {typeof emptyLabel === 'string' ? (
            <EmptySlot size={EMPTY_SLOT_SIZES.MENU} icon={MagnifyingGlass} title={emptyLabel} />
          ) : (
            emptyLabel
          )}
        </div>
      )}
    </div>
  )
}
