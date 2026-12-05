import {
  DASHBOARD_PROPERTY_HINTS,
  dashboardFallbackFields,
  propertyValueOf,
} from '@/constants/dashboard-people'
import { DashboardCreateDialog } from '@/components/dashboard/dashboard-create-dialog'
import type { DashboardRecordEditProps } from '@/types/interfaces/dashboard-people'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { toast } from '@repo/ui/lib/toast'

export function DashboardContactPropertyEdit({ id, onClose }: DashboardRecordEditProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const property = useQuery(
    api.contactProperties.get.queryOptions({ id: id ?? '' }, { enabled: id !== null }),
  )
  const update = useMutation(
    api.contactProperties.update.mutationOptions({
      onSuccess: (saved) => {
        void queryClient.invalidateQueries(api.contactProperties.pathFilter())
        toast.success('Property saved', {
          description:
            saved.fallback === null
              ? `${saved.key} has no fallback now.`
              : `${saved.key} falls back to ${String(saved.fallback)}.`,
        })
      },
      onError: dashboardFailed('Property not saved'),
    }),
  )
  const data = id === null ? undefined : property.data

  return (
    <DashboardCreateDialog
      open={data !== undefined}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={data ? `Fallback of ${data.key}` : 'Fallback'}
      description="Used for a contact with no value."
      fields={data ? dashboardFallbackFields(data) : []}
      submitLabel="Save fallback"
      onCreate={(values) => {
        if (!data) return undefined
        const text = values.fallback ?? ''
        const fallback = text ? propertyValueOf(data.type, text) : null
        if (fallback === undefined) {
          toast.error('Property not saved', { description: DASHBOARD_PROPERTY_HINTS[data.type] })
          return Promise.reject(new Error(DASHBOARD_PROPERTY_HINTS[data.type]))
        }
        return update.mutateAsync({ id: data.id, fallback })
      }}
    />
  )
}
