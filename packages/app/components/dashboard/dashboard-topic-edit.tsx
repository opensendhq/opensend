import { DashboardCreateDialog } from '@/components/dashboard/dashboard-create-dialog'
import type { DashboardRecordEditProps } from '@/types/interfaces/dashboard-people'
import { DASHBOARD_TOPIC_VISIBILITIES } from '@repo/api/constants/dashboard-people'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { dashboardTopicFields } from '@/constants/dashboard-people'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { toast } from '@repo/ui/lib/toast'

export function DashboardTopicEdit({ id, onClose }: DashboardRecordEditProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const topic = useQuery(api.topics.get.queryOptions({ id: id ?? '' }, { enabled: id !== null }))
  const update = useMutation(
    api.topics.update.mutationOptions({
      onSuccess: (saved) => {
        void queryClient.invalidateQueries(api.topics.pathFilter())
        toast.success('Topic saved', { description: `Readers see it as ${saved.name}.` })
      },
      onError: dashboardFailed('Topic not saved'),
    }),
  )
  const data = id === null ? undefined : topic.data

  return (
    <DashboardCreateDialog
      open={data !== undefined}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title="Edit topic"
      description="Who gets it by default cannot change."
      fields={dashboardTopicFields(data)}
      submitLabel="Save topic"
      onCreate={(values) =>
        data
          ? update.mutateAsync({
              id: data.id,
              name: values.name ?? data.name,
              description: values.description ?? '',
              visibility:
                values.visibility === DASHBOARD_TOPIC_VISIBILITIES.PRIVATE
                  ? DASHBOARD_TOPIC_VISIBILITIES.PRIVATE
                  : DASHBOARD_TOPIC_VISIBILITIES.PUBLIC,
            })
          : undefined
      }
    />
  )
}
