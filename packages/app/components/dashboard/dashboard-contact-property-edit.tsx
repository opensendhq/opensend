import {
  DASHBOARD_PROPERTY_HINTS,
  dashboardFallbackFields,
  propertyValueOf,
} from '@/constants/dashboard-people'
import { DashboardCreateDialog } from '@/components/dashboard/dashboard-create-dialog'
import type { DashboardRecordEditProps } from '@/types/interfaces/dashboard-people'
import { m } from '@repo/messages/paraglide/messages'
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
        toast.success(m['dashboard.contactPropertyEdit.propertySaved'](), {
          description:
            saved.fallback === null
              ? m['dashboard.contactPropertyEdit.hasNoFallbackNow']({ key: saved.key })
              : m['dashboard.contactPropertyEdit.fallsBackTo']({
                  key: saved.key,
                  fallback: String(saved.fallback),
                }),
        })
      },
      onError: dashboardFailed(m['dashboard.contactPropertyEdit.propertyNotSaved']()),
    }),
  )
  const data = id === null ? undefined : property.data

  return (
    <DashboardCreateDialog
      open={data !== undefined}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={
        data
          ? m['dashboard.contactPropertyEdit.fallbackOf']({ key: data.key })
          : m['dashboard.contactPropertyEdit.fallback']()
      }
      description={m['dashboard.contactPropertyEdit.usedForAContact']()}
      fields={data ? dashboardFallbackFields(data) : []}
      submitLabel={m['dashboard.contactPropertyEdit.saveFallback']()}
      onCreate={(values) => {
        if (!data) return undefined
        const text = values.fallback ?? ''
        const fallback = text ? propertyValueOf(data.type, text) : null
        if (fallback === undefined) {
          toast.error(m['dashboard.contactPropertyEdit.propertyNotSaved2'](), {
            description: DASHBOARD_PROPERTY_HINTS[data.type]?.(),
          })
          return Promise.reject(new Error(DASHBOARD_PROPERTY_HINTS[data.type]?.()))
        }
        return update.mutateAsync({ id: data.id, fallback })
      }}
    />
  )
}
