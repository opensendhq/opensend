import type {
  DashboardImageUpload,
  DashboardImageUploadProblem,
  UseDashboardImageUploadOptions,
} from '@/types/interfaces/dashboard-images'
import {
  DASHBOARD_IMAGE_UPLOAD_FAILED,
  DASHBOARD_IMAGE_UPLOADS_AT_ONCE,
  dashboardImageRefusedLine,
} from '@/constants/dashboard-images'
import { cropAcceptAttribute, preflightImageFile } from '@repo/ui/lib/image-preflight'
import { DASHBOARD_IMAGE_MAX_BYTES } from '@repo/api/constants/dashboard-images'
import type { DashboardImageTaken } from '@/types/types/dashboard-images'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { EDITOR_IMAGE_KINDS } from '@repo/ui/constants/image-crop'
import { dashboardFailureText } from '@/lib/dashboard-toasts'
import { imageUploadNotice } from '@/lib/dashboard-images'
import { dashboardBase64 } from '@/lib/dashboard-files'
import { fitImageFile } from '@repo/ui/lib/image-fit'
import { inLanes } from '@repo/api/lanes'
import { toast } from '@repo/ui/lib/toast'
import { useRef, useState } from 'react'

export function useDashboardImageUpload({
  scope,
  announce = false,
  onUploaded,
}: UseDashboardImageUploadOptions): DashboardImageUpload {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const fileRef = useRef<HTMLInputElement>(null)
  const sending = useRef(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<DashboardImageUploadProblem | null>(null)
  const upload = useMutation(api.images.upload.mutationOptions())

  const sendOne = async (file: File): Promise<DashboardImageTaken> => {
    const checked = await preflightImageFile(file, EDITOR_IMAGE_KINDS.DESIGN_IMAGE)
    const fitted = checked.ok ? await fitImageFile(checked, DASHBOARD_IMAGE_MAX_BYTES) : checked
    if (!fitted.ok) {
      return {
        ok: false,
        name: file.name,
        message: fitted.message,
        description: fitted.description,
        line: dashboardImageRefusedLine(fitted.message),
      }
    }
    try {
      const image = await upload.mutateAsync({
        name: fitted.file.name,
        content: dashboardBase64(new Uint8Array(await fitted.file.arrayBuffer())),
      })
      queryClient.setQueryData(api.images.get.queryKey({ id: image.id }), image)
      return { ok: true, image, change: fitted.change }
    } catch (error) {
      const reason = dashboardFailureText(error)
      return {
        ok: false,
        name: file.name,
        message: DASHBOARD_IMAGE_UPLOAD_FAILED(),
        description: reason,
        line: reason,
      }
    }
  }

  const take = async (files: File[]) => {
    if (files.length === 0 || sending.current) return
    sending.current = true
    setBusy(true)
    setProblem(null)
    try {
      const taken = await inLanes(files, DASHBOARD_IMAGE_UPLOADS_AT_ONCE, sendOne)
      void queryClient.invalidateQueries(api.images.list.pathFilter())
      const unsent = taken.find((each) => !each.ok)
      if (unsent && !unsent.ok) setProblem({ scope, text: unsent.line })
      const notice = imageUploadNotice(taken, announce)
      if (notice?.failed) toast.error(notice.title, { description: notice.description })
      else if (notice) toast.success(notice.title, { description: notice.description })
      for (const each of taken) if (each.ok) onUploaded?.(each.image)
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
    takeOne: (file) => take(file ? [file] : []),
  }
}
