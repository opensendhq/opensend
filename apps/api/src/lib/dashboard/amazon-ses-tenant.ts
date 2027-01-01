import {
  AMAZON_SES_LOG_SCOPE,
  AMAZON_SES_PAUSE_TTL_MS,
  AMAZON_SES_TENANT_STOPPED,
} from '#api/constants/amazon-ses'
import { AWS_METHODS } from '#api/constants/aws'
import { AMAZON_SES_API_PATHS } from '#api/constants/vendor-paths'
import { amazonSesTenantOf } from '#api/lib/dashboard/amazon-ses-place'
import { amazonSesTenant } from '#api/lib/dashboard/amazon-ses-shapes'
import { begun } from '#api/lib/dashboard/ask-once'
import { awsFailureOf } from '#api/lib/dashboard/aws-client'
import { awsRest } from '#api/lib/dashboard/aws-protocols'
import { isLately } from '#api/lib/dashboard/lately'
import { createLog } from '#api/lib/log'
import type { DashboardAmazonSes } from '#api/types/interfaces/amazon-ses'

const log = createLog(AMAZON_SES_LOG_SCOPE)

export const amazonSesPaused = async (
  { ask, stem }: DashboardAmazonSes,
  workspaceId: string,
): Promise<boolean> => {
  const name = amazonSesTenantOf(await stem(), workspaceId)
  try {
    const told = await awsRest(ask, {
      method: AWS_METHODS.POST,
      path: AMAZON_SES_API_PATHS.TENANT,
      needs: 'ses:GetTenant',
      body: { TenantName: name },
    })
    return amazonSesTenant.parse(told).Tenant.SendingStatus === AMAZON_SES_TENANT_STOPPED
  } catch (error) {
    if (awsFailureOf(error).missing) return false
    throw error
  }
}

export const amazonSesPauseFound = async (
  link: DashboardAmazonSes,
  workspaceId: string,
): Promise<boolean> => {
  const now = link.tools.now()
  const known = link.pauses.get(workspaceId)
  const pause =
    known && isLately(known.at, now, AMAZON_SES_PAUSE_TTL_MS)
      ? known
      : { at: now, asking: begun(amazonSesPaused(link, workspaceId)) }
  link.pauses.set(workspaceId, pause)
  try {
    return await pause.asking
  } catch (error) {
    log.warn('amazon_ses_tenant_unread', { workspaceId, refusal: awsFailureOf(error).message })
    return false
  }
}
