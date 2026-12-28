import { useState } from 'react'
import { BULK_ACTION_KINDS, BULK_BAR_PRESENCE_MS } from '#ui/constants/ui'
import type { BulkAction, UseBulkActionBarOptions } from '#ui/types/interfaces/ui'
import { useRetained } from '#ui/hooks/use-retained'
import { usePresence } from '#ui/hooks/use-presence'
import { barParts, confirmCopyFor, sameConfirm, settle } from '#ui/lib/bulk-action-bar'

export function useBulkActionBar({
  count,
  actions,
  onClear,
  total,
  onSelectAll,
  countLabel,
  inlineCount,
}: UseBulkActionBarOptions) {
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [confirmingId, setConfirmingId] = useState<string | null>(null)
  const [lastCount, setLastCount] = useState(count)
  const presence = usePresence(count > 0, BULK_BAR_PRESENCE_MS)

  if (count > 0 && count !== lastCount) setLastCount(count)

  const { visible, inline, overflow } = barParts(actions, inlineCount)
  const busyId = pendingId
  const isBusy = Boolean(busyId)
  const confirming = visible.find((action) => action.id === confirmingId) ?? null
  const shownCopy = useRetained(
    confirming ? confirmCopyFor(confirming, countLabel(lastCount)) : null,
    sameConfirm,
  )

  const everythingPicked = total !== undefined && lastCount >= total

  const toggleAll = () => {
    if (everythingPicked) onClear()
    else onSelectAll?.()
  }

  const runAction = async (action: BulkAction, work: () => void | Promise<void>) => {
    setPendingId(action.id)
    const finished = await settle(work)
    setPendingId(null)
    if (finished && !action.keepSelection) onClear()
  }

  const confirmNow = async () => {
    if (!confirming) return
    await runAction(confirming, () => confirming.onRun?.())
    setConfirmingId(null)
  }

  const startAction = (action: BulkAction) => {
    if (action.kind === BULK_ACTION_KINDS.DESTRUCTIVE || action.confirm) {
      setConfirmingId(action.id)
      return
    }
    void runAction(action, () => action.onRun?.())
  }

  return {
    presence,
    lastCount,
    visible,
    inline,
    overflow,
    busyId,
    isBusy,
    confirming,
    shownCopy,
    everythingPicked,
    toggleAll,
    runAction,
    confirmNow,
    startAction,
    setConfirmingId,
  }
}
