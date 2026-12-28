import type { DashboardAssigneeProps } from '@/types/interfaces/dashboard-threads'
import { EntityAvatar } from '@repo/ui/components/entity-avatar'
import { Hint } from '@repo/ui/components/hint'

export function DashboardAssignee({ member, named = false }: DashboardAssigneeProps) {
  if (!member) return null
  const name = member.name || member.email

  return (
    <Hint label={named ? undefined : name}>
      <span className="inline-flex max-w-full min-w-0 items-center gap-2">
        <EntityAvatar id={member.id} name={name} className="size-5" />
        <span className={named ? 'truncate' : 'sr-only'}>{name}</span>
      </span>
    </Hint>
  )
}
