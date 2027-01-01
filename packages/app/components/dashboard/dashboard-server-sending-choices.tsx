import { DashboardServerSendingMark } from '@/components/dashboard/dashboard-server-sending-mark'
import {
  DASHBOARD_SERVER_SENDING_CHOICES,
  DASHBOARD_SERVER_SENDING_TITLE,
} from '@/constants/dashboard-server'
import type { DashboardServerSendingChoicesProps } from '@/types/interfaces/dashboard-server'
import { RadioGroup, RadioGroupItem } from '@repo/ui/components/radio-group'
import { BLOCKED_CONTROL_CLASS, CHOICE_ROW_CLASS } from '@repo/ui/constants/ui'
import { cn } from '@repo/ui/lib/utils'

export function DashboardServerSendingChoices({
  value,
  blocked,
  disabled,
  onValueChange,
}: DashboardServerSendingChoicesProps) {
  return (
    <RadioGroup
      value={value}
      aria-label={DASHBOARD_SERVER_SENDING_TITLE()}
      data-demo="server-sending"
      disabled={disabled}
      onValueChange={onValueChange}
    >
      {DASHBOARD_SERVER_SENDING_CHOICES().map((choice) => {
        const reason = blocked[choice.value]
        return (
          <label key={choice.value} className={cn(CHOICE_ROW_CLASS, reason && BLOCKED_CONTROL_CLASS)}>
            <RadioGroupItem
              value={choice.value}
              disabled={Boolean(reason)}
              data-demo={`server-sending-${choice.value}`}
              className="mt-0.5"
            />
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-sm font-medium">
                <DashboardServerSendingMark way={choice.value} className="size-3.5 shrink-0" />
                {choice.label}
              </span>
              <span className="text-muted-foreground block text-xs">
                {reason ?? choice.description}
              </span>
            </span>
          </label>
        )
      })}
    </RadioGroup>
  )
}
