import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import {
  inboxAddressOf,
  inboxDomainOf,
  inboxDomainsOf,
  inboxesNeverArrive,
  inboxForwards,
  inboxLocalFits,
} from '@/lib/dashboard-inbox-address'
import {
  DASHBOARD_NOT_LOADED_DESCRIPTION,
  DASHBOARD_NOT_LOADED_TITLE,
  DASHBOARD_RETRY_LABEL,
} from '@/constants/dashboard-live'
import type { DashboardInboxCreateDialogProps } from '@/types/interfaces/dashboard-inboxes'
import { DashboardInboxFields } from '@/components/dashboard/dashboard-inbox-fields'
import { DASHBOARD_DOMAIN_STATUSES } from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_LIST_LIMIT } from '@/constants/dashboard-list-windows'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useDashboardServerWay } from '@/hooks/use-dashboard-server-way'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DASHBOARD_INBOX_BLANK } from '@/constants/dashboard-inbox-copy'
import { DASHBOARD_CREATE_CANCEL, dashboardNothingArrives } from '@/constants/dashboard-lists'
import { useResetOnOpen } from '@repo/ui/hooks/use-reset-on-open'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { ArrowClockwise, GlobeSimple } from '@phosphor-icons/react'
import { EMPTY_SLOT_SIZES } from '@repo/ui/constants/ui'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { toast } from '@repo/ui/lib/toast'
import { useNavigate } from 'react-router'
import { useState } from 'react'

export function DashboardInboxCreateDialog({
  open,
  onOpenChange,
}: DashboardInboxCreateDialogProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [values, setValues] = useState(DASHBOARD_INBOX_BLANK)
  useResetOnOpen(open, () => setValues(DASHBOARD_INBOX_BLANK))

  const domains = useQuery(
    api.domains.list.queryOptions(
      { status: DASHBOARD_DOMAIN_STATUSES.VERIFIED, limit: DASHBOARD_LIST_LIMIT },
      { enabled: open },
    ),
  )
  const way = useDashboardServerWay()
  const turnsOn = Boolean(way?.receiver)
  const choices = inboxDomainsOf(domains.data?.data, turnsOn)
  const domain = inboxDomainOf(values, choices)
  const neverArrives = inboxesNeverArrive(choices, way)

  const create = useMutation(
    api.inboxes.create.mutationOptions({
      onSuccess: (inbox) => {
        queryClient.setQueryData(api.inboxes.get.queryKey({ id: inbox.id }), inbox)
        void queryClient.invalidateQueries(api.inboxes.pathFilter())
        toast.success(m['dashboard.inboxes.created'](), {
          description: inbox.receiving
            ? m['dashboard.inboxes.createdLine']({ address: inbox.address })
            : inbox.receivingAddress
              ? m['dashboard.inboxes.createdForwardLine']()
              : turnsOn
                ? m['dashboard.inboxes.createdOffLine']({ domain: domain?.name ?? inbox.address })
                : m['dashboard.inboxes.createdWaitingLine']({
                    domain: domain?.name ?? inbox.address,
                  }),
        })
        void navigate(dashboardPath(DASHBOARD_SCREENS.INBOX, inbox.id), { viewTransition: true })
      },
      onError: dashboardFailed(m['dashboard.inboxes.notCreated']()),
    }),
  )
  const ready =
    inboxLocalFits(values.local) && domain !== undefined && !neverArrives && !create.isPending

  const submit = () => {
    if (!ready || domain === undefined) return
    create.mutate({
      address: inboxAddressOf(values.local, domain.name),
      name: values.name.trim() || undefined,
      fromName: values.fromName.trim() || undefined,
      forwarding: inboxForwards(values, domain) || undefined,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        frameTitle={m['dashboard.inboxes.newInbox']()}
        onFormSubmit={submit}
        frameActions={
          <>
            <DialogClose asChild>
              <Button type="button" variant="ghost">
                {DASHBOARD_CREATE_CANCEL()}
              </Button>
            </DialogClose>
            <Button type="submit" defaultAction data-demo="create-submit" disabled={!ready}>
              {m['dashboard.inboxes.createInbox']()}
            </Button>
          </>
        }
      >
        <DialogHeader>
          <DialogTitle>{m['dashboard.inboxes.newInbox']()}</DialogTitle>
          <DialogDescription>{m['dashboard.inboxes.newInboxLine']()}</DialogDescription>
        </DialogHeader>
        {domains.isError && !domains.data ? (
          <EmptySlot
            icon={ArrowClockwise}
            size={EMPTY_SLOT_SIZES.COMPACT}
            title={DASHBOARD_NOT_LOADED_TITLE()}
            description={DASHBOARD_NOT_LOADED_DESCRIPTION()}
            action={{
              label: DASHBOARD_RETRY_LABEL(),
              onClick: () => void domains.refetch(),
              retry: true,
            }}
          />
        ) : domains.data && choices.length === 0 ? (
          <EmptySlot
            icon={GlobeSimple}
            size={EMPTY_SLOT_SIZES.COMPACT}
            title={m['dashboard.inboxes.noDomainTitle']()}
            description={m['dashboard.inboxes.noDomainLine']()}
            action={{
              label: m['dashboard.inboxes.openDomains'](),
              href: dashboardPath(DASHBOARD_SCREENS.DOMAINS),
              icon: GlobeSimple,
            }}
          />
        ) : neverArrives ? (
          <EmptySlot
            size={EMPTY_SLOT_SIZES.COMPACT}
            {...dashboardNothingArrives(way?.name ?? '')}
          />
        ) : (
          <DashboardInboxFields values={values} domains={choices} onChange={setValues} />
        )}
      </DialogContent>
    </Dialog>
  )
}
