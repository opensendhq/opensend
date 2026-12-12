import {
  DASHBOARD_DESIGN_FONT_UPLOAD_FAILED,
  DASHBOARD_DESIGN_FONT_UPLOADED_DESCRIPTION,
  DASHBOARD_DESIGN_FONT_UPLOADED_TITLE,
  designFontTooLarge,
} from '@/constants/dashboard-design'
import { dashboardBase64 } from '@/lib/dashboard-files'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import type { DashboardFontUpload } from '@/types/interfaces/dashboard-design'
import type { DashboardApiImage } from '@/types/types/dashboard-api'
import {
  DASHBOARD_IMAGE_MAX_BYTES,
  DASHBOARD_IMAGE_MAX_MEGABYTES,
} from '@repo/api/constants/dashboard-images'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRef } from 'react'

export function useDashboardFontUpload(
  onUploaded: (font: DashboardApiImage) => void,
): DashboardFontUpload {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const fileRef = useRef<HTMLInputElement>(null)
  const upload = useMutation(
    api.images.upload.mutationOptions({
      onSuccess: (font) => {
        void queryClient.invalidateQueries(api.images.list.pathFilter())
        toast.success(DASHBOARD_DESIGN_FONT_UPLOADED_TITLE(), {
          description: DASHBOARD_DESIGN_FONT_UPLOADED_DESCRIPTION(),
        })
        onUploaded(font)
      },
      onError: dashboardFailed(DASHBOARD_DESIGN_FONT_UPLOAD_FAILED()),
    }),
  )

  const take = async (file: File | undefined): Promise<void> => {
    if (!file) return
    if (file.size > DASHBOARD_IMAGE_MAX_BYTES) {
      toast.error(DASHBOARD_DESIGN_FONT_UPLOAD_FAILED(), {
        description: designFontTooLarge(DASHBOARD_IMAGE_MAX_MEGABYTES),
      })
      return
    }
    upload.mutate({
      name: file.name,
      content: dashboardBase64(new Uint8Array(await file.arrayBuffer())),
    })
  }

  return {
    fileRef,
    busy: upload.isPending,
    choose: () => fileRef.current?.click(),
    take,
  }
}
