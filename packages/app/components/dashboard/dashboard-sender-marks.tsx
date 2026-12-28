import type { DashboardSenderMarksProps } from '@/types/interfaces/dashboard-thread'
import { DASHBOARD_SENDER_LOOKS } from '@/constants/dashboard-sender'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { Hint } from '@repo/ui/components/hint'

export function DashboardSenderMarks({ check, newcomer = false }: DashboardSenderMarksProps) {
  const look = check ? DASHBOARD_SENDER_LOOKS[check] : undefined
  if (!look && !newcomer) return null

  return (
    <span className="flex flex-wrap items-center gap-1.5" data-demo="sender-marks">
      {look ? (
        <Hint label={look.hint()}>
          <Badge variant={look.badge}>{m['dashboard.sender.notVerified']()}</Badge>
        </Hint>
      ) : null}
      {newcomer ? (
        <Hint label={m['dashboard.sender.newcomerHint']()}>
          <Badge variant="neutral">{m['dashboard.sender.newcomer']()}</Badge>
        </Hint>
      ) : null}
    </span>
  )
}
