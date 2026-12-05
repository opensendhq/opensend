import type {
  AvatarFallbackInput,
  AvatarFallbackState,
  AvatarStatusReport,
} from '#ui/types/interfaces/hooks'
import { AVATAR_LOADING_STATUSES } from '#ui/constants/ui'
import { avatarLoadedBefore } from '#ui/lib/avatar-loaded'
import { useState } from 'react'
import { AVATAR_PLACEHOLDERS } from '@repo/api/constants/schemas'

export function useAvatarFallback({
  src,
  resolving = false,
  placeholder = AVATAR_PLACEHOLDERS.SKELETON,
}: AvatarFallbackInput): AvatarFallbackState {
  const [reported, setReported] = useState<AvatarStatusReport>({
    src,
    status: AVATAR_LOADING_STATUSES.IDLE,
  })

  const reportedStatus = reported.src === src ? reported.status : AVATAR_LOADING_STATUSES.IDLE
  const status =
    reportedStatus === AVATAR_LOADING_STATUSES.IDLE && avatarLoadedBefore(src)
      ? AVATAR_LOADING_STATUSES.LOADED
      : reportedStatus
  const awaitingDecode =
    !!src &&
    placeholder === AVATAR_PLACEHOLDERS.SKELETON &&
    status !== AVATAR_LOADING_STATUSES.ERROR

  return {
    skeleton: resolving || awaitingDecode,
    loaded: !!src && status === AVATAR_LOADING_STATUSES.LOADED,
    onLoadingStatusChange: (next) => setReported({ src, status: next }),
  }
}
