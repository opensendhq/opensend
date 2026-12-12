import { DashboardAskButton } from '@/components/dashboard/dashboard-ask-button'
import type { DashboardStatusBarProps } from '@/types/interfaces/design-system-ask'
import { ShellStatusBar } from '@repo/ui/components/shell/shell-status-bar'

export function DashboardStatusBar({ asking, onAsk, ref }: DashboardStatusBarProps) {
  return (
    <ShellStatusBar>
      <DashboardAskButton ref={ref} asking={asking} onAsk={onAsk} />
    </ShellStatusBar>
  )
}
