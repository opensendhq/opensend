import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DASHBOARD_ACTION_KEYS } from '@/constants/dashboard-actions'
import { DASHBOARD_SHORTCUTS } from '@/constants/dashboard-commands'
import { Plus } from '@phosphor-icons/react'
import { ActionButton } from '@repo/ui/components/action-button'
import { ShortcutList } from '@repo/ui/components/shortcut-list'
import { toast } from '@repo/ui/lib/toast'
import { useMemo } from 'react'

export function DesignSystemKeyboard() {
  const shortcuts = useMemo(() => DASHBOARD_SHORTCUTS(), [])
  return (
    <>
      <DesignSystemExample
        title="Action with a key"
        uses={['action-button']}
        note="<ActionButton keys> draws the key and binds it · press N on this page"
      >
        <ActionButton
          keys={DASHBOARD_ACTION_KEYS}
          onClick={() =>
            toast.success('New broadcast', {
              description: 'The key and the click run the same action.',
            })
          }
        >
          <Plus />
          New broadcast
        </ActionButton>
        <p className="text-muted-foreground text-support leading-5">
          One per page, for its main action. The key is off while a dialog or a menu is open.
        </p>
      </DesignSystemExample>
      <DesignSystemExample
        title="Shortcut list"
        uses={['shortcut-list']}
        note="<ShortcutList sections>"
        className="bg-background"
        bodyClassName="block p-6"
      >
        <ShortcutList sections={shortcuts} className="sm:grid-cols-3" />
      </DesignSystemExample>
    </>
  )
}
