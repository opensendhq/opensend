import { DASHBOARD_ANGLED_ADDRESS, DASHBOARD_SENDER } from '#api/constants/dashboard'
import { DASHBOARD_ADDRESS_AT } from '#api/constants/dashboard-platform'
import { EMAIL_ADDRESS_TAG } from '#api/constants/email-address'

export const bareAddressOf = (text: string): string =>
  (DASHBOARD_ANGLED_ADDRESS.exec(text)?.[1] ?? text).trim().toLowerCase()

export const untaggedAddressOf = (address: string): string => {
  const at = address.lastIndexOf(DASHBOARD_ADDRESS_AT)
  const tag = address.indexOf(EMAIL_ADDRESS_TAG)
  return tag > 0 && tag < at ? `${address.slice(0, tag)}${address.slice(at)}` : address
}

export const isAddressOf = (own: string, person: string): boolean =>
  untaggedAddressOf(bareAddressOf(person)) === own

export const holdsOneAddress = (text: string): boolean => DASHBOARD_SENDER.test(text.trim())
