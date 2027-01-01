import {
  DASHBOARD_OUTCOME_OF_EVENT,
  DASHBOARD_OUTCOME_OF_STATUS,
  DASHBOARD_OUTCOME_RANK,
  DASHBOARD_OUTCOMES_WORST_FIRST,
  DASHBOARD_RECIPIENT_OUTCOMES,
} from '#api/constants/dashboard-statistics'
import type {
  DashboardEmailMove,
  DashboardEmailRow,
  DashboardPorts,
} from '#api/types/interfaces/dashboard'
import { DASHBOARD_EMAIL_STATUSES, DASHBOARD_WEBHOOK_EVENTS } from '#api/constants/dashboard-sets'
import type { DashboardRecipientStanding } from '#api/types/interfaces/dashboard-statistics'
import type { DashboardRecipientOutcome } from '#api/types/types/dashboard-statistics'
import { DASHBOARD_ENGAGED_STATUSES } from '#api/constants/dashboard-platform'
import type { DashboardTeller } from '#api/types/interfaces/dashboard-teller'
import { letterAddressOf } from '#api/lib/dashboard/letter-files'
import { emailEventOf } from '#api/lib/dashboard/email-shape'
import { told } from '#api/lib/dashboard/teller'

const bareOf = (address: string): string => letterAddressOf(address).email.toLowerCase()

export const recipientAddressesOf = ({ to, cc, bcc }: DashboardEmailRow): string[] => [
  ...new Set([...to, ...cc, ...bcc].map(bareOf)),
]

export const outcomesAfter = (
  row: DashboardEmailRow,
  { type, people = [] }: DashboardEmailMove,
): DashboardEmailRow['outcomes'] => {
  const outcome = DASHBOARD_OUTCOME_OF_EVENT[type]
  if (!outcome || people.length === 0) return row.outcomes
  const sentTo = new Set(recipientAddressesOf(row))
  const after = { ...row.outcomes }
  for (const address of people.map(bareOf)) {
    const held = after[address]
    const isWorse = !held || DASHBOARD_OUTCOME_RANK[outcome] > DASHBOARD_OUTCOME_RANK[held]
    if (sentTo.has(address) && isWorse) after[address] = outcome
  }
  return Object.keys(after).length > 0 ? after : row.outcomes
}

const allSuppressed = (row: DashboardEmailRow): DashboardEmailRow['outcomes'] =>
  Object.fromEntries(
    recipientAddressesOf(row).map((address) => [address, DASHBOARD_RECIPIENT_OUTCOMES.SUPPRESSED]),
  )

export const listedOutcomes = (
  { statistics }: DashboardPorts,
  row: DashboardEmailRow,
): Pick<DashboardEmailRow, 'outcomes'> =>
  statistics?.countsHere ? { outcomes: allSuppressed(row) } : {}

export const listedRow = (
  ports: DashboardPorts,
  email: DashboardEmailRow,
  detail: string,
  now: number,
): DashboardEmailRow => {
  const { FAILED } = DASHBOARD_EMAIL_STATUSES
  return {
    ...email,
    ...listedOutcomes(ports, email),
    status: FAILED,
    events: [...email.events, { type: FAILED, at: now, detail }],
  }
}

export const listedTold = (
  teller: DashboardTeller,
  workspaceId: string,
  rows: DashboardEmailRow[],
): Promise<void> =>
  told(
    teller,
    workspaceId,
    rows.map((row) => ({
      type: DASHBOARD_WEBHOOK_EVENTS.EMAIL_FAILED,
      data: emailEventOf(row, row.events.at(-1)?.detail ?? ''),
    })),
  )

const outcomesTold = (
  { events }: DashboardEmailRow,
  people: number,
): DashboardRecipientOutcome[] => {
  const told = events
    .filter(({ type }) => !DASHBOARD_ENGAGED_STATUSES.includes(type))
    .flatMap(({ type }) => DASHBOARD_OUTCOME_OF_STATUS[type] ?? [])
  return DASHBOARD_OUTCOMES_WORST_FIRST.flatMap((outcome) =>
    told.filter((each) => each === outcome),
  ).slice(0, people)
}

export const recipientStandingsOf = (row: DashboardEmailRow): DashboardRecipientStanding[] => {
  const people = recipientAddressesOf(row)
  const { outcomes } = row
  if (outcomes) return people.map((address) => ({ address, outcome: outcomes[address] ?? null }))
  if (people.length === 1) {
    return people.map((address) => ({
      address,
      outcome: DASHBOARD_OUTCOME_OF_STATUS[row.status] ?? null,
    }))
  }
  const told = outcomesTold(row, people.length)
  const isSure = told.length === people.length && new Set(told).size === 1
  return people.map((address, index) => ({
    address: isSure || told.length === 0 ? address : null,
    outcome: told[index] ?? null,
  }))
}
