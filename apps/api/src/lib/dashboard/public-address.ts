import {
  DASHBOARD_WEBHOOK_HOST_DOT,
  DASHBOARD_WEBHOOK_PRIVATE_HOST,
  DASHBOARD_WEBHOOK_PROTOCOL,
} from '#api/constants/dashboard-webhooks'

export const publicAddressOf = (url: string): URL | null => {
  let address: URL
  try {
    address = new URL(url)
  } catch {
    return null
  }
  const host = address.hostname.toLowerCase()
  const open =
    address.protocol === DASHBOARD_WEBHOOK_PROTOCOL &&
    !address.username &&
    !address.password &&
    host.includes(DASHBOARD_WEBHOOK_HOST_DOT) &&
    !DASHBOARD_WEBHOOK_PRIVATE_HOST.test(host)
  return open ? address : null
}
