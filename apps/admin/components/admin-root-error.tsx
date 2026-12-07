import { AdminNotFound } from '@/components/admin-not-found'
import { AdminStatePage } from '@/components/admin-state-page'
import { ADMIN_NOT_FOUND_STATUS } from '@/constants/admin'
import type { AdminRootErrorProps } from '@/types/interfaces/admin'
import { ArrowClockwise, Warning } from '@phosphor-icons/react'
import { DashboardHydrateFallback } from '@repo/app/components/dashboard/dashboard-hydrate-fallback'
import { m } from '@repo/messages/paraglide/messages'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { useHydrated } from '@repo/ui/hooks/use-hydrated'
import { isRouteErrorResponse } from 'react-router'

export function AdminRootError({ error }: AdminRootErrorProps) {
  const hydrated = useHydrated()

  if (!hydrated) return <DashboardHydrateFallback />
  if (isRouteErrorResponse(error) && error.status === ADMIN_NOT_FOUND_STATUS) {
    return <AdminNotFound />
  }

  return (
    <AdminStatePage>
      <EmptySlot
        page
        icon={Warning}
        title={m['admin.broken.title']()}
        description={m['admin.broken.description']()}
        action={{
          label: m['admin.broken.reload'](),
          icon: ArrowClockwise,
          onClick: () => window.location.reload(),
        }}
      />
    </AdminStatePage>
  )
}
