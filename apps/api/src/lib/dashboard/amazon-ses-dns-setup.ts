import {
  AMAZON_SES_LOG_SCOPE,
  AMAZON_SES_NO_SETUP_CODE,
  AMAZON_SES_RECORD_IDS,
  AMAZON_SES_SETUP_AGAIN_MS,
  AMAZON_SES_SETUP_FRESH_MS,
  AMAZON_SES_SETUP_RECORDS,
  AMAZON_SES_SETUPS_KEPT,
} from '#api/constants/amazon-ses'
import { AWS_METHODS } from '#api/constants/aws'
import { DASHBOARD_SECURE_PROTOCOL } from '#api/constants/dashboard-headers'
import { DASHBOARD_DOMAIN_STATUSES } from '#api/constants/dashboard-sets'
import { fillPath } from '#api/constants/paths'
import { AMAZON_SES_API_PATHS } from '#api/constants/vendor-paths'
import { amazonSesPlaceOf } from '#api/lib/dashboard/amazon-ses-place'
import { amazonSesSetupLink } from '#api/lib/dashboard/amazon-ses-shapes'
import { awsFailureOf } from '#api/lib/dashboard/aws-client'
import { awsRest } from '#api/lib/dashboard/aws-protocols'
import { isStillAhead } from '#api/lib/dashboard/lately'
import { recentMap } from '#api/lib/dashboard/recent-map'
import { createLog } from '#api/lib/log'
import type { AmazonSesSetupKept, DashboardAmazonSes } from '#api/types/interfaces/amazon-ses'
import type { DashboardDomainRow } from '#api/types/interfaces/dashboard'

const log = createLog(AMAZON_SES_LOG_SCOPE)

const waitsForRecords = ({ platformDomainId, records }: DashboardDomainRow): boolean =>
  amazonSesPlaceOf(platformDomainId) !== null &&
  records.some(
    ({ id, status }) =>
      id !== AMAZON_SES_RECORD_IDS.RECEIVING && status !== DASHBOARD_DOMAIN_STATUSES.VERIFIED,
  )

const setupAsked = async (
  link: DashboardAmazonSes,
  { name }: DashboardDomainRow,
): Promise<AmazonSesSetupKept> => {
  const now = link.tools.now()
  try {
    const told = await awsRest(link.ask, {
      method: AWS_METHODS.POST,
      path: fillPath(AMAZON_SES_API_PATHS.IDENTITY_DNS_SETUP, { domain: name }),
      body: AMAZON_SES_SETUP_RECORDS,
      needs: 'ses:CreateDnsSetupUrl',
    })
    const { SetupUrl: url } = amazonSesSetupLink.parse(told)
    const opens = URL.canParse(url) && new URL(url).protocol === DASHBOARD_SECURE_PROTOCOL
    return { url: opens ? url : null, until: now + AMAZON_SES_SETUP_FRESH_MS }
  } catch (error) {
    const { code } = awsFailureOf(error)
    if (code === AMAZON_SES_NO_SETUP_CODE) return { url: null, until: now + AMAZON_SES_SETUP_FRESH_MS }
    log.warn('amazon_ses_no_dns_setup', { domain: name, refusal: code })
    return { url: null, until: now + AMAZON_SES_SETUP_AGAIN_MS }
  }
}

export const amazonSesDnsSetup = (
  link: DashboardAmazonSes,
): ((row: DashboardDomainRow) => Promise<string | null>) => {
  const kept = recentMap<AmazonSesSetupKept>(AMAZON_SES_SETUPS_KEPT)
  return async (row) => {
    if (!waitsForRecords(row)) return null
    const held = kept.get(row.id)
    if (held && isStillAhead(held.until, link.tools.now(), AMAZON_SES_SETUP_FRESH_MS)) {
      return held.url
    }
    const asked = await setupAsked(link, row)
    kept.set(row.id, asked)
    return asked.url
  }
}
