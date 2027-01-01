import type { DashboardBillingPort } from '#api/types/interfaces/dashboard'

const unasked = async (): Promise<never> => {
  throw new Error('nobody should have asked the payment service this')
}

export const billingStub = (over: Partial<DashboardBillingPort> = {}): DashboardBillingPort => ({
  managed: false,
  sold: (planId) => planId !== 'free',
  customer: async ({ workspaceId, known }) => known ?? `cus_${workspaceId}`,
  mailTo: async () => {},
  checkout: async () => 'https://pay.example.com',
  portal: async () => 'https://pay.example.com/portal',
  invoices: async () => [],
  invoice: async () => null,
  upcoming: async () => null,
  card: async () => null,
  preview: unasked,
  move: unasked,
  report: async () => {},
  forget: async () => true,
  read: async () => ({ verified: false, change: null }),
  ...over,
})
