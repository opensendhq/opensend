import {
  DASHBOARD_INBOX_DIRECTIONS,
  DASHBOARD_INBOX_NAME_ESCAPED,
  DASHBOARD_INBOX_PLAIN_NAME,
} from '#api/constants/dashboard-inboxes'
import { EMAIL_ADDRESS_MAX, EMAIL_ADDRESS_SHAPE } from '#api/constants/email-address'
import { bareAddressOf, isAddressOf } from '#api/lib/dashboard/mail-address'
import type {
  DashboardAnswerPeople,
  DashboardEmailPeople,
  DashboardInboxRow,
} from '#api/types/interfaces/dashboard-inboxes'

const reached = (people: readonly string[], left: readonly string[]): string[] => {
  const skipped = new Set(left)
  return [...new Set(people.map(bareAddressOf))].filter(
    (address) =>
      !skipped.has(address) &&
      address.length <= EMAIL_ADDRESS_MAX &&
      EMAIL_ADDRESS_SHAPE.test(address),
  )
}

export const inboxSenderOf = ({
  address,
  fromName,
}: Pick<DashboardInboxRow, 'address' | 'fromName'>): string => {
  if (!fromName) return address
  const name = DASHBOARD_INBOX_PLAIN_NAME.test(fromName)
    ? fromName
    : `"${fromName.replace(DASHBOARD_INBOX_NAME_ESCAPED, '\\$&')}"`
  return `${name} <${address}>`
}

export const answerPeople = (
  link: DashboardEmailPeople,
  own: string,
  all: boolean,
): DashboardAnswerPeople => {
  const arrived = link.direction === DASHBOARD_INBOX_DIRECTIONS.INBOUND
  const others = (people: readonly string[], left: readonly string[] = []): string[] =>
    reached(people, left).filter((address) => !isAddressOf(own, address))
  const asked = arrived ? others(link.replyTo) : []
  const to = asked.length > 0 ? asked : others(arrived ? [link.from] : link.to)
  return { to, cc: all ? others([...(arrived ? link.to : []), ...link.cc], to) : [] }
}

export const withoutRepeats = (
  to: readonly string[],
  cc: readonly string[],
  bcc: readonly string[],
): string[][] => {
  const first = reached(to, [])
  const second = reached(cc, first)
  return [first, second, reached(bcc, [...first, ...second])]
}
