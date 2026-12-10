import { DashboardFrame } from '@/components/dashboard/dashboard-frame'
import { DashboardProvider } from '@repo/client/providers/dashboard-provider'
import { ImageCropDialog } from '@repo/ui/components/image-crop-dialog'

export function DashboardLayout() {
  return (
    <DashboardProvider>
      <DashboardFrame />
      <ImageCropDialog />
    </DashboardProvider>
  )
}
