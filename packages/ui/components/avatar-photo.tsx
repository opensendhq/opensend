import {
  AVATAR_LOADING_STATUSES,
  AVATAR_PHOTO_CLASS,
  AVATAR_PHOTO_HIDDEN_CLASS,
} from '#ui/constants/ui'
import { avatarLoadedBefore, forgetLoadedAvatar, rememberLoadedAvatar } from '#ui/lib/avatar-loaded'
import type { AvatarPhotoProps } from '#ui/types/interfaces/ui'
import { useLayoutEffect, useRef, useState } from 'react'
import { cn } from '#ui/lib/utils'

export function AvatarPhoto({ src, className, onLoadingStatusChange }: AvatarPhotoProps) {
  const image = useRef<HTMLImageElement>(null)
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null)
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const visible =
    Boolean(src) && failedSrc !== src && (loadedSrc === src || avatarLoadedBefore(src))

  const markLoaded = () => {
    if (!src) return
    rememberLoadedAvatar(src)
    setLoadedSrc(src)
    onLoadingStatusChange?.(AVATAR_LOADING_STATUSES.LOADED)
  }

  const markFailed = () => {
    if (src) {
      forgetLoadedAvatar(src)
      setFailedSrc(src)
    }
    onLoadingStatusChange?.(AVATAR_LOADING_STATUSES.ERROR)
  }

  useLayoutEffect(() => {
    const current = image.current
    if (current?.complete && current.naturalWidth > 0) markLoaded()
  }, [src])

  if (!src) return null

  return (
    <img
      ref={image}
      src={src}
      alt=""
      decoding="async"
      referrerPolicy="no-referrer"
      onLoad={markLoaded}
      onError={markFailed}
      className={cn(AVATAR_PHOTO_CLASS, !visible && AVATAR_PHOTO_HIDDEN_CLASS, className)}
    />
  )
}
