import { DashboardReceivedFilesTable } from '@/components/dashboard/dashboard-received-files-table'
import {
  DASHBOARD_RECEIVED_FILE_FAILED,
  DASHBOARD_RECEIVED_FILE_NO_LINK,
} from '@/constants/dashboard-mail-copy'
import { receivedFileOf } from '@/lib/dashboard-rows'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import type {
  DashboardReceivedFile,
  DashboardReceivedFilesProps,
} from '@/types/interfaces/dashboard'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { toast } from '@repo/ui/lib/toast'
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

export function DashboardReceivedFiles({ emailId, files, loading }: DashboardReceivedFilesProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const [asking, setAsking] = useState<string | null>(null)

  const download = (file: DashboardReceivedFile) => {
    setAsking(file.id)
    queryClient
      .fetchQuery(
        api.inbound.inspect.queryOptions({ id: emailId, attachment: file.id }, { staleTime: 0 }),
      )
      .then((found) => {
        const [link] = found.data
        if (!link?.downloadUrl) {
          toast.error(DASHBOARD_RECEIVED_FILE_FAILED, {
            description: DASHBOARD_RECEIVED_FILE_NO_LINK,
          })
          return
        }
        window.location.assign(link.downloadUrl)
      })
      .catch(dashboardFailed(DASHBOARD_RECEIVED_FILE_FAILED))
      .finally(() => setAsking(null))
  }

  return (
    <DashboardReceivedFilesTable
      files={files?.map(receivedFileOf)}
      loading={loading}
      asking={asking}
      onDownload={download}
    />
  )
}
