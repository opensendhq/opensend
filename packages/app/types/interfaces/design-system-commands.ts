import type { DashboardScreen } from '@/types/types/dashboard'
import type { ShellMenuGroup } from '@repo/ui/types/interfaces/shell'

export interface DesignSystemCommandOptions {
  screen: DashboardScreen
  settings: ShellMenuGroup[]
  animations?: boolean
  keystrokes: boolean
  onAnimations: () => void
  onKeystrokes: () => void
  onTheme: (theme: string) => void
  onShortcuts: () => void
  onDocs: () => void
}
