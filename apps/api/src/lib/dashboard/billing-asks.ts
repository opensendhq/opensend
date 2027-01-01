import { DASHBOARD_NOTICE_ASK_MS } from '#api/constants/dashboard-notices'
import { DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { refused } from '#api/lib/dashboard/errors'
import type { DashboardBillingInvoice, DashboardPorts } from '#api/types/interfaces/dashboard'

export class BillingHeldOff extends Error {}

const answeredSoon = async <Answer>(asking: Promise<Answer>): Promise<Answer> => {
  let timer: ReturnType<typeof setTimeout> | undefined
  const late = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(
      () => reject(refused(DASHBOARD_REFUSALS.BILLING_UNREACHABLE)),
      DASHBOARD_NOTICE_ASK_MS,
    )
  })
  try {
    return await Promise.race([asking, late])
  } finally {
    clearTimeout(timer)
  }
}

export const askingBilling = (ports: DashboardPorts): DashboardPorts => {
  const { billing } = ports
  if (!billing) return ports
  const invoices = new Map<string, Promise<DashboardBillingInvoice | null>>()
  let failed = false
  const asked = async <Answer>(ask: () => Promise<Answer>): Promise<Answer> => {
    if (failed) throw new BillingHeldOff()
    try {
      return await answeredSoon(ask())
    } catch (cause) {
      failed = true
      throw cause
    }
  }
  const invoiceOnce = (id: string): Promise<DashboardBillingInvoice | null> => {
    const asking = invoices.get(id) ?? asked(() => billing.invoice(id))
    invoices.set(id, asking)
    return asking
  }
  return {
    ...ports,
    billing: {
      ...billing,
      invoice: invoiceOnce,
      upcoming: (id) => asked(() => billing.upcoming(id)),
      card: (id) => asked(() => billing.card(id)),
    },
  }
}
