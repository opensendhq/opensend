import { DashboardProvider } from '@repo/client/providers/dashboard-provider'
import { DashboardPrefetch } from '@/components/dashboard/dashboard-prefetch'
import { DashboardFrame } from '@/components/dashboard/dashboard-frame'
import { ImageCropHost } from '@repo/ui/components/image-crop-host'
import { useDashboardOpening } from '@/hooks/use-dashboard-opening'

export function DashboardLayout() {
  useDashboardOpening()

  return (
    <DashboardProvider>
      <DashboardFrame />
      <DashboardPrefetch />
      <ImageCropHost />
    </DashboardProvider>
  )
}
