import { DASHBOARD_ASK_TITLE } from '@/constants/dashboard-ask'
import { DESIGN_SYSTEM_ASK_KEYS } from '@/constants/design-system-ask'
import type { DashboardAskButtonProps } from '@/types/types/design-system-ask'
import { Sparkle } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { Kbd } from '@repo/ui/components/kbd'

export function DashboardAskButton({ asking, onAsk, ref }: DashboardAskButtonProps) {
  return (
    <Button
      ref={ref}
      type="button"
      variant={asking ? 'secondary' : 'quiet'}
      size="tiny"
      aria-pressed={asking}
      data-demo="ask"
      onClick={onAsk}
      className="[--touch-reach-y:0.625rem]"
    >
      <Sparkle weight={asking ? 'fill' : 'regular'} />
      {DASHBOARD_ASK_TITLE()}
      <Kbd keys={DESIGN_SYSTEM_ASK_KEYS} size="sm" className="hidden sm:inline-flex" />
    </Button>
  )
}
