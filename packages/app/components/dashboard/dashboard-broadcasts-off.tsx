import type { DashboardBroadcastsOffProps } from '@/types/interfaces/dashboard-studio'
import { Warning } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Notice } from '@repo/ui/components/notice'

export function DashboardBroadcastsOff({ name }: DashboardBroadcastsOffProps) {
  return (
    <Notice tone="warn" icon={Warning}>
      {m['dashboard.broadcasts.sendingOffNotice']({ name })}
    </Notice>
  )
}
