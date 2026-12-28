import type { DashboardThreadActionsMenuProps } from '@/types/interfaces/dashboard-thread'
import {
  DASHBOARD_THREAD_ACT_LOOKS,
  DASHBOARD_THREAD_MENU_LOOKS,
} from '@/constants/dashboard-thread-copy'
import {
  DASHBOARD_THREAD_ACTS,
  DASHBOARD_THREAD_FORWARD_KEY,
  DASHBOARD_THREAD_MENUS,
} from '@/constants/dashboard-threads'
import { DropdownMenuSeparator } from '@repo/ui/components/dropdown-menu'
import { ArrowBendDoubleUpLeft, ArrowBendUpRight, Prohibit, UserCheck } from '@phosphor-icons/react'
import { MenuActionItem } from '@repo/ui/components/menu-action-item'
import { DROPDOWN_MENU_ITEM_VARIANTS } from '@repo/ui/constants/ui'
import { MoreMenu } from '@repo/ui/components/more-menu'
import { threadActsFor } from '@/lib/dashboard-threads'
import { m } from '@repo/messages/paraglide/messages'
import { valuesOf } from '@repo/api/constants/sets'

export function DashboardThreadActionsMenu({
  thread,
  unwritable,
  onReplyAll,
  onForward,
  onBlock,
  onUnblock,
  onAct,
  onMenu,
}: DashboardThreadActionsMenuProps) {
  const { DELETE } = DASHBOARD_THREAD_ACTS
  const removal = DASHBOARD_THREAD_ACT_LOOKS[DELETE]

  return (
    <MoreMenu header iconOnly>
      {onReplyAll ? (
        <MenuActionItem
          icon={ArrowBendDoubleUpLeft}
          label={m['dashboard.thread.replyAll']()}
          reason={unwritable}
          onSelect={onReplyAll}
        />
      ) : null}
      {onForward ? (
        <MenuActionItem
          icon={ArrowBendUpRight}
          label={m['dashboard.thread.forward']()}
          reason={unwritable}
          keys={DASHBOARD_THREAD_FORWARD_KEY}
          onSelect={onForward}
        />
      ) : null}
      {onReplyAll || onForward ? <DropdownMenuSeparator /> : null}
      {threadActsFor([thread])
        .filter((act) => act !== DELETE)
        .map((act) => (
          <MenuActionItem
            key={act}
            icon={DASHBOARD_THREAD_ACT_LOOKS[act].icon}
            label={DASHBOARD_THREAD_ACT_LOOKS[act].label()}
            keys={DASHBOARD_THREAD_ACT_LOOKS[act].keys}
            onSelect={() => onAct(act)}
          />
        ))}
      <DropdownMenuSeparator />
      {valuesOf(DASHBOARD_THREAD_MENUS).map((menu) => (
        <MenuActionItem
          key={menu}
          icon={DASHBOARD_THREAD_MENU_LOOKS[menu].icon}
          label={DASHBOARD_THREAD_MENU_LOOKS[menu].label()}
          keys={DASHBOARD_THREAD_MENU_LOOKS[menu].keys}
          onSelect={() => onMenu(menu)}
        />
      ))}
      <DropdownMenuSeparator />
      {onUnblock ? (
        <MenuActionItem
          icon={UserCheck}
          label={m['dashboard.inbox.unblockSender']()}
          reason={unwritable}
          onSelect={onUnblock}
        />
      ) : null}
      {onBlock ? (
        <MenuActionItem
          icon={Prohibit}
          label={m['dashboard.inbox.blockSender']()}
          reason={unwritable}
          onSelect={onBlock}
        />
      ) : null}
      <MenuActionItem
        icon={removal.icon}
        label={removal.label()}
        variant={DROPDOWN_MENU_ITEM_VARIANTS.DESTRUCTIVE}
        onSelect={() => onAct(DELETE)}
      />
    </MoreMenu>
  )
}
