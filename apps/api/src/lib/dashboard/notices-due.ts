import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import {
  DASHBOARD_NOTICE_GAPS_MS,
  DASHBOARD_NOTICE_INVOICE_TRIES,
  DASHBOARD_NOTICE_KEYS,
  DASHBOARD_NOTICE_KINDS,
  DASHBOARD_NOTICE_LEASE_MS,
  DASHBOARD_NOTICE_LETTERS,
  DASHBOARD_NOTICE_LETTERS_MEMBER,
  DASHBOARD_NOTICE_OPEN_KINDS,
  DASHBOARD_NOTICE_OUTCOMES,
  DASHBOARD_NOTICE_SLOTS,
  DASHBOARD_NOTICE_SWITCHED,
  DASHBOARD_NOTICE_TICK_MS,
  DASHBOARD_NOTICE_UNSAID,
  DASHBOARD_NOTICES_PER_TICK,
} from '#api/constants/dashboard-notices'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { askingBilling, BillingHeldOff } from '#api/lib/dashboard/billing-asks'
import { invoiceValues, reminderTellers } from '#api/lib/dashboard/billing-notices'
import { retried } from '#api/lib/dashboard/retried'
import { systemBrandOf, systemLetterBody } from '#api/lib/dashboard/system-mail'
import { handBack, takeTurns } from '#api/lib/dashboard/turns'
import { createLog } from '#api/lib/log'
import type {
  DashboardBillingInvoice,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardNoticeRow, DashboardNoticeTurn } from '#api/types/interfaces/dashboard-notices'
import type { DashboardNoticeKind, DashboardNoticeOutcome } from '#api/types/types/dashboard-notices'

const log = createLog(DASHBOARD_LOG_SCOPE)

const isReceipt = (kind: DashboardNoticeKind): boolean =>
  kind === DASHBOARD_NOTICE_KINDS.INVOICE_PAID

const invoiceNamed = async (
  { billing }: DashboardPorts,
  { workspaceId, kind, values }: DashboardNoticeRow,
  tries: number,
): Promise<DashboardBillingInvoice | null> => {
  const invoiceId = values[DASHBOARD_NOTICE_KEYS.INVOICE_ID]
  if (!invoiceId || !billing) return null
  try {
    return await billing.invoice(invoiceId)
  } catch (error) {
    const isNothingWithout = isReceipt(kind) || error instanceof BillingHeldOff
    if (isNothingWithout || tries < DASHBOARD_NOTICE_INVOICE_TRIES) throw error
    log.warn('notice_without_invoice', { kind, workspaceId, invoiceId, error })
    return null
  }
}

const mailed = async (
  ports: DashboardPorts,
  row: DashboardNoticeRow,
  tries: number,
): Promise<DashboardNoticeOutcome> => {
  const { PASSED, SENT, WAITING } = DASHBOARD_NOTICE_OUTCOMES
  const letter = DASHBOARD_NOTICE_LETTERS[row.kind]
  if (!letter || !ports.mail) return PASSED
  const invoice = await invoiceNamed(ports, row, tries)
  const isSettled = invoice !== null && !invoice.open
  if (isSettled && DASHBOARD_NOTICE_OPEN_KINDS.includes(row.kind)) return PASSED
  const facts = invoice ? invoiceValues(invoice, ports.now()) : {}
  const { INVOICE, LETTERS, LINK, MOVED, PAPER } = DASHBOARD_NOTICE_SLOTS
  if (isReceipt(row.kind) && (!facts[INVOICE] || facts[MOVED])) return PASSED
  const body = await systemLetterBody(letter, systemBrandOf(ports), {
    ...DASHBOARD_NOTICE_UNSAID,
    [LETTERS]: DASHBOARD_NOTICE_SWITCHED[row.kind] ? DASHBOARD_NOTICE_LETTERS_MEMBER : '',
    [PAPER]: row.values[LINK] ?? '',
    ...row.values,
    ...facts,
  })
  const mail = { to: row.to, aboutWorkspaceId: row.workspaceId, ...body }
  return (await ports.mail(mail)).accepted ? SENT : WAITING
}

const reminded = async (
  store: DashboardStore,
  ports: DashboardPorts,
  row: DashboardNoticeRow,
): Promise<DashboardNoticeOutcome> => {
  const isTold = await reminderTellers[row.kind]?.(store, ports, row)
  return isTold ? DASHBOARD_NOTICE_OUTCOMES.SENT : DASHBOARD_NOTICE_OUTCOMES.PASSED
}

const turnTaken = async (
  store: DashboardStore,
  ports: DashboardPorts,
  row: DashboardNoticeRow,
): Promise<DashboardNoticeTurn> => {
  const { GIVEN_UP, WAITING } = DASHBOARD_NOTICE_OUTCOMES
  const { kind, workspaceId } = row
  const tries = row.tries + 1
  try {
    const outcome =
      row.to === '' ? await reminded(store, ports, row) : await mailed(ports, row, tries)
    if (outcome !== WAITING) return { outcome, tries, waitMs: 0 }
  } catch (error) {
    if (error instanceof BillingHeldOff) {
      return { outcome: WAITING, tries: row.tries, waitMs: DASHBOARD_NOTICE_LEASE_MS }
    }
    log.error('notice_failed', { kind, workspaceId, error })
  }
  const waitMs = DASHBOARD_NOTICE_GAPS_MS[row.tries]
  if (waitMs !== undefined) return { outcome: WAITING, tries, waitMs }
  log.warn('notice_given_up', { kind, workspaceId })
  return { outcome: GIVEN_UP, tries, waitMs: 0 }
}

export const sendDueNotices = async (
  store: DashboardStore,
  ports: DashboardPorts,
): Promise<number> => {
  if (!ports.mail) return 0
  const { SENT, WAITING } = DASHBOARD_NOTICE_OUTCOMES
  const now = ports.now()
  const due = await store.claimDue(
    DASHBOARD_COLLECTIONS.NOTICES,
    now,
    now + DASHBOARD_NOTICE_LEASE_MS,
    DASHBOARD_NOTICES_PER_TICK,
  )
  const asking = askingBilling(ports)
  let sent = 0
  const left = await takeTurns(
    due,
    { lanes: 1, until: now + DASHBOARD_NOTICE_TICK_MS, now: ports.now },
    async (row) => {
      const { outcome, tries, waitMs } = await turnTaken(store, asking, row)
      if (row.to !== '' && outcome === SENT) sent += 1
      const dueAt = outcome === WAITING ? now + waitMs : null
      await retried(ports, () =>
        store.adjust(DASHBOARD_COLLECTIONS.NOTICES, row.workspaceId, row.id, {
          at: now,
          set: { tries, outcome, dueAt },
        }),
      )
    },
  )
  await handBack(store, DASHBOARD_COLLECTIONS.NOTICES, left, ports.now)
  return sent
}
