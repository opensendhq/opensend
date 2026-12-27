import type { ChunkLoad } from '#ui/types/types/lib'
import { warmChunks } from '#ui/lib/warm-chunks'
import { useEffect } from 'react'

export function useWarmChunks(loads: ChunkLoad[]): void {
  useEffect(() => warmChunks(loads), [loads])
}
