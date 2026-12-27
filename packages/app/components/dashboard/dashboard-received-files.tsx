import {
  DASHBOARD_RECEIVED_FILE_FAILED,
  DASHBOARD_RECEIVED_FILE_NO_LINK,
  DASHBOARD_RECEIVED_FILE_NOT_REMOVED,
  DASHBOARD_RECEIVED_FILE_REMOVE,
  DASHBOARD_RECEIVED_FILE_REMOVE_DESCRIPTION,
  DASHBOARD_RECEIVED_FILE_REMOVED,
  DASHBOARD_RECEIVED_FILE_REMOVED_DESCRIPTION,
  dashboardReceivedFileRemoveTitle,
} from '@/constants/dashboard-mail-copy'
import type {
  DashboardReceivedFile,
  DashboardReceivedFilesProps,
} from '@/types/interfaces/dashboard'
import { DashboardReceivedFilesTable } from '@/components/dashboard/dashboard-received-files-table'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { receivedFileOf } from '@/lib/dashboard-received-rows'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { toast } from '@repo/ui/lib/toast'
import { useState } from 'react'

export function DashboardReceivedFiles({ emailId, files, loading }: DashboardReceivedFilesProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const [asking, setAsking] = useState<string | null>(null)
  const [doomed, setDoomed] = useState<DashboardReceivedFile | null>(null)
  const remove = useMutation(
    api.inbound.update.mutationOptions({
      onSuccess: () => {
        void queryClient.invalidateQueries(api.inbound.pathFilter())
        void queryClient.invalidateQueries(api.workspace.pathFilter())
        setDoomed(null)
        toast.success(DASHBOARD_RECEIVED_FILE_REMOVED(), {
          description: DASHBOARD_RECEIVED_FILE_REMOVED_DESCRIPTION(),
        })
      },
      onError: dashboardFailed(DASHBOARD_RECEIVED_FILE_NOT_REMOVED()),
    }),
  )

  const download = (file: DashboardReceivedFile) => {
    setAsking(file.id)
    queryClient
      .query(
        api.inbound.attachment.queryOptions({ id: emailId, attachment: file.id }, { staleTime: 0 }),
      )
      .then((link) => {
        if (!link.downloadUrl) {
          toast.error(DASHBOARD_RECEIVED_FILE_FAILED(), {
            description: DASHBOARD_RECEIVED_FILE_NO_LINK(),
          })
          return
        }
        window.location.assign(link.downloadUrl)
      })
      .catch(dashboardFailed(DASHBOARD_RECEIVED_FILE_FAILED()))
      .finally(() => setAsking(null))
  }

  return (
    <>
      <DashboardReceivedFilesTable
        files={files?.map(receivedFileOf)}
        loading={loading}
        asking={asking}
        onDownload={download}
        onRemove={setDoomed}
        removing={remove.isPending}
      />
      <DashboardRemoveDialog
        open={doomed !== null}
        onOpenChange={(open) => {
          if (!open) setDoomed(null)
        }}
        title={dashboardReceivedFileRemoveTitle(doomed?.name ?? '')}
        description={DASHBOARD_RECEIVED_FILE_REMOVE_DESCRIPTION()}
        actionLabel={DASHBOARD_RECEIVED_FILE_REMOVE()}
        busy={remove.isPending}
        onConfirm={() => {
          if (doomed) remove.mutate({ id: emailId, removeAttachments: [doomed.id] })
        }}
      />
    </>
  )
}
