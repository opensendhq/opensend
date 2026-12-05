import { LayerChainContext } from '#ui/lib/layer-chain-context'
import { use, useEffect, useId, useMemo } from 'react'
import { enterLayer } from '#ui/lib/layer-stack'

export const useLayerPresence = (): readonly string[] => {
  const chain = use(LayerChainContext)
  const id = useId()

  useEffect(() => enterLayer(id, chain, null), [id, chain])

  return useMemo(() => [...chain, id], [chain, id])
}
