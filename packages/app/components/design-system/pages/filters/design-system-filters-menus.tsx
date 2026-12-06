import { DesignSystemFiltersRow } from '@/components/design-system/pages/filters/design-system-filters-row'
import {
  DESIGN_SYSTEM_FILTERS_ACTIVITIES,
  DESIGN_SYSTEM_FILTERS_DEFAULT_ACTIVITY,
  DESIGN_SYSTEM_FILTERS_DEFAULT_DIRECTION,
  DESIGN_SYSTEM_FILTERS_DIRECTIONS,
  DESIGN_SYSTEM_FILTERS_FILE_KINDS,
  DESIGN_SYSTEM_FILTERS_OUTCOMES,
} from '@/constants/design-system-filters'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu'
import { FilterMenu } from '@repo/ui/components/filter-menu'
import { FilterSelect } from '@repo/ui/components/filter-select'
import { FilterTriggerLabel } from '@repo/ui/components/filter-trigger-label'
import { MenuSectionHeading } from '@repo/ui/components/menu-section-heading'
import {
  CONTROL_TRIGGER_ICON_ONLY_CLASSES,
  CONTROL_TRIGGER_SIZES,
  CONTROL_TRIGGER_WIDTHS,
} from '@repo/ui/constants/ui'
import { controlTriggerVariants } from '@repo/ui/lib/control-trigger'
import { cn } from '@repo/ui/lib/utils'
import { useState } from 'react'

export function DesignSystemFiltersMenus() {
  const [direction, setDirection] = useState(DESIGN_SYSTEM_FILTERS_DEFAULT_DIRECTION)
  const [outcomes, setOutcomes] = useState<string[]>([])
  const [activity, setActivity] = useState(DESIGN_SYSTEM_FILTERS_DEFAULT_ACTIVITY)
  const [kind, setKind] = useState('')

  const directionLabel = DESIGN_SYSTEM_FILTERS_DIRECTIONS.find(
    (option) => option.value === direction,
  )?.label
  const outcomeLabel =
    outcomes.length === 0 || outcomes.length === DESIGN_SYSTEM_FILTERS_OUTCOMES.length
      ? 'Every outcome'
      : DESIGN_SYSTEM_FILTERS_OUTCOMES.filter((option) => outcomes.includes(option.value))
          .map((option) => option.label)
          .join(', ')
  const picked = DESIGN_SYSTEM_FILTERS_ACTIVITIES.find((item) => item.value === activity)
  const kindLabel = DESIGN_SYSTEM_FILTERS_FILE_KINDS.find((option) => option.value === kind)?.label

  const kinds = (
    <DropdownMenuContent align="end" className="w-56">
      <MenuSectionHeading
        reset={kind ? { label: 'Reset', onClick: () => setKind('') } : undefined}
      >
        Type
      </MenuSectionHeading>
      {DESIGN_SYSTEM_FILTERS_FILE_KINDS.map((option) => (
        <DropdownMenuCheckboxItem
          key={option.value}
          checked={kind === option.value}
          className="text-sm"
          onSelect={(event) => {
            event.preventDefault()
            setKind(kind === option.value ? '' : option.value)
          }}
        >
          {option.label}
        </DropdownMenuCheckboxItem>
      ))}
    </DropdownMenuContent>
  )

  return (
    <div className="divide-y">
      <DesignSystemFiltersRow
        tag="FilterMenu"
        title="Routes"
        description={`${directionLabel}. ${outcomeLabel}.`}
      >
        <span data-demo="filter-menu" className="contents">
          <FilterMenu label="Filters for routes">
            <MenuSectionHeading
              reset={
                direction === DESIGN_SYSTEM_FILTERS_DEFAULT_DIRECTION
                  ? undefined
                  : {
                      label: 'Reset',
                      onClick: () => setDirection(DESIGN_SYSTEM_FILTERS_DEFAULT_DIRECTION),
                    }
              }
            >
              Direction
            </MenuSectionHeading>
            <DropdownMenuRadioGroup value={direction} onValueChange={setDirection}>
              {DESIGN_SYSTEM_FILTERS_DIRECTIONS.map((option) => (
                <DropdownMenuRadioItem
                  key={option.value}
                  value={option.value}
                  className="text-sm"
                  onSelect={(event) => event.preventDefault()}
                >
                  {option.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <MenuSectionHeading
              selectAll={{
                allSelected: outcomes.length === DESIGN_SYSTEM_FILTERS_OUTCOMES.length,
                onToggle: (select) =>
                  setOutcomes(
                    select ? DESIGN_SYSTEM_FILTERS_OUTCOMES.map((option) => option.value) : [],
                  ),
              }}
            >
              Outcome
            </MenuSectionHeading>
            {DESIGN_SYSTEM_FILTERS_OUTCOMES.map((option) => (
              <DropdownMenuCheckboxItem
                key={option.value}
                checked={outcomes.includes(option.value)}
                className="text-sm"
                onCheckedChange={(checked) => {
                  const rest = outcomes.filter((one) => one !== option.value)
                  setOutcomes(checked ? [...rest, option.value] : rest)
                }}
                onSelect={(event) => event.preventDefault()}
              >
                {option.label}
              </DropdownMenuCheckboxItem>
            ))}
          </FilterMenu>
        </span>
      </DesignSystemFiltersRow>
      <DesignSystemFiltersRow
        tag="FilterSelect"
        title="Activity"
        description={picked?.description ?? 'Everything this domain did.'}
      >
        <span data-demo="filter-select" className="contents">
          <FilterSelect
            items={DESIGN_SYSTEM_FILTERS_ACTIVITIES}
            value={activity}
            defaultValue={DESIGN_SYSTEM_FILTERS_DEFAULT_ACTIVITY}
            onValueChange={setActivity}
            heading="Activity"
            aria-label="Activity"
          />
        </span>
      </DesignSystemFiltersRow>
      <DesignSystemFiltersRow
        tag="FilterTriggerLabel"
        title="Files"
        description={kindLabel ? `${kindLabel} only.` : 'Every type of file.'}
      >
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Filter the files"
              data-demo="filter-trigger"
              className={controlTriggerVariants({ width: CONTROL_TRIGGER_WIDTHS.FIT })}
            >
              <FilterTriggerLabel />
            </DropdownMenuTrigger>
            {kinds}
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Filter the files"
              className={cn(
                controlTriggerVariants({ width: CONTROL_TRIGGER_WIDTHS.FIT }),
                CONTROL_TRIGGER_ICON_ONLY_CLASSES[CONTROL_TRIGGER_SIZES.MD],
              )}
            >
              <FilterTriggerLabel iconOnly />
            </DropdownMenuTrigger>
            {kinds}
          </DropdownMenu>
        </div>
      </DesignSystemFiltersRow>
    </div>
  )
}
