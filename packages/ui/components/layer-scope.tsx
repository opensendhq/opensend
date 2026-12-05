import { LayerChainContext } from '#ui/lib/layer-chain-context'
import { useLayerPresence } from '#ui/hooks/use-layer-presence'
import type { LayerScopeProps } from '#ui/types/interfaces/ui'

export function LayerScope({ children }: LayerScopeProps) {
  const chain = useLayerPresence()
  return <LayerChainContext value={chain}>{children}</LayerChainContext>
}
