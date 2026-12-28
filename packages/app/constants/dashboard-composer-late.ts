import type { DashboardComposerProps } from '@/types/interfaces/dashboard-composer'
import { lazyChunk } from '@repo/ui/lib/lazy-chunk'
import type { ChunkLoad, LateLoad, LatePart } from '@repo/ui/types/types/lib'

const loadComposer: LateLoad<DashboardComposerProps> = () =>
  import('@/components/dashboard/dashboard-composer').then((module) => ({
    default: module.DashboardComposer,
  }))

export const DASHBOARD_COMPOSER: LatePart<DashboardComposerProps> = lazyChunk(loadComposer)

export const DASHBOARD_COMPOSER_WARM_LOADS: ChunkLoad[] = [loadComposer]

export const DASHBOARD_COMPOSER_UNNEEDED: ChunkLoad[] = []
