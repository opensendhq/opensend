import { AdminFacts } from '@/components/admin-facts'
import { AdminLoadFailed } from '@/components/admin-load-failed'
import { ADMIN_SLOW_POLL_MS } from '@/constants/admin'
import {
  ADMIN_ORDER_COLUMNS,
  ADMIN_SUBSCRIPTION_COLUMNS,
  ADMIN_USAGE_COLUMNS,
} from '@/constants/admin-columns'
import {
  ADMIN_COUNTS_COLUMNS,
  ADMIN_QUERY_KEYS,
  ADMIN_QUERY_SCOPE,
  ADMIN_STACK_CLASS,
} from '@/constants/admin-data'
import { adminWorkspaceBillingRead } from '@/lib/admin-api'
import { adminDataOf } from '@/lib/admin-data'
import {
  adminBillingCustomerFacts,
  adminBillingPlanFacts,
  adminBillingTotalFacts,
} from '@/lib/admin-facts'
import { adminCount } from '@/lib/admin-format'
import { adminReachText } from '@/lib/admin-out-of-reach'
import { adminOrderItem, adminSubscriptionItem, adminUsageItem } from '@/lib/admin-rows'
import type { AdminWorkspacePartProps } from '@/types/interfaces/admin-data'
import {
  ArrowClockwise,
  ChartBar,
  CreditCard,
  PlugsConnected,
  Receipt,
  UserCircle,
} from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { Skeleton } from '@repo/ui/components/skeleton'
import { useQuery } from '@tanstack/react-query'

export function AdminWorkspaceBilling({ workspace, loading }: AdminWorkspacePartProps) {
  const id = workspace?.id ?? ''
  const billing = useQuery({
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.WORKSPACE_BILLING, id],
    queryFn: () => adminDataOf(adminWorkspaceBillingRead(id)),
    enabled: Boolean(id),
    refetchInterval: ADMIN_SLOW_POLL_MS,
  })

  if (loading || !workspace) return <Skeleton className="rounded-surface h-64 w-full" />

  const data = billing.data
  const polar = data?.connected && data.reachable ? data : null

  return (
    <div className={ADMIN_STACK_CLASS}>
      <div>
        <SectionHeading
          title={m['admin.billing.planTitle']()}
          description={m['admin.billing.planDescription']()}
        />
        <AdminFacts items={adminBillingPlanFacts(workspace, data)} />
      </div>
      {billing.isError && !billing.data ? (
        <AdminLoadFailed
          message={adminReachText(billing.error)}
          onRetry={() => void billing.refetch()}
        />
      ) : null}
      {billing.isPending ? <Skeleton className="rounded-surface h-48 w-full" /> : null}
      {data && !data.connected ? (
        <EmptySlot
          framed
          icon={PlugsConnected}
          title={m['admin.billing.offTitle']()}
          description={m['admin.billing.offDescription']()}
        />
      ) : null}
      {data?.connected && !data.reachable ? (
        <EmptySlot
          framed
          icon={PlugsConnected}
          title={m['admin.billing.unreachableTitle']()}
          description={m['admin.billing.unreachableDescription']()}
          action={{
            label: m['admin.list.retry'](),
            icon: ArrowClockwise,
            onClick: () => void billing.refetch(),
            retry: true,
          }}
        />
      ) : null}
      {polar ? (
        <>
          <div>
            <SectionHeading
              title={m['admin.billing.customerTitle']()}
              description={m['admin.billing.customerDescription']()}
            />
            {polar.customer ? (
              <AdminFacts items={adminBillingCustomerFacts(polar.customer)} />
            ) : (
              <EmptySlot
                framed
                icon={UserCircle}
                title={m['admin.billing.noCustomerTitle']()}
                description={m['admin.billing.noCustomerDescription']()}
              />
            )}
          </div>
          {polar.totals.length ? (
            <div>
              <SectionHeading
                title={m['admin.billing.totalsTitle']()}
                description={
                  polar.ordersShown < polar.ordersTotal
                    ? m['admin.billing.totalsPartly']({ count: adminCount(polar.ordersShown) })
                    : m['admin.billing.totalsDescription']()
                }
              />
              <AdminFacts items={adminBillingTotalFacts(polar.totals)} columns={ADMIN_COUNTS_COLUMNS} />
            </div>
          ) : null}
          <div>
            <SectionHeading
              title={m['admin.billing.subscriptionsTitle']()}
              description={m['admin.billing.subscriptionsDescription']()}
            />
            <DataTable
              items={polar.subscriptions.map(adminSubscriptionItem)}
              columns={ADMIN_SUBSCRIPTION_COLUMNS()}
              itemKey={(row) => row.id}
              rowLabel={(row) => row.product}
              empty={{
                icon: CreditCard,
                title: m['admin.billing.noSubscriptionsTitle'](),
                description: m['admin.billing.noSubscriptionsDescription'](),
              }}
            />
          </div>
          <div>
            <SectionHeading
              title={m['admin.billing.ordersTitle']()}
              description={
                polar.ordersShown < polar.ordersTotal
                  ? m['admin.billing.ordersPartly']({
                      shown: adminCount(polar.ordersShown),
                      total: adminCount(polar.ordersTotal),
                    })
                  : m['admin.billing.ordersDescription']()
              }
            />
            <DataTable
              items={polar.orders.map(adminOrderItem)}
              columns={ADMIN_ORDER_COLUMNS()}
              itemKey={(row) => row.id}
              rowLabel={(row) => row.product}
              empty={{
                icon: Receipt,
                title: m['admin.billing.noOrdersTitle'](),
                description: m['admin.billing.noOrdersDescription'](),
              }}
            />
          </div>
        </>
      ) : null}
      {data ? (
        <div>
          <SectionHeading
            title={m['admin.billing.usageTitle']()}
            description={m['admin.billing.usageDescription']()}
          />
          <DataTable
            items={data.usage.map(adminUsageItem)}
            columns={ADMIN_USAGE_COLUMNS()}
            itemKey={(row) => row.id}
            rowLabel={(row) => row.kind}
            empty={{
              icon: ChartBar,
              title: m['admin.billing.noUsageTitle'](),
              description: m['admin.billing.noUsageDescription'](),
            }}
          />
        </div>
      ) : null}
    </div>
  )
}
