import { ADMIN_FILTER_ANY } from '@/constants/admin-data'
import {
  ADMIN_ACTIVITY_KIND_LABELS,
  ADMIN_BROWSER_LABELS,
  ADMIN_DEVICE_LABELS,
  ADMIN_DOMAIN_STATE_LOOKS,
  ADMIN_EMAIL_ORIGIN_LABELS,
  ADMIN_EMAIL_STATUS_LOOKS,
  ADMIN_LETTER_LABELS,
  ADMIN_METHOD_LABELS,
  ADMIN_MODE_LABELS,
  ADMIN_NOTICE_STATE_LOOKS,
  ADMIN_REGION_LABELS,
  ADMIN_SURFACE_LABELS,
  ADMIN_SYSTEM_LABELS,
  ADMIN_SYSTEM_MAIL_STATUS_LOOKS,
} from '@/constants/admin-labels'
import type { AdminFilterSection } from '@/types/interfaces/admin-data'
import type { AdminLabels } from '@/types/types/admin-data'
import {
  ADMIN_CHOICES,
  ADMIN_EMAIL_ORIGINS,
  ADMIN_QUERY,
  ADMIN_SIGN_IN_METHODS,
  ADMIN_SYSTEM_MAIL_HAPPENINGS,
  ADMIN_VISIT_KINDS,
} from '@repo/api/constants/admin-contract'
import {
  DASHBOARD_DOMAIN_STATUSES,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_MODES,
  DASHBOARD_REGIONS,
} from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_VISIT_SURFACES } from '@repo/api/constants/dashboard-visits'
import { DASHBOARD_UNPAID_PLAN } from '@repo/api/constants/dashboard-defaults'
import { DASHBOARD_NOTICE_OUTCOMES } from '@repo/api/constants/dashboard-notices'
import { DASHBOARD_PLAN_ORDER, DASHBOARD_PLANS } from '@repo/api/constants/dashboard-plans'
import { valuesOf } from '@repo/api/constants/sets'
import type { DesignSystemOption } from '@repo/app/types/interfaces/design-system'
import { m } from '@repo/messages/paraglide/messages'

const optionOf = (value: string, label: string): DesignSystemOption => ({
  value,
  label,
  description: '',
})

const labelled = (labels: AdminLabels, ids: string[]): DesignSystemOption[] =>
  ids.flatMap((id) => {
    const label = labels[id]
    return label ? [optionOf(id, label())] : []
  })

export const ADMIN_METHOD_OPTIONS = (): DesignSystemOption[] => [
  optionOf(ADMIN_FILTER_ANY, m['admin.users.methodAny']()),
  ...labelled(ADMIN_METHOD_LABELS, valuesOf(ADMIN_SIGN_IN_METHODS)),
]

export const ADMIN_VERIFIED_OPTIONS = (): DesignSystemOption[] => [
  optionOf(ADMIN_FILTER_ANY, m['admin.users.verifiedAny']()),
  optionOf(ADMIN_CHOICES.YES, m['admin.users.verifiedYes']()),
  optionOf(ADMIN_CHOICES.NO, m['admin.users.verifiedNo']()),
]

export const ADMIN_TWO_FACTOR_OPTIONS = (): DesignSystemOption[] => [
  optionOf(ADMIN_FILTER_ANY, m['admin.users.twoFactorAny']()),
  optionOf(ADMIN_CHOICES.YES, m['admin.users.twoFactorYes']()),
  optionOf(ADMIN_CHOICES.NO, m['admin.users.twoFactorNo']()),
]

export const ADMIN_PLAN_OPTIONS = (): DesignSystemOption[] => [
  optionOf(ADMIN_FILTER_ANY, m['admin.workspaces.planAny']()),
  ...DASHBOARD_PLAN_ORDER.map((id) => optionOf(id, DASHBOARD_PLANS[id].name)),
  optionOf(DASHBOARD_UNPAID_PLAN.id, m['admin.plans.none']()),
]

export const ADMIN_KIND_OPTIONS = (): DesignSystemOption[] => [
  optionOf(ADMIN_FILTER_ANY, m['admin.visits.kindPeople']()),
  optionOf(ADMIN_VISIT_KINDS.BOTS, m['admin.visits.kindBots']()),
  optionOf(ADMIN_VISIT_KINDS.ALL, m['admin.visits.kindAll']()),
]

export const ADMIN_SIGNED_OPTIONS = (): DesignSystemOption[] => [
  optionOf(ADMIN_FILTER_ANY, m['admin.visits.signedAny']()),
  optionOf(ADMIN_CHOICES.YES, m['admin.visits.signedYes']()),
  optionOf(ADMIN_CHOICES.NO, m['admin.visits.signedNo']()),
]

