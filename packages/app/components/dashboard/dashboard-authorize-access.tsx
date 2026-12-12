import {
  DASHBOARD_AUTHORIZE_ACCESS_LABEL,
  DASHBOARD_AUTHORIZE_CHOICES,
} from '@/constants/dashboard-authorize'
import type { DashboardAuthorizeAccessProps } from '@/types/interfaces/dashboard-authorize'
import { RadioGroup, RadioGroupItem } from '@repo/ui/components/radio-group'
import { CHOICE_ROW_CLASS } from '@repo/ui/constants/ui'

export function DashboardAuthorizeAccess({ value, onValueChange }: DashboardAuthorizeAccessProps) {
  return (
    <div className="flex flex-col gap-2" data-demo="authorize-access">
      <span className="text-sm font-medium">{DASHBOARD_AUTHORIZE_ACCESS_LABEL()}</span>
      <RadioGroup
        value={value}
        aria-label={DASHBOARD_AUTHORIZE_ACCESS_LABEL()}
        onValueChange={(next) => {
          const picked = DASHBOARD_AUTHORIZE_CHOICES.find((choice) => choice.value === next)
          if (picked) onValueChange(picked.value)
        }}
      >
        {DASHBOARD_AUTHORIZE_CHOICES.map((choice) => (
          <label key={choice.value} className={CHOICE_ROW_CLASS}>
            <RadioGroupItem value={choice.value} className="mt-0.5" />
            <span className="min-w-0">
              <span className="block text-sm font-medium">{choice.label()}</span>
              <span className="text-muted-foreground block text-xs">{choice.description()}</span>
            </span>
          </label>
        ))}
      </RadioGroup>
    </div>
  )
}
