import { DASHBOARD_DESIGN_VARIABLES_HEADING } from '@/constants/dashboard-design-panels-inspector'
import {
  DashboardDesignVariablesHeadingContext,
  designSlotOf,
} from '@/lib/dashboard-design-inspector'
import type { DashboardDesignVariableMenuProps } from '@/types/interfaces/dashboard-design-panels'
import { BracketsCurly } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu'
import { Hint } from '@repo/ui/components/hint'
import { use } from 'react'

export function DashboardDesignVariableMenu({
  variables,
  label,
  onPick,
}: DashboardDesignVariableMenuProps) {
  const heading = use(DashboardDesignVariablesHeadingContext) ?? DASHBOARD_DESIGN_VARIABLES_HEADING()
  if (variables.length === 0) return null

  return (
    <DropdownMenu>
      <Hint label={label}>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="quiet" size="iconTiny" aria-label={label}>
            <BracketsCurly />
          </Button>
        </DropdownMenuTrigger>
      </Hint>
      <DropdownMenuContent align="end" className="max-h-72 min-w-44 overflow-y-auto">
        <DropdownMenuLabel className="text-muted-foreground text-[11px] font-medium">
          {heading}
        </DropdownMenuLabel>
        {variables.map((name) => (
          <DropdownMenuItem key={name} className="font-mono text-caption" onSelect={() => onPick(name)}>
            {designSlotOf(name)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
