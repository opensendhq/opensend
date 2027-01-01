import { HOMEPAGE_LINK_NOTE_LABELS } from '@/constants/homepage-link-notes'
import type { HomepageLinkBadgeProps } from '@/types/interfaces/homepage'
import { Badge } from '@repo/ui/components/badge'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'

export function HomepageLinkBadge({ note, className }: HomepageLinkBadgeProps) {
  if (!note) return null

  return (
    <Badge variant={TIMELINE_TONES.NEUTRAL} className={className}>
      {HOMEPAGE_LINK_NOTE_LABELS[note]()}
    </Badge>
  )
}
