import { DASHBOARD_SENDER_CHECKS } from '#api/constants/dashboard-inbound'
import { DASHBOARD_ADDRESS_AT, DASHBOARD_PLATFORM_VERDICTS } from '#api/constants/dashboard-platform'
import type { DashboardPlatformRoutedData } from '#api/types/interfaces/dashboard-platform'
import type { DashboardSenderCheck } from '#api/types/types/dashboard-inbound'

const domainOf = (address: string | null | undefined): string => {
  const at = (address ?? '').lastIndexOf(DASHBOARD_ADDRESS_AT)
  return at < 0 ? '' : (address ?? '').slice(at + 1).trim().toLowerCase()
}

const isUnder = (name: string, domain: string): boolean => name.endsWith(`.${domain}`)

const areOneHouse = (one: string, other: string): boolean =>
  one !== '' && other !== '' && (one === other || isUnder(one, other) || isUnder(other, one))

export const senderCheckOf = ({
  from,
  envelopeFrom,
  verdicts,
}: Pick<
  DashboardPlatformRoutedData,
  'from' | 'envelopeFrom' | 'verdicts'
>): DashboardSenderCheck | null => {
  if (!verdicts) return null
  const { PASS, FAIL } = DASHBOARD_PLATFORM_VERDICTS
  const { VERIFIED, FAILED, UNKNOWN } = DASHBOARD_SENDER_CHECKS
  if (verdicts.dmarc === PASS) return VERIFIED
  if (verdicts.dmarc === FAIL) return verdicts.arc === PASS ? UNKNOWN : FAILED
  const aligned = verdicts.spf === PASS && areOneHouse(domainOf(from), domainOf(envelopeFrom))
  return aligned ? VERIFIED : UNKNOWN
}

export const forwardedCheckOf = (
  check: DashboardSenderCheck | null,
): DashboardSenderCheck | null =>
  check === DASHBOARD_SENDER_CHECKS.FAILED ? DASHBOARD_SENDER_CHECKS.UNKNOWN : null

export const isInfected = ({ verdicts }: Pick<DashboardPlatformRoutedData, 'verdicts'>): boolean =>
  verdicts?.virus === DASHBOARD_PLATFORM_VERDICTS.FAIL
