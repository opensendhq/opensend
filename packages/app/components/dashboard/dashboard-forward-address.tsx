import type { DashboardForwardAddressProps } from '@/types/interfaces/dashboard-inboxes'
import { m } from '@repo/messages/paraglide/messages'
import { CopyField } from '@repo/ui/components/copy-field'

export function DashboardForwardAddress({ address, className }: DashboardForwardAddressProps) {
  return (
    <CopyField
      variant="field"
      value={address}
      name={m['dashboard.inbox.forwardTo']()}
      className={className}
    />
  )
}
