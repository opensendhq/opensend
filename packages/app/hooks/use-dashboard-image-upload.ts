import {
  DASHBOARD_IMAGE_UPLOAD_FAILED,
  dashboardImageRefusedLine,
} from '@/constants/dashboard-images'
import { dashboardBase64 } from '@/lib/dashboard-files'
import { dashboardFailureText } from '@/lib/dashboard-toasts'
import type {
  DashboardImageUpload,
  DashboardImageUploadProblem,
  UseDashboardImageUploadOptions,
} from '@/types/interfaces/dashboard-images'
import { DASHBOARD_IMAGE_MAX_BYTES } from '@repo/api/constants/dashboard-images'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { EDITOR_IMAGE_KINDS } from '@repo/ui/constants/image-crop'
import { cropAcceptAttribute, preflightImageFile } from '@repo/ui/lib/image-preflight'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'

export function useDashboardImageUpload({
  scope,
  onUploaded,
}: UseDashboardImageUploadOptions): DashboardImageUpload {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const fileRef = useRef<HTMLInputElement>(null)
  const sending = useRef(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<DashboardImageUploadProblem | null>(null)
  const upload = useMutation(api.images.upload.mutationOptions())

  const refuse = (title: string, description: string, text: string) => {
    toast.error(title, { description })
    setProblem({ scope, text })
  }

  const take = async (file: File | undefined) => {
    if (!file || sending.current) return
    sending.current = true
    setBusy(true)
    setProblem(null)
    try {
      const checked = await preflightImageFile(
        file,
        EDITOR_IMAGE_KINDS.DESIGN_IMAGE,
        DASHBOARD_IMAGE_MAX_BYTES,
      )
      if (!checked.ok) {
        refuse(checked.message, checked.description, dashboardImageRefusedLine(checked.message))
        return
      }
      const image = await upload.mutateAsync({
        name: file.name,
        content: dashboardBase64(new Uint8Array(await checked.file.arrayBuffer())),
      })
      queryClient.setQueryData(api.images.get.queryKey({ id: image.id }), image)
      await queryClient.invalidateQueries(api.images.list.pathFilter())
      onUploaded(image)
    } catch (error) {
      const reason = dashboardFailureText(error)
      refuse(DASHBOARD_IMAGE_UPLOAD_FAILED, reason, reason)
    } finally {
      sending.current = false
      setBusy(false)
    }
  }

  return {
    fileRef,
    accept: cropAcceptAttribute(EDITOR_IMAGE_KINDS.DESIGN_IMAGE),
    busy,
    problem: problem?.scope === scope ? problem.text : '',
    choose: () => fileRef.current?.click(),
    take,
  }
}
