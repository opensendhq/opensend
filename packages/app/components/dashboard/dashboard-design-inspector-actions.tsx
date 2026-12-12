import { DASHBOARD_DESIGN_ACTIONS } from '@/constants/dashboard-design'
import {
  DASHBOARD_DESIGN_ACTION_ADD_COLUMN,
  DASHBOARD_DESIGN_ACTION_DUPLICATE,
  DASHBOARD_DESIGN_ACTION_MOVE_DOWN,
  DASHBOARD_DESIGN_ACTION_MOVE_UP,
  DASHBOARD_DESIGN_ACTION_REMOVE,
  DASHBOARD_DESIGN_ACTION_SELECT_PARENT,
  DASHBOARD_DESIGN_COLUMN_KINDS,
  DASHBOARD_DESIGN_KIND_DETAILS,
} from '@/constants/dashboard-design-panels'
import { DASHBOARD_DESIGN_CONVERT } from '@/constants/dashboard-design-panels-inspector'
import type { DashboardDesignInspectorActionsProps } from '@/types/interfaces/dashboard-design-panels'
import {
  ArrowDown,
  ArrowElbowLeftUp,
  ArrowUp,
  ArrowsLeftRight,
  ColumnsPlusRight,
  CopySimple,
  Trash,
} from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu'
import { Hint } from '@repo/ui/components/hint'

export function DashboardDesignInspectorActions({
  kind,
  kinds,
  index,
  count,
  hasParent,
  onAction,
  onConvert,
  onAddColumn,
}: DashboardDesignInspectorActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {DASHBOARD_DESIGN_COLUMN_KINDS.includes(kind) ? (
        <Hint label={DASHBOARD_DESIGN_ACTION_ADD_COLUMN()}>
          <Button
            type="button"
            variant="outline"
            size="iconCompact"
            aria-label={DASHBOARD_DESIGN_ACTION_ADD_COLUMN()}
            onClick={onAddColumn}
          >
            <ColumnsPlusRight />
          </Button>
        </Hint>
      ) : null}
      <Hint label={DASHBOARD_DESIGN_ACTION_DUPLICATE()}>
        <Button
          type="button"
          variant="outline"
          size="iconCompact"
          aria-label={DASHBOARD_DESIGN_ACTION_DUPLICATE()}
          onClick={() => onAction(DASHBOARD_DESIGN_ACTIONS.DUPLICATE)}
        >
          <CopySimple />
        </Button>
      </Hint>
      <Hint label={DASHBOARD_DESIGN_ACTION_MOVE_UP()}>
        <Button
          type="button"
          variant="outline"
          size="iconCompact"
          aria-label={DASHBOARD_DESIGN_ACTION_MOVE_UP()}
          disabled={index === 0}
          onClick={() => onAction(DASHBOARD_DESIGN_ACTIONS.MOVE_UP)}
        >
          <ArrowUp />
        </Button>
      </Hint>
      <Hint label={DASHBOARD_DESIGN_ACTION_MOVE_DOWN()}>
        <Button
          type="button"
          variant="outline"
          size="iconCompact"
          aria-label={DASHBOARD_DESIGN_ACTION_MOVE_DOWN()}
          disabled={index >= count - 1}
          onClick={() => onAction(DASHBOARD_DESIGN_ACTIONS.MOVE_DOWN)}
        >
          <ArrowDown />
        </Button>
      </Hint>
      <Hint label={DASHBOARD_DESIGN_ACTION_SELECT_PARENT()}>
        <Button
          type="button"
          variant="outline"
          size="iconCompact"
          aria-label={DASHBOARD_DESIGN_ACTION_SELECT_PARENT()}
          disabled={!hasParent}
          onClick={() => onAction(DASHBOARD_DESIGN_ACTIONS.SELECT_PARENT)}
        >
          <ArrowElbowLeftUp />
        </Button>
      </Hint>
      {kinds.length > 1 ? (
        <DropdownMenu>
          <Hint label={DASHBOARD_DESIGN_CONVERT()}>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="iconCompact"
                aria-label={DASHBOARD_DESIGN_CONVERT()}
              >
                <ArrowsLeftRight />
              </Button>
            </DropdownMenuTrigger>
          </Hint>
          <DropdownMenuContent align="end" className="max-h-80 min-w-44 overflow-y-auto">
            <DropdownMenuLabel className="text-muted-foreground text-[11px] font-medium">
              {DASHBOARD_DESIGN_CONVERT()}
            </DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={kind}
              onValueChange={(next) => {
                const picked = kinds.find((option) => option === next)
                if (picked && picked !== kind) onConvert(picked)
              }}
            >
              {kinds.map((option) => {
                const KindIcon = DASHBOARD_DESIGN_KIND_DETAILS[option].icon
                return (
                  <DropdownMenuRadioItem key={option} value={option} className="gap-2 text-caption">
                    <KindIcon className="text-muted-foreground size-3.5 shrink-0" />
                    {DASHBOARD_DESIGN_KIND_DETAILS[option].label()}
                  </DropdownMenuRadioItem>
                )
              })}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
      <Hint label={DASHBOARD_DESIGN_ACTION_REMOVE()}>
        <Button
          type="button"
          variant="destructiveOutline"
          size="iconCompact"
          aria-label={DASHBOARD_DESIGN_ACTION_REMOVE()}
          className="ml-auto"
          onClick={() => onAction(DASHBOARD_DESIGN_ACTIONS.REMOVE)}
        >
          <Trash />
        </Button>
      </Hint>
    </div>
  )
}
