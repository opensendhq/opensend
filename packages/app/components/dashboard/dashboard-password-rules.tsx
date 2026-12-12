import {
  DASHBOARD_PASSWORD_RULE_MET,
  DASHBOARD_PASSWORD_RULE_UNMET,
} from '@/constants/dashboard-sign-in'
import type { DashboardPasswordRulesProps } from '@/types/interfaces/dashboard-sign-in'
import { Check, Circle } from '@phosphor-icons/react'
import { PASSWORD_RULES } from '@repo/api/constants/auth'

export function DashboardPasswordRules({ password, id }: DashboardPasswordRulesProps) {
  return (
    <ul id={id} className="text-muted-foreground text-caption flex flex-col gap-1">
      {PASSWORD_RULES.map((rule) => {
        const met = rule.satisfiedBy(password)
        return (
          <li
            key={rule.id}
            data-met={met || undefined}
            className="data-[met]:text-foreground flex items-center gap-1.5"
          >
            {met ? (
              <Check aria-hidden weight="bold" className="size-3.5 shrink-0" />
            ) : (
              <Circle aria-hidden className="size-3.5 shrink-0" />
            )}
            {rule.label}
            <span className="sr-only">
              {met ? DASHBOARD_PASSWORD_RULE_MET() : DASHBOARD_PASSWORD_RULE_UNMET()}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