export const ADMIN_EMAIL_STATUS_OPTIONS = (): DesignSystemOption[] => [
  optionOf(ADMIN_FILTER_ANY, m['admin.emails.statusAny']()),
  ...valuesOf(DASHBOARD_EMAIL_STATUSES).flatMap((status) => {
    const look = ADMIN_EMAIL_STATUS_LOOKS[status]
    return look ? [optionOf(status, look.label())] : []
  }),
]

export const ADMIN_MODE_OPTIONS = (): DesignSystemOption[] => [
  optionOf(ADMIN_FILTER_ANY, m['admin.emails.modeAny']()),
  ...labelled(ADMIN_MODE_LABELS, valuesOf(DASHBOARD_MODES)),
]

export const ADMIN_EMAIL_ORIGIN_OPTIONS = (): DesignSystemOption[] => [
  optionOf(ADMIN_FILTER_ANY, m['admin.emails.originAny']()),
  ...labelled(ADMIN_EMAIL_ORIGIN_LABELS, valuesOf(ADMIN_EMAIL_ORIGINS)),
]

export const ADMIN_DOMAIN_STATUS_OPTIONS = (): DesignSystemOption[] => [
  optionOf(ADMIN_FILTER_ANY, m['admin.domains.statusAny']()),
  ...valuesOf(DASHBOARD_DOMAIN_STATUSES).flatMap((status) => {
    const look = ADMIN_DOMAIN_STATE_LOOKS[status]
    return look ? [optionOf(status, look.label())] : []
  }),
]

export const ADMIN_REGION_OPTIONS = (): DesignSystemOption[] => [
  optionOf(ADMIN_FILTER_ANY, m['admin.domains.regionAny']()),
  ...labelled(ADMIN_REGION_LABELS, valuesOf(DASHBOARD_REGIONS)),
]

export const ADMIN_RECEIVING_OPTIONS = (): DesignSystemOption[] => [
  optionOf(ADMIN_FILTER_ANY, m['admin.domains.receivingAny']()),
  optionOf(ADMIN_CHOICES.YES, m['admin.domains.receivingYes']()),
  optionOf(ADMIN_CHOICES.NO, m['admin.domains.receivingNo']()),
]

export const ADMIN_MAILBOX_SPAM_OPTIONS = (): DesignSystemOption[] => [
  optionOf(ADMIN_FILTER_ANY, m['admin.mailboxes.spamAny']()),
  optionOf(ADMIN_CHOICES.YES, m['admin.mailboxes.spamYes']()),
  optionOf(ADMIN_CHOICES.NO, m['admin.mailboxes.spamNo']()),
]

export const ADMIN_RECEIVED_SPAM_OPTIONS = (): DesignSystemOption[] => [
  optionOf(ADMIN_FILTER_ANY, m['admin.received.spamAny']()),
  optionOf(ADMIN_CHOICES.YES, m['admin.received.spamYes']()),
  optionOf(ADMIN_CHOICES.NO, m['admin.received.spamNo']()),
]

export const ADMIN_FILES_OPTIONS = (): DesignSystemOption[] => [
  optionOf(ADMIN_FILTER_ANY, m['admin.received.filesAny']()),
  optionOf(ADMIN_CHOICES.YES, m['admin.received.filesYes']()),
  optionOf(ADMIN_CHOICES.NO, m['admin.received.filesNo']()),
]

export const ADMIN_SURFACE_OPTIONS = (): DesignSystemOption[] => [
  optionOf(ADMIN_FILTER_ANY, m['admin.visits.surfaceAny']()),
  ...labelled(ADMIN_SURFACE_LABELS, valuesOf(DASHBOARD_VISIT_SURFACES)),
]

export const adminShareOptions = (
  any: string,
  ids: string[],
  labelOf: (id: string) => string,
): DesignSystemOption[] => [
  optionOf(ADMIN_FILTER_ANY, any),
  ...ids.map((id) => optionOf(id, labelOf(id))),
]

export const ADMIN_BROWSER_IDS: string[] = Object.keys(ADMIN_BROWSER_LABELS)

export const ADMIN_SYSTEM_IDS: string[] = Object.keys(ADMIN_SYSTEM_LABELS)

export const ADMIN_DEVICE_IDS: string[] = Object.keys(ADMIN_DEVICE_LABELS)

export const ADMIN_ACTIVITY_KIND_OPTIONS = (): DesignSystemOption[] => [
  optionOf(ADMIN_FILTER_ANY, m['admin.activity.kindAny']()),
  ...Object.entries(ADMIN_ACTIVITY_KIND_LABELS).map(([kind, label]) => optionOf(kind, label())),
]

export const ADMIN_USER_FILTER_SECTIONS = (): AdminFilterSection[] => [
  { name: ADMIN_QUERY.METHOD, title: m['admin.users.methodLabel'](), options: ADMIN_METHOD_OPTIONS() },
  { name: ADMIN_QUERY.VERIFIED, title: m['admin.users.verifiedLabel'](), options: ADMIN_VERIFIED_OPTIONS() },
  { name: ADMIN_QUERY.TWO_FACTOR, title: m['admin.users.twoFactorLabel'](), options: ADMIN_TWO_FACTOR_OPTIONS() },
]

