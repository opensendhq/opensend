import { DASHBOARD_ANGLED_ADDRESS, DASHBOARD_SENDER } from '#api/constants/dashboard'
import { DASHBOARD_PERSON_NAME_ADDRESSED } from '#api/constants/dashboard-mail-text'
import { DASHBOARD_ADDRESS_AT } from '#api/constants/dashboard-platform'
import { EMAIL_ADDRESS_TAG } from '#api/constants/email-address'
import { itemsWithin } from '#api/lib/dashboard/mail-text'

export const bareAddressOf = (text: string): string =>
  (DASHBOARD_ANGLED_ADDRESS.exec(text)?.[1] ?? text).trim().toLowerCase()

export const untaggedAddressOf = (address: string): string => {
  const at = address.lastIndexOf(DASHBOARD_ADDRESS_AT)
  const tag = address.indexOf(EMAIL_ADDRESS_TAG)
  return tag > 0 && tag < at ? `${address.slice(0, tag)}${address.slice(at)}` : address
}

const isAtDomain = (entry: string, address: string): boolean =>
  address.endsWith(entry) || address.endsWith(`.${entry.slice(1)}`)

export const blockedEntryOf = (blocked: readonly string[], sender: string): string | null => {
  const address = bareAddressOf(sender)
  const untagged = untaggedAddressOf(address)
  const found = blocked.find((entry) =>
    entry.startsWith(DASHBOARD_ADDRESS_AT)
      ? isAtDomain(entry, address)
      : entry === address || entry === untagged,
  )
  return found ?? null
}

export const isAddressOf = (own: string, person: string): boolean =>
  untaggedAddressOf(bareAddressOf(person)) === own

export const peopleWithin = (people: readonly string[], most: number): string[] => {
  const size = people.reduce((sum, person) => sum + person.length, 0)
  return itemsWithin(size > most ? people.map(bareAddressOf) : people, most)
}

export const senderNamed = (from: string, name: string | null): string =>
  name && !DASHBOARD_PERSON_NAME_ADDRESSED.test(name) ? `${name} <${from}>` : from

export const holdsOneAddress = (text: string): boolean => DASHBOARD_SENDER.test(text.trim())
