import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import {
  DASHBOARD_NOTICE_KEYS,
  DASHBOARD_NOTICE_KINDS,
  DASHBOARD_NOTICE_LEASE_MS,
  DASHBOARD_NOTICE_LETTERS,
  DASHBOARD_NOTICE_LETTERS_MEMBER,
  DASHBOARD_NOTICE_OUTCOMES,
  DASHBOARD_NOTICE_SLOTS,
  DASHBOARD_NOTICE_TICK_MS,
  DASHBOARD_NOTICE_TRIES,
  DASHBOARD_NOTICES_PER_TICK,
} from '#api/constants/dashboard-notices'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { askingBilling, BillingHeldOff } from '#api/lib/dashboard/billing-asks'
import { invoiceValues, reminderTellers } from '#api/lib/dashboard/billing-notices'
import { systemBrandOf, systemLetterBody } from '#api/lib/dashboard/system-mail'
import { handBack, takeTurns } from '#api/lib/dashboard/turns'
import { createLog } from '#api/lib/log'
import type { DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardNoticeRow, DashboardNoticeTurn } from '#api/types/interfaces/dashboard-notices'
import type { DashboardNoticeOutcome } from '#api/types/types/dashboard-notices'

const log = createLog(DASHBOARD_LOG_SCOPE)

const invoiceFacts = async (
  { billing, now }: DashboardPorts,
  { workspaceId, kind, values }: DashboardNoticeRow,
  isLast: boolean,
): Promise<Record<string, string>> => {
  const invoiceId = values[DASHBOARD_NOTICE_KEYS.INVOICE_ID]
  if (!invoiceId || !billing) return {}
  try {
    const invoice = await billing.invoice(invoiceId)
    return invoice ? invoiceValues(invoice, now()) : {}
  } catch (error) {
    if (!isLast || error instanceof BillingHeldOff) throw error
    log.warn('notice_without_invoice', { kind, workspaceId, invoiceId, error })
    return {}
  }
}

const mailed = async (
  ports: DashboardPorts,
  row: DashboardNoticeRow,
  isLast: boolean,
): Promise<DashboardNoticeOutcome> => {
  const { PASSED, SENT, WAITING } = DASHBOARD_NOTICE_OUTCOMES
  const letter = DASHBOARD_NOTICE_LETTERS[row.kind]
  if (!letter || !ports.mail) return PASSED
  const facts = await invoiceFacts(ports, row, isLast)
  const isReceipt = row.kind === DASHBOARD_NOTICE_KINDS.INVOICE_PAID
  const { INVOICE, LETTERS, LINK, MOVED, PAPER } = DASHBOARD_NOTICE_SLOTS
  if (isReceipt && (!facts[INVOICE] || facts[MOVED])) return PASSED
  const body = await systemLetterBody(letter, systemBrandOf(ports), {
    [LETTERS]: DASHBOARD_NOTICE_LETTERS_MEMBER,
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
  const isLast = tries >= DASHBOARD_NOTICE_TRIES
  try {
    const outcome =
      row.to === '' ? await reminded(store, ports, row) : await mailed(ports, row, isLast)
    if (outcome !== WAITING) return { outcome, tries }
  } catch (error) {
    if (error instanceof BillingHeldOff) return { outcome: WAITING, tries: row.tries }
    log.error('notice_failed', { kind, workspaceId, error })
  }
  if (!isLast) return { outcome: WAITING, tries }
  log.warn('notice_given_up', { kind, workspaceId })
  return { outcome: GIVEN_UP, tries }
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
      const { outcome, tries } = await turnTaken(store, asking, row)
      if (row.to !== '' && outcome === SENT) sent += 1
      await store.adjust(DASHBOARD_COLLECTIONS.NOTICES, row.workspaceId, row.id, {
        at: now,
        set: {
          tries,
          outcome,
          dueAt: outcome === WAITING ? now + DASHBOARD_NOTICE_LEASE_MS : null,
        },
      })
    },
  )
  await handBack(store, DASHBOARD_COLLECTIONS.NOTICES, left, ports.now)
  return sent
}
