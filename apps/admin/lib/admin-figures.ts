import { ADMIN_ENGAGEMENTS } from '@/constants/admin-data'
import { adminCount, adminShare } from '@/lib/admin-format'
import { adminMailProblems } from '@/lib/admin-system-mails'
import type { AdminFigure } from '@/types/interfaces/admin-data'
import type {
  AdminOverviewBody,
  AdminSendingCounts,
  AdminSystemMailTotals,
  AdminSystemMailsSummary,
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
          opened: adminCount(data.emails.opened),
          clicked: adminCount(data.emails.clicked),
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

const mailShareDetail = (
  data: AdminSystemMailsSummary,
  happened: keyof AdminSystemMailsSummary['totals'],
): string =>
  m['admin.systemMails.shareDetail']({
    share: adminShare(data.totals[happened], data.totals.emails),
    before: adminCount(data.before[happened]),
  })

export const adminMailFigures = (data: AdminSystemMailsSummary | undefined): AdminFigure[] => [
  {
    id: 'sent',
    label: m['admin.systemMails.sent'](),
    value: data ? adminCount(data.totals.emails) : '',
    detail: data
      ? m['admin.systemMails.beforeDetail']({ before: adminCount(data.before.emails) })
      : '',
  },
  {
    id: 'delivered',
    label: m['admin.systemMails.delivered'](),
    value: data ? adminCount(data.totals.delivered) : '',
    detail: data ? mailShareDetail(data, 'delivered') : '',
  },
  {
    id: 'opened',
    label: m['admin.systemMails.opened'](),
    value: data ? adminCount(data.totals.opened) : '',
    detail: data ? mailShareDetail(data, 'opened') : '',
  },
  {
    id: 'clicked',
    label: m['admin.systemMails.clicked'](),
    value: data ? adminCount(data.totals.clicked) : '',
    detail: data ? mailShareDetail(data, 'clicked') : '',
  },
  {
    id: 'problems',
    label: m['admin.systemMails.problems'](),
    value: data ? adminCount(adminMailProblems(data.totals)) : '',
    detail: data
      ? m['admin.systemMails.problemsDetail']({ before: adminCount(adminMailProblems(data.before)) })
      : '',
  },
  {
    id: 'scheduled',
    label: m['admin.systemMails.scheduled'](),
    value: data ? adminCount(data.waiting) : '',
    detail: data
      ? m['admin.systemMails.scheduledDetail']({ count: adminCount(data.givenUp) })
      : '',
  },
]

const letterShareDetail = (
  data: AdminSystemMailTotals,
  happened: keyof AdminSystemMailTotals,
): string =>
  m['admin.workspace.rateOfSent']({ share: adminShare(data[happened], data.emails) })

export const adminLetterFigures = (data: AdminSystemMailTotals | undefined): AdminFigure[] => [
  {
    id: 'sent',
    label: m['admin.systemMails.sent'](),
    value: data ? adminCount(data.emails) : '',
    detail: data ? m['admin.letter.sentDetail']({ count: adminCount(data.delivered) }) : '',
  },
  {
    id: 'opened',
    label: m['admin.systemMails.opened'](),
    value: data ? adminCount(data.opened) : '',
    detail: data ? letterShareDetail(data, 'opened') : '',
  },
  {
    id: 'clicked',
    label: m['admin.systemMails.clicked'](),
    value: data ? adminCount(data.clicked) : '',
    detail: data ? letterShareDetail(data, 'clicked') : '',
  },
  {
    id: 'problems',
    label: m['admin.systemMails.problems'](),
    value: data ? adminCount(adminMailProblems(data)) : '',
    detail: data ? m['admin.letter.problemsDetail']() : '',
  },
]

const sendingDetail = (
  happened: keyof AdminSendingCounts,
  totals: AdminSendingCounts,
  before: AdminSendingCounts | undefined,
): string => {
  const earlier = before ? adminCount(before[happened]) : ''
  if (happened === 'sent') {
    return before ? m['admin.systemMails.beforeDetail']({ before: earlier }) : ''
  }
  const engaged = ADMIN_ENGAGEMENTS.includes(happened)
  const share = adminShare(totals[happened], engaged ? totals.delivered : totals.sent)
  if (engaged) {
    return before
      ? m['admin.sends.engagedDetail']({ share, before: earlier })
      : m['admin.workspace.rateOfDelivered']({ share })
  }
  return before
    ? m['admin.systemMails.shareDetail']({ share, before: earlier })
    : m['admin.workspace.rateOfSent']({ share })
}

export const adminSendingFigures = (
  totals: AdminSendingCounts | undefined,
  before?: AdminSendingCounts,
): AdminFigure[] => {
  const figure = (id: keyof AdminSendingCounts, label: string): AdminFigure => ({
    id,
    label,
    value: totals ? adminCount(totals[id]) : '',
    detail: totals ? sendingDetail(id, totals, before) : '',
  })
  return [
    figure('sent', m['admin.workspace.sent']()),
    figure('delivered', m['admin.workspace.delivered']()),
    figure('opened', m['admin.workspace.opened']()),
    figure('clicked', m['admin.workspace.clicked']()),
    figure('bounced', m['admin.workspace.bounced']()),
    figure('complained', m['admin.workspace.complained']()),
  ]
}
