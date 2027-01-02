import {
  AVATAR_FALLBACK_CLASS,
  AVATAR_SKELETON_CLASS,
  ENTITY_AVATAR_COLORS,
  ENTITY_AVATAR_VARIANT,
  ENTITY_KINDS,
} from '#ui/constants/ui'
import { Avatar, AvatarFallback } from '#ui/components/avatar'
import { AvatarPhoto } from '#ui/components/avatar-photo'
import { useAvatarFallback } from '#ui/hooks/use-avatar-fallback'
import type { EntityAvatarProps, GeneratedAvatarProps } from '#ui/types/interfaces/ui'
import { Skeleton } from '#ui/components/skeleton'
import BoringAvatar from 'boring-avatars'
import { cn } from '#ui/lib/utils'

export function GeneratedAvatar({
  id,
  name,
  kind = ENTITY_KINDS.PERSON,
  square = false,
}: GeneratedAvatarProps) {
  return (
    <span
      role="img"
      aria-label={name ? `${name} avatar` : 'Avatar'}
      className="size-full [&>svg]:size-full"
    >
      <BoringAvatar
        aria-hidden
        size="100%"
        name={id || 'anonymous'}
        variant={ENTITY_AVATAR_VARIANT[kind]}
        colors={ENTITY_AVATAR_COLORS}
        square={square}
      />
    </span>
  )
}

export function EntityAvatar({
  id,
  src,
  name,
  kind = ENTITY_KINDS.PERSON,
  square,
  resolving,
  decorative = false,
  className,
}: EntityAvatarProps) {
  const { skeleton, loaded, onLoadingStatusChange } = useAvatarFallback({ src, resolving })

  return (
    <Avatar aria-hidden={decorative || undefined} className={cn('shrink-0 overflow-hidden rounded-full', className)}>
      <AvatarPhoto src={src} onLoadingStatusChange={onLoadingStatusChange} />

      {loaded ? null : (
        <AvatarFallback className={AVATAR_FALLBACK_CLASS}>
          {skeleton ? (
            <Skeleton className={AVATAR_SKELETON_CLASS} />
          ) : (
            <GeneratedAvatar id={id} name={name} kind={kind} square={square} />
          )}
        </AvatarFallback>
      )}
    </Avatar>
  )
}