export const ADMIN_WORKSPACE_FILTER_SECTIONS = (): AdminFilterSection[] => [
  { name: ADMIN_QUERY.PLAN, title: m['admin.workspaces.planLabel'](), options: ADMIN_PLAN_OPTIONS() },
]

export const ADMIN_DOMAIN_FILTER_SECTIONS = (): AdminFilterSection[] => [
  { name: ADMIN_QUERY.STATUS, title: m['admin.domains.statusLabel'](), options: ADMIN_DOMAIN_STATUS_OPTIONS() },
  { name: ADMIN_QUERY.REGION, title: m['admin.domains.regionLabel'](), options: ADMIN_REGION_OPTIONS() },
  { name: ADMIN_QUERY.RECEIVING, title: m['admin.domains.receivingLabel'](), options: ADMIN_RECEIVING_OPTIONS() },
]

export const ADMIN_MAILBOX_FILTER_SECTIONS = (): AdminFilterSection[] => [
  { name: ADMIN_QUERY.SPAM, title: m['admin.mailboxes.spamLabel'](), options: ADMIN_MAILBOX_SPAM_OPTIONS() },
]

export const ADMIN_RECEIVED_FILTER_SECTIONS = (): AdminFilterSection[] => [
  { name: ADMIN_QUERY.SPAM, title: m['admin.received.spamLabel'](), options: ADMIN_RECEIVED_SPAM_OPTIONS() },
  { name: ADMIN_QUERY.FILES, title: m['admin.received.filesLabel'](), options: ADMIN_FILES_OPTIONS() },
]

export const ADMIN_LETTER_OPTIONS = (): DesignSystemOption[] => [
  optionOf(ADMIN_FILTER_ANY, m['admin.systemMails.letterAny']()),
  ...labelled(ADMIN_LETTER_LABELS, Object.keys(ADMIN_LETTER_LABELS)),
]

export const ADMIN_HAPPENED_OPTIONS = (): DesignSystemOption[] => [
  optionOf(ADMIN_FILTER_ANY, m['admin.systemMails.happenedAny']()),
  ...valuesOf(ADMIN_SYSTEM_MAIL_HAPPENINGS).map((happened) =>
    optionOf(
      happened,
      happened === ADMIN_SYSTEM_MAIL_HAPPENINGS.PROBLEM
        ? m['admin.systemMails.happenedProblem']()
        : ADMIN_SYSTEM_MAIL_STATUS_LOOKS[happened].label(),
    ),
  ),
]

export const ADMIN_HAPPENED_FILTER_SECTIONS = (): AdminFilterSection[] => [
  {
    name: ADMIN_QUERY.HAPPENED,
    title: m['admin.systemMails.happenedLabel'](),
    options: ADMIN_HAPPENED_OPTIONS(),
  },
]

export const ADMIN_SYSTEM_MAIL_FILTER_SECTIONS = (): AdminFilterSection[] => [
  {
    name: ADMIN_QUERY.LETTER,
    title: m['admin.systemMails.letterLabel'](),
    options: ADMIN_LETTER_OPTIONS(),
  },
  ...ADMIN_HAPPENED_FILTER_SECTIONS(),
]

export const ADMIN_WAITING_FILTER_SECTIONS = (): AdminFilterSection[] => [
  {
    name: ADMIN_QUERY.STATUS,
    title: m['admin.emails.statusLabel'](),
    options: valuesOf(DASHBOARD_NOTICE_OUTCOMES).map((state) =>
      optionOf(
        state === DASHBOARD_NOTICE_OUTCOMES.WAITING ? ADMIN_FILTER_ANY : state,
        ADMIN_NOTICE_STATE_LOOKS[state].label(),
      ),
    ),
  },
]

export const ADMIN_EMAIL_FILTER_SECTIONS = (): AdminFilterSection[] => [
  { name: ADMIN_QUERY.STATUS, title: m['admin.emails.statusLabel'](), options: ADMIN_EMAIL_STATUS_OPTIONS() },
  { name: ADMIN_QUERY.MODE, title: m['admin.emails.modeLabel'](), options: ADMIN_MODE_OPTIONS() },
  { name: ADMIN_QUERY.ORIGIN, title: m['admin.emails.originLabel'](), options: ADMIN_EMAIL_ORIGIN_OPTIONS() },
]

export const ADMIN_ACTIVITY_FILTER_SECTIONS = (): AdminFilterSection[] => [
  { name: ADMIN_QUERY.KIND, title: m['admin.activity.kindLabel'](), options: ADMIN_ACTIVITY_KIND_OPTIONS() },
]
