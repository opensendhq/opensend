import type { DashboardSenderProps } from '@/types/interfaces/dashboard-thread'
import { bareAddressOf } from '@repo/api/mail-address'
import { personNameOf } from '@/lib/dashboard-threads'
import { cn } from '@repo/ui/lib/utils'

export function DashboardSender({ person, whole = false }: DashboardSenderProps) {
  const name = personNameOf(person)
  const address = bareAddressOf(person)
  const named = name !== address

  return (
    <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
      {named ? <span className="max-w-full min-w-0 truncate font-medium">{name}</span> : null}
      <span
        className={cn(
          'max-w-full min-w-0',
          named ? 'text-muted-foreground text-caption font-normal' : 'font-medium',
          whole ? '[overflow-wrap:anywhere]' : 'truncate',
        )}
      >
        {address}
      </span>
    </span>
  )
}
