import { SelectOptionRow } from '#ui/components/select/select-option-row'
import { SearchList } from '#ui/components/search-list'
import {
  SELECT_CURRENT_KEY,
  SELECT_CUSTOM_KEY,
  SELECT_MENU_FIELD_WRAP_CLASS,
  SELECT_MENU_LIST_CLASS,
  SELECT_MENU_OPTION_CLASS,
} from '#ui/constants/select'
import { rankSections } from '#ui/lib/search-list'
import {
  selectOptionDisabled,
  selectOptionHaystacks,
  selectOptionKey,
  selectOptionOf,
  selectTypedOption,
} from '#ui/lib/select'
import { SelectContext } from '#ui/lib/select-context'
import type { SearchListSection } from '#ui/types/interfaces/search'
import type { SelectOption, SelectSection } from '#ui/types/interfaces/select'
import { m } from '@repo/messages/paraglide/messages'
import { use, useDeferredValue, useState } from 'react'

export function SelectMenuList() {
  const select = use(SelectContext)
  const [query, setQuery] = useState('')
  const shown = useDeferredValue(query)
  if (!select) return null

  const { custom, value } = select
  const kept = custom !== undefined && value !== '' && select.selected === undefined
  const known: SelectSection[] = kept
    ? [
        { key: SELECT_CURRENT_KEY, items: [selectTypedOption(value, value, value)] },
        ...select.sections,
      ]
    : select.sections
  const typed = custom ? (custom.normalize?.(shown) ?? shown).trim() : ''
  const offered = typed !== '' && !selectOptionOf(known, typed)
  const ranked = rankSections(known, shown, selectOptionHaystacks)
  const sections: SearchListSection<SelectOption>[] = offered
    ? [
        ...ranked,
        {
          key: SELECT_CUSTOM_KEY,
          items: [selectTypedOption(typed, m['app.select.custom']({ value: typed }), shown)],
        },
      ]
    : ranked

  return (
    <SearchList
      sections={sections}
      filter={false}
      itemKey={selectOptionKey}
      haystacks={selectOptionHaystacks}
      isDisabled={selectOptionDisabled}
      initialKey={value}
      query={query}
      onQueryChange={setQuery}
      placeholder={custom ? m['app.select.searchOrType']() : m['app.select.search']()}
      emptyLabel={m['app.select.empty']()}
      onSelect={(option) => select.choose(option.value)}
      renderItem={(option) => <SelectOptionRow option={option} chosen={option.value === value} />}
      className="min-h-0 flex-1"
      fieldWrapClassName={SELECT_MENU_FIELD_WRAP_CLASS}
      listClassName={SELECT_MENU_LIST_CLASS}
      optionClassName={SELECT_MENU_OPTION_CLASS}
    />
  )
}
