import type { MenuSectionHeadingProps } from '#ui/types/interfaces/ui'
import { SelectAllToggle } from '#ui/components/select-all-toggle'
import { DropdownMenuLabel } from '#ui/components/dropdown-menu'
import { FILTER_SECTION_HEADING } from '#ui/constants/analytics'
import { EDGE_MENU_STAMP_LABEL_CLASS, EDGE_MENU_STAMP_ROW_CLASS } from '#ui/constants/tones'
import { MENU_GROUP_LABEL_CLASS, MENU_SECTION_TONES } from '#ui/constants/ui'
import { Button } from '#ui/components/button'
import { cva } from 'class-variance-authority'
import { cn } from '#ui/lib/utils'

export const menuSectionHeadingVariants = cva(
  'flex items-center justify-between gap-2 px-2 py-1.5',
  {
    variants: {
      sticky: {
        true: 'bg-popover sticky top-0 z-10 shadow-[0_-4px_0_0_var(--popover)]',
        false: '',
      },
      edge: {
        true: EDGE_MENU_STAMP_ROW_CLASS,
        false: '',
      },
    },
    defaultVariants: {
      sticky: false,
      edge: false,
    },
  },
)

export const menuSectionLabelVariants = cva('min-w-0 p-0', {
  variants: {
    tone: {
      [MENU_SECTION_TONES.FILTER]: FILTER_SECTION_HEADING,
      [MENU_SECTION_TONES.GROUP]: MENU_GROUP_LABEL_CLASS,
      [MENU_SECTION_TONES.STAMP]: EDGE_MENU_STAMP_LABEL_CLASS,
    },
  },
  defaultVariants: {
    tone: MENU_SECTION_TONES.FILTER,
  },
})

export function MenuSectionHeading({
  children,
  selectAll,
  reset,
  sticky,
  edge,
  tone,
  className,
}: MenuSectionHeadingProps) {
  return (
    <div className={cn(menuSectionHeadingVariants({ sticky, edge }), className)}>
      <DropdownMenuLabel className={menuSectionLabelVariants({ tone })}>{children}</DropdownMenuLabel>
      {(selectAll || reset) && (
        <div className="flex shrink-0 items-center gap-1">
          {selectAll && <SelectAllToggle {...selectAll} />}
          {reset && (
            <Button type="button" variant="quiet" size="tiny" onClick={reset.onClick}>
              {reset.label}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
