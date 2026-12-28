import type { DashboardComposerForwardedProps } from '@/types/interfaces/dashboard-composer'
import { SwitchField } from '@repo/ui/components/switch-field'
import { forwardProblem } from '@/lib/dashboard-letters'
import { m } from '@repo/messages/paraglide/messages'

export function DashboardComposerForwarded({
  files,
  along,
  disabled,
  onChange,
}: DashboardComposerForwardedProps) {
  const problem = files ? forwardProblem(files) : null

  return (
    <div className="grid gap-3" data-demo="composer-forwarded">
      <p className="text-muted-foreground text-caption">
        {m['dashboard.composer.forwardHint']()}
      </p>
      {files?.length === 0 ? null : (
        <SwitchField
          label={m['dashboard.composer.forwardFiles']()}
          hint={
            <span className="line-clamp-2 [overflow-wrap:anywhere]">
              {problem ?? files?.map(({ filename }) => filename).join(', ')}
            </span>
          }
          checked={along}
          disabled={disabled || (problem !== null && !along)}
          onCheckedChange={onChange}
        />
      )}
    </div>
  )
}
