import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '#ui/components/dropdown-menu'
import { UNIT_CARET_CLASS, UNITLESS_LABEL } from '#ui/constants/ui'
import type { UnitInputUnitMenuProps } from '#ui/types/interfaces/ui'
import { unitKey, unitLabel } from '#ui/lib/unit-input'
import { CaretDown } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export function UnitInputUnitMenu({ options, keyword, unit, choose }: UnitInputUnitMenuProps) {
  return options.length > 1 ? (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={m['app.blockInspector.unit']()}
          className="text-muted-foreground hover:text-foreground inline-flex h-full shrink-0 items-center gap-0.5 rounded-r-lg ps-2 pe-1.5 text-[11px] hover:bg-[var(--glass-fill)]"
        >
          {keyword ? UNITLESS_LABEL : unitLabel(unit)}
          <CaretDown aria-hidden className={UNIT_CARET_CLASS} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-24">
        <DropdownMenuRadioGroup value={unitKey(keyword ?? unit)} onValueChange={choose}>
          {options.map((option) => (
            <DropdownMenuRadioItem key={unitKey(option)} value={unitKey(option)}>
              {unitLabel(option)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  ) : (
    <span className="text-muted-foreground shrink-0 px-2 text-[11px]">{unitLabel(unit)}</span>
  )
}
