import { EmptySlot } from '#ui/components/empty-slot'
import { EMPTY_SLOT_SIZES } from '#ui/constants/ui'
import { ChartBarHorizontal } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export function NothingToRank() {
  return (
    <EmptySlot
      size={EMPTY_SLOT_SIZES.COMPACT}
      icon={ChartBarHorizontal}
      title={m['app.charts.nothingToRank']()}
      description={m['app.charts.nothingToRankHint']()}
    />
  )
}
