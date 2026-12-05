import type { SearchListFieldProps } from '#ui/types/interfaces/search'
import { SEARCH_LIST_INPUT_WRAP_CLASS } from '#ui/constants/search'
import { SearchField } from '#ui/components/search-field'
import { cn } from '#ui/lib/utils'

export function SearchListField({
  query,
  changeQuery,
  hasOptions,
  listId,
  activeId,
  handleKeyDown,
  label,
  placeholder,
  autoFocus,
  className,
  wrapClassName,
}: SearchListFieldProps) {
  return (
    <div className={cn(SEARCH_LIST_INPUT_WRAP_CLASS, wrapClassName)}>
      <SearchField
        value={query}
        onChange={changeQuery}
        placeholder={placeholder}
        aria-label={label}
        shortcut={false}
        className={className}
        autoFocus={autoFocus}
        role="combobox"
        aria-expanded={hasOptions}
        aria-controls={hasOptions ? listId : undefined}
        aria-activedescendant={activeId}
        aria-autocomplete="list"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        onKeyDown={handleKeyDown}
      />
    </div>
  )
}
