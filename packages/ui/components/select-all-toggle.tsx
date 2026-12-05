import type { SelectAllToggleProps } from '#ui/types/interfaces/ui'
import { Button } from '#ui/components/button'
import { m } from '@repo/messages/paraglide/messages'

export function SelectAllToggle({ allSelected, onToggle, className }: SelectAllToggleProps) {
  return (
    <Button
      type="button"
      variant="quiet"
      size="tiny"
      className={className}
      onClick={() => onToggle(!allSelected)}
    >
      {allSelected ? m['common.actions.unselectAll']() : m['common.actions.selectAll']()}
    </Button>
  )
}
