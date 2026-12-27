import type { LatePart } from '@repo/ui/types/types/lib'
import { lazyPart } from '@repo/ui/lib/lazy-chunk'

export const DASHBOARD_SIGN_IN_ART: LatePart<object> = lazyPart(() =>
  import('@/components/dashboard/dashboard-sign-in-art').then((module) => ({
    default: module.DashboardSignInArt,
  })),
)
