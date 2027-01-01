import {
  CLOUDFLARE_EMAIL_DOMAIN_DETAILS,
  CLOUDFLARE_EMAIL_POLICY_LABEL,
  CLOUDFLARE_EMAIL_POLICY_NEW_MS,
  CLOUDFLARE_EMAIL_POLICY_START,
  CLOUDFLARE_EMAIL_POLICY_WRITTEN,
} from '#api/constants/cloudflare-email'
import { DASHBOARD_DOMAIN_RECORD_TYPES } from '#api/constants/dashboard-sets'
import { domainReadOf } from '#api/lib/dashboard/domains'
import { isLately } from '#api/lib/dashboard/lately'
import type {
  CloudflareEmailPolicyFound,
  CloudflareEmailSendingState,
  DashboardCloudflareEmail,
} from '#api/types/interfaces/cloudflare-email'
import type { DashboardDomainRecordRow, DashboardDomainRow } from '#api/types/interfaces/dashboard'

const { TXT } = DASHBOARD_DOMAIN_RECORD_TYPES

const isPolicy = ({ host, type }: DashboardDomainRecordRow): boolean =>
  type === TXT && host === CLOUDFLARE_EMAIL_POLICY_LABEL

const withPolicy = (
  state: CloudflareEmailSendingState,
  value: string,
  refuses: boolean,
): CloudflareEmailSendingState => ({
  ...state,
  records: state.records.map((record) => (isPolicy(record) ? { ...record, value } : record)),
  refuses: refuses && CLOUDFLARE_EMAIL_POLICY_WRITTEN.test(value),
})

export const cloudflarePolicyFound = (
  { tools }: DashboardCloudflareEmail,
  { name }: DashboardDomainRow,
): Promise<string[] | null> =>
  tools.lookup([CLOUDFLARE_EMAIL_POLICY_LABEL, name].join('.'), TXT).catch(() => null)

export const cloudflarePolicyRead = (
  { tools }: DashboardCloudflareEmail,
  domain: DashboardDomainRow,
  state: CloudflareEmailSendingState,
  { found, made }: CloudflareEmailPolicyFound,
): CloudflareEmailSendingState => {
  const told = state.records.find(isPolicy)
  if (!told) return state
  const isNew = made && isLately(domain.createdAt, tools.now(), CLOUDFLARE_EMAIL_POLICY_NEW_MS)
  if (!found) {
    const before = domain.records.find(isPolicy)?.value ?? told.value
    const wasSaid = domainReadOf(domain).includes(CLOUDFLARE_EMAIL_DOMAIN_DETAILS.refuses)
    return withPolicy(state, before, isNew || wasSaid)
  }
  const held = found.find((value) => CLOUDFLARE_EMAIL_POLICY_START.test(value))
  return withPolicy(state, held ?? told.value, isNew || held !== undefined)
}
