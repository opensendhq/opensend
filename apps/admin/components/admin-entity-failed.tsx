import type { AdminEntityFailedProps } from '@/types/interfaces/admin-data'
import { ArrowClockwise, PlugsConnected } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { ShellPage } from '@repo/ui/components/shell/shell-page'

export function AdminEntityFailed({
  eyebrow,
  message,
  backLabel,
  backHref,
  onRetry,
}: AdminEntityFailedProps) {
  return (
    <ShellPage eyebrow={eyebrow} title={m['admin.list.failedTitle']()}>
      <EmptySlot
        framed
        icon={PlugsConnected}
        title={m['admin.list.failedTitle']()}
        description={message}
        action={{
          label: m['admin.list.retry'](),
          icon: ArrowClockwise,
          onClick: onRetry,
          retry: true,
        }}
        secondaryAction={{ label: backLabel, href: backHref }}
      />
    </ShellPage>
  )
}
