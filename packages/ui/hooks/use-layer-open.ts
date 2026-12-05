import type { LayerOpenProps, LayerOpenState } from '#ui/types/interfaces/ui'
import { use, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { LayerChainContext } from '#ui/lib/layer-chain-context'
import { enterLayer } from '#ui/lib/layer-stack'

export const useLayerOpen = ({ open, defaultOpen, onOpenChange }: LayerOpenProps): LayerOpenState => {
  const chain = use(LayerChainContext)
  const id = useId()
  const [ownOpen, setOwnOpen] = useState(defaultOpen ?? false)
  const isOpen = open ?? ownOpen

  const setOpen = useCallback(
    (next: boolean) => {
      if (open === undefined) setOwnOpen(next)
      onOpenChange?.(next)
    },
    [open, onOpenChange],
  )

  const closeRef = useRef<(() => void) | null>(null)
  useEffect(() => {
    closeRef.current = () => setOpen(false)
  })

  useEffect(() => {
    if (!isOpen) return
    return enterLayer(id, chain, () => closeRef.current?.())
  }, [isOpen, id, chain])

  const nested = useMemo(() => [...chain, id], [chain, id])
  return { open: isOpen, setOpen, chain: nested }
}
