import { SEARCH_LIST_ACTIVE_SOURCES, SEARCH_LIST_OPTION_CLASS } from '#ui/constants/search'
import type { SearchListOptionRowProps } from '#ui/types/interfaces/search'
import { opensElsewhere } from '#ui/lib/search-list'
import type { HTMLAttributes } from 'react'
import { cn } from '#ui/lib/utils'

export function SearchListOptionRow<T>({
  option,
  activeId,
  shownQuery,
  setActive,
  hrefFor,
  onSelect,
  renderItem,
  optionClassName,
}: SearchListOptionRowProps<T>) {
  const isActive = option.id === activeId
  const href = option.disabled ? undefined : hrefFor?.(option.item)
  const rowProps: HTMLAttributes<HTMLElement> = {
    id: option.id,
    role: 'option',
    'aria-selected': isActive,
    'aria-disabled': option.disabled || undefined,
    className: cn(SEARCH_LIST_OPTION_CLASS, optionClassName),
    onMouseDown: (event) => event.preventDefault(),
    onMouseMove: () => {
      if (isActive || option.disabled) return
      setActive({
        key: option.key,
        query: shownQuery,
        source: SEARCH_LIST_ACTIVE_SOURCES.POINTER,
      })
    },
    onClick: (event) => {
      if (option.disabled) return
      if (href && opensElsewhere(event)) return
      event.preventDefault()
      onSelect(option.item)
    },
  }
  return href ? (
    <a
      href={href}
      tabIndex={-1}
      data-active={isActive || undefined}
      data-highlighted={isActive || undefined}
      data-glass-item
      {...rowProps}
    >
      {renderItem(option.item)}
    </a>
  ) : (
    <div
      data-active={isActive || undefined}
      data-highlighted={isActive || undefined}
      data-disabled={option.disabled || undefined}
      data-glass-item
      {...rowProps}
    >
      {renderItem(option.item)}
    </div>
  )
}
