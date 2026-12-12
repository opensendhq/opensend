import type { BlogCoverStickerSlot } from '@/types/interfaces/blog'
import type { Icon } from '@phosphor-icons/react'
import type { FeatureTone } from '@repo/ui/types/types/tones'
import type { ReactNode } from 'react'

export interface ShareCard {
  id: string
  path: string
  label: string
  title: string
  lede: string
  tone: FeatureTone
  seed: number
}

export interface ShareCardDraft {
  path: string
  label: string
  title: string
  lede: string
  retired?: boolean
}

export interface SiteShareCardProps {
  card: ShareCard
  className?: string
}

export interface SiteShareGroundProps {
  card: ShareCard
  className?: string
  children: ReactNode
}

export interface SiteShareStickerProps {
  slot: BlogCoverStickerSlot
  icon: Icon
  label: string
  value: string
}
