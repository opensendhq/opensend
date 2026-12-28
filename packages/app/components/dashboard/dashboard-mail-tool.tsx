import type { DashboardMailToolProps } from '@/types/interfaces/dashboard-mail-editor'
import { Toggle } from '@repo/ui/components/toggle'
import { Hint } from '@repo/ui/components/hint'

export function DashboardMailTool({
  label,
  keys,
  pressed,
  disabled,
  onPress,
  children,
}: DashboardMailToolProps) {
  return (
    <Hint label={label} keys={keys}>
      <Toggle
        type="button"
        size="sm"
        aria-label={label}
        pressed={pressed}
        disabled={disabled}
        onMouseDown={(event) => event.preventDefault()}
        onPressedChange={onPress}
      >
        {children}
      </Toggle>
    </Hint>
  )
}
