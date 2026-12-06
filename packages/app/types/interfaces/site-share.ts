import type { FeatureTone } from '@repo/ui/types/types/tones'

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
}

export interface SiteShareCardProps {
  card: ShareCard
  className?: string
}
