import { DESIGN_SYSTEM_ASK_KEYS } from '@/constants/design-system-ask'
import type { DashboardStatusBarProps } from '@/types/interfaces/design-system-ask'
import { Sparkle } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { Kbd } from '@repo/ui/components/kbd'
import { ShellStatusBar } from '@repo/ui/components/shell/shell-status-bar'

export function DashboardStatusBar({ asking, onAsk, ref }: DashboardStatusBarProps) {
  return (
    <ShellStatusBar>
      <Button
        ref={ref}
        type="button"
        variant={asking ? 'secondary' : 'quiet'}
        size="tiny"
        aria-pressed={asking}
        data-demo="ask"
        onClick={onAsk}
      >
        <Sparkle weight={asking ? 'fill' : 'regular'} />
        Ask anything
        <Kbd keys={DESIGN_SYSTEM_ASK_KEYS} size="sm" className="hidden sm:inline-flex" />
      </Button>
    </ShellStatusBar>
  )
}
