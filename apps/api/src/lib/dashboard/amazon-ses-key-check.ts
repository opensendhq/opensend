import { AMAZON_SES_PROBE_NAME, AMAZON_SES_PROBE_TIMEOUT_MS } from '#api/constants/amazon-ses'
import { amazonSesRegionOf } from '#api/constants/amazon-ses-names'
import {
  AWS_CODE_JOIN,
  AWS_CODES,
  AWS_METHODS,
  AWS_SERVICES,
  awsNotAllowed,
} from '#api/constants/aws'
import { AMAZON_SES_API_PATHS } from '#api/constants/vendor-paths'
import { amazonSesAccountId } from '#api/lib/dashboard/amazon-ses-setup'
import { awsClient, awsFailureOf } from '#api/lib/dashboard/aws-client'
import { awsQuery, awsQueue, awsRest } from '#api/lib/dashboard/aws-protocols'
import type { AmazonSesKeyChecked, DashboardAmazonSesTools } from '#api/types/interfaces/amazon-ses'
import type { AwsKey } from '#api/types/interfaces/aws'
import type { AwsAsk } from '#api/types/types/aws'
import type { DashboardPlatformFetch } from '#api/types/types/dashboard-platform'

const probesOf = (ask: AwsAsk, region: string): (() => Promise<unknown>)[] => [
  () =>
    awsRest(ask, {
      method: AWS_METHODS.GET,
      path: AMAZON_SES_API_PATHS.ACCOUNT,
      needs: 'ses:GetAccount',
    }),
  () =>
    awsRest(ask, {
      method: AWS_METHODS.GET,
      path: AMAZON_SES_API_PATHS.SUPPRESSIONS,
      query: { PageSize: '1' },
      needs: 'ses:ListSuppressedDestinations',
    }),
  () => awsQueue(ask, { operation: 'GetQueueUrl', body: { QueueName: AMAZON_SES_PROBE_NAME } }),
  ...(amazonSesRegionOf(region)?.receives
    ? [
        () =>
          awsQuery(ask, { service: AWS_SERVICES.SES, operation: 'DescribeActiveReceiptRuleSet' }),
      ]
    : []),
]

const lackedBy = async (ask: AwsAsk, region: string): Promise<string | null> => {
  const missing = await Promise.all(
    probesOf(ask, region).map((probe) =>
      probe().then(
        () => null,
        (error: unknown) => {
          const { code, message, unreachable, missing: absent } = awsFailureOf(error)
          const [kind, action] = code.split(AWS_CODE_JOIN)
          if (kind === AWS_CODES.NOT_ALLOWED && action) return { action, message }
          return unreachable || absent ? null : { action: null, message }
        },
      ),
    ),
  )
  const found = missing.flatMap((problem) => (problem ? [problem] : []))
  const actions = found.flatMap(({ action }) => (action ? [action] : []))
  return actions.length > 0 ? awsNotAllowed(actions) : (found[0]?.message ?? null)
}

export const amazonSesKeyChecked = async (
  key: AwsKey,
  baseUrl: string | null,
  { now, wait }: Pick<DashboardAmazonSesTools, 'now' | 'wait'>,
  fetcher?: DashboardPlatformFetch,
): Promise<AmazonSesKeyChecked> => {
  const ask = awsClient({
    key,
    now,
    wait,
    baseUrl,
    ...(fetcher ? { fetcher } : {}),
    timeoutMs: AMAZON_SES_PROBE_TIMEOUT_MS,
  })
  try {
    const accountId = await amazonSesAccountId(ask)
    return { problem: await lackedBy(ask, key.region), accountId }
  } catch (error) {
    const { unreachable, message } = awsFailureOf(error)
    return { problem: unreachable ? null : message, accountId: null }
  }
}
