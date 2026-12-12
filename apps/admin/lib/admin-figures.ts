import { adminCount, adminShare } from '@/lib/admin-format'
import type { AdminFigure } from '@/types/interfaces/admin-data'
import type {
  AdminOverviewBody,
  AdminSendingCounts,
  AdminVisitsSummary,
} from '@repo/api/types/interfaces/admin-contract'
import { m } from '@repo/messages/paraglide/messages'

export const adminOverviewFigures = (data: AdminOverviewBody | undefined): AdminFigure[] => [
  {
    id: 'people',
    label: m['admin.home.people'](),
    value: data ? adminCount(data.people.total) : '',
    detail: data
      ? m['admin.home.addedDetail']({
          added: adminCount(data.people.added),
          before: adminCount(data.people.addedBefore),
        })
      : '',
  },
  {
    id: 'workspaces',
    label: m['admin.home.workspaces'](),
    value: data ? adminCount(data.workspaces.total) : '',
    detail: data
      ? m['admin.home.addedDetail']({
          added: adminCount(data.workspaces.added),
          before: adminCount(data.workspaces.addedBefore),
        })
      : '',
  },
  {
    id: 'paid',
    label: m['admin.home.paid'](),
    value: data ? adminCount(data.paid) : '',
    detail: data
      ? m['admin.home.paidDetail']({ share: adminShare(data.paid, data.workspaces.total) })
      : '',
  },
  {
    id: 'sent',
    label: m['admin.home.sent'](),
    value: data ? adminCount(data.emails.sent) : '',
    detail: data
      ? m['admin.home.sentDetail']({
          before: adminCount(data.emails.sentBefore),
          bounced: adminCount(data.emails.bounced),
          complained: adminCount(data.emails.complained),
        })
      : '',
  },
  {
    id: 'delivered',
    label: m['admin.home.delivered'](),
    value: data ? adminShare(data.emails.delivered, data.emails.sent) : '',
    detail: data
      ? m['admin.home.deliveredDetail']({
          delivered: adminCount(data.emails.delivered),
          sent: adminCount(data.emails.sent),
        })
      : '',
  },
  {
    id: 'visits',
    label: m['admin.home.visits'](),
    value: data ? adminCount(data.visits.visits) : '',
    detail: data
      ? m['admin.home.visitsDetail']({
          visitors: adminCount(data.visits.visitors),
          before: adminCount(data.visits.visitsBefore),
        })
      : '',
  },
]

export const adminVisitFigures = (data: AdminVisitsSummary | undefined): AdminFigure[] => [
  {
    id: 'visits',
    label: m['admin.visits.visits'](),
    value: data ? adminCount(data.visits) : '',
    detail: data ? m['admin.visits.visitsDetail']({ before: adminCount(data.visitsBefore) }) : '',
  },
  {
    id: 'visitors',
    label: m['admin.visits.visitors'](),
    value: data ? adminCount(data.visitors) : '',
    detail: data
      ? m['admin.visits.visitorsDetail']({ before: adminCount(data.visitorsBefore) })
      : '',
  },
  {
    id: 'signedIn',
    label: m['admin.visits.signedIn'](),
    value: data ? adminCount(data.signedIn) : '',
    detail: data
      ? m['admin.visits.signedInDetail']({
          share: adminShare(data.signedIn, data.visits),
          people: adminCount(data.people),
        })
      : '',
  },
  {
    id: 'bots',
    label: m['admin.visits.bots'](),
    value: data ? adminCount(data.bots) : '',
    detail: data ? m['admin.visits.botsDetail']() : '',
  },
]

export const adminSendingFigures = (totals: AdminSendingCounts | undefined): AdminFigure[] => [
  {
    id: 'sent',
    label: m['admin.workspace.sent'](),
    value: totals ? adminCount(totals.sent) : '',
    detail: '',
  },
  {
    id: 'delivered',
    label: m['admin.workspace.delivered'](),
    value: totals ? adminCount(totals.delivered) : '',
    detail: totals
      ? m['admin.workspace.rateOfSent']({ share: adminShare(totals.delivered, totals.sent) })
      : '',
  },
  {
    id: 'bounced',
    label: m['admin.workspace.bounced'](),
    value: totals ? adminCount(totals.bounced) : '',
    detail: totals
      ? m['admin.workspace.rateOfSent']({ share: adminShare(totals.bounced, totals.sent) })
      : '',
  },
  {
    id: 'complained',
    label: m['admin.workspace.complained'](),
    value: totals ? adminCount(totals.complained) : '',
    detail: totals
      ? m['admin.workspace.rateOfSent']({ share: adminShare(totals.complained, totals.sent) })
      : '',
  },
]
