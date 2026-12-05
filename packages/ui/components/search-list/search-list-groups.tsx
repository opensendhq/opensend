import { SearchListOptionRow } from '#ui/components/search-list/search-list-option-row'
import type { SearchListGroupsProps } from '#ui/types/interfaces/search'
import { SEARCH_LIST_HEADING_CLASS } from '#ui/constants/search'

export function SearchListGroups<T>({
  groups,
  activeId,
  shownQuery,
  setActive,
  hrefFor,
  onSelect,
  renderItem,
  optionClassName,
}: SearchListGroupsProps<T>) {
  return (
    <>
      {groups.map((group) =>
        group.options.length === 0 ? null : (
          <div
            key={group.key}
            role="group"
            aria-labelledby={group.heading ? group.headingId : undefined}
          >
            {group.heading ? (
              <div id={group.headingId} role="presentation" className={SEARCH_LIST_HEADING_CLASS}>
                {group.heading}
              </div>
            ) : null}
            {group.options.map((option) => (
              <SearchListOptionRow
                key={option.key}
                option={option}
                activeId={activeId}
                shownQuery={shownQuery}
                setActive={setActive}
                hrefFor={hrefFor}
                onSelect={onSelect}
                renderItem={renderItem}
                optionClassName={optionClassName}
              />
            ))}
          </div>
        ),
      )}
    </>
  )
}
