import type { NavUserIdentityProps } from '#ui/types/interfaces/ui'
import { EntityAvatar } from '#ui/components/entity-avatar'

export function NavUserIdentity({ userId, name, email, image }: NavUserIdentityProps) {
  return (
    <div className="flex items-center gap-2.5 px-2 pb-2 pt-1.5">
      <EntityAvatar id={userId} src={image} name={name} decorative className="size-7 border" />
      <span className="min-w-0 flex-1">
        <span className="text-foreground block truncate text-support font-medium leading-tight">
          {name}
        </span>
        <span className="text-muted-foreground block truncate text-[11px] leading-tight">
          {email}
        </span>
      </span>
    </div>
  )
}
