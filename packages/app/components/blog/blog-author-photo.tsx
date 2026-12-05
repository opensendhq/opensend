import { blogAuthorPhoto } from '@/lib/blog'
import type { BlogAuthorPhotoProps } from '@/types/interfaces/blog'
import { EntityAvatar } from '@repo/ui/components/entity-avatar'
import { cn } from '@repo/ui/lib/utils'

export function BlogAuthorPhoto({ author, className }: BlogAuthorPhotoProps) {
  const photo = blogAuthorPhoto(author)

  if (!photo) return <EntityAvatar id={author.id} name={author.name} className={className} />

  return (
    <img
      src={photo}
      alt=""
      width={256}
      height={256}
      loading="lazy"
      decoding="async"
      className={cn('bg-muted shrink-0 rounded-full border object-cover', className)}
    />
  )
}
