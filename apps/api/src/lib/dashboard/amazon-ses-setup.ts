import {
  AMAZON_SES_CODES,
  AMAZON_SES_LOG_SCOPE,
  AMAZON_SES_POLICY_VERSION,
  AMAZON_SES_QUEUE_ATTRIBUTES,
  AMAZON_SES_QUEUE_PROTOCOL,
  AMAZON_SES_QUEUE_REASONS,
  AMAZON_SES_SERVICE,
  AMAZON_SES_SPREADING,
  AMAZON_SES_TENANT_SUPPRESSION,
  AMAZON_SES_TOPIC_POLICY,
  AMAZON_SES_TOPIC_SERVICE,
  AMAZON_SES_WANTED_EVENTS,
} from '#api/constants/amazon-ses'
import { AWS_METHODS, AWS_SERVICES } from '#api/constants/aws'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { fillPath } from '#api/constants/paths'
import { AMAZON_SES_API_PATHS } from '#api/constants/vendor-paths'
import {
  amazonSesGone,
  amazonSesMade,
  amazonSesRefusal,
  amazonSesSpread,
} from '#api/lib/dashboard/amazon-ses-failures'
import {
  amazonSesArnOf,
  amazonSesIdentityArn,
  amazonSesPlaceOf,
  amazonSesPlaceText,
  amazonSesSetArn,
  amazonSesTenantOf,
} from '#api/lib/dashboard/amazon-ses-place'
import {
  amazonSesBucketGone,
  amazonSesRuleSetGone,
} from '#api/lib/dashboard/amazon-ses-receiving'
import { awsFailureOf } from '#api/lib/dashboard/aws-client'
import { awsQuery, awsQueue, awsRest } from '#api/lib/dashboard/aws-protocols'
import { awsXmlText } from '#api/lib/dashboard/aws-xml'
import { serviceText } from '#api/lib/dashboard/service-address'
import { createLog } from '#api/lib/log'
import type {
  AmazonSesPart,
  AmazonSesShared,
  DashboardAmazonSes,
} from '#api/types/interfaces/amazon-ses'
import type { AwsAsk } from '#api/types/types/aws'

const log = createLog(AMAZON_SES_LOG_SCOPE)

const { SES, SNS, SQS, STS } = AWS_SERVICES

export const amazonSesAccountId = async (ask: AwsAsk): Promise<string> => {
  const told = await awsQuery(ask, { service: STS, operation: 'GetCallerIdentity' })
  const accountId = awsXmlText(
    told,
    'GetCallerIdentityResponse',
    'GetCallerIdentityResult',
    'Account',
  )
  if (!accountId) throw amazonSesRefusal(AMAZON_SES_CODES.NO_ACCOUNT)
  return accountId
}

const policyOf = (statement: Record<string, unknown>): string =>
  JSON.stringify({ Version: AMAZON_SES_POLICY_VERSION, Statement: [statement] })

const topicKept = async (
  { ask, region }: DashboardAmazonSes,
  accountId: string,
  name: string,
): Promise<string> => {
  const made = await awsQuery(ask, {
    service: SNS,
    operation: 'CreateTopic',
    params: { Name: name },
  })
  const topicArn =
    awsXmlText(made, 'CreateTopicResponse', 'CreateTopicResult', 'TopicArn') ||
    amazonSesArnOf(SNS, region, accountId, name)
  await awsQuery(ask, {
    service: SNS,
    operation: 'SetTopicAttributes',
    params: {
      TopicArn: topicArn,
      AttributeName: AMAZON_SES_TOPIC_POLICY,
      AttributeValue: policyOf({
        Effect: 'Allow',
        Principal: { Service: AMAZON_SES_SERVICE },
        Action: 'sns:Publish',
        Resource: topicArn,
        Condition: {
          StringEquals: { 'AWS:SourceAccount': accountId },
          ArnLike: {
            'AWS:SourceArn': [
              amazonSesArnOf(SES, region, accountId, `configuration-set/${name}`),
              amazonSesArnOf(SES, region, accountId, 'receipt-rule-set/*'),
            ],
          },
        },
      }),
    },
  })
  return topicArn
}

const queueKept = async (
  { ask, region }: DashboardAmazonSes,
  accountId: string,
  name: string,
): Promise<string> => {
  const made = await awsQueue(ask, {
    operation: 'CreateQueue',
    body: { QueueName: name },
    reasons: AMAZON_SES_QUEUE_REASONS,
  })
  const queueUrl = serviceText(made.QueueUrl)
  await awsQueue(ask, {
    operation: 'SetQueueAttributes',
    body: {
      QueueUrl: queueUrl,
      Attributes: {
        ...AMAZON_SES_QUEUE_ATTRIBUTES,
        Policy: policyOf({
          Effect: 'Allow',
          Principal: { Service: AMAZON_SES_TOPIC_SERVICE },
          Action: 'sqs:SendMessage',
          Resource: amazonSesArnOf(SQS, region, accountId, name),
          Condition: {
            ArnEquals: { 'aws:SourceArn': amazonSesArnOf(SNS, region, accountId, name) },
          },
        }),
      },
    },
  })
  return queueUrl
}

const eventsKept = async (
  { ask, tools }: DashboardAmazonSes,
  name: string,
  topicArn: string,
): Promise<void> => {
  await amazonSesMade(() =>
    awsRest(ask, {
      method: AWS_METHODS.POST,
      path: AMAZON_SES_API_PATHS.CONFIGURATION_SETS,
      needs: 'ses:CreateConfigurationSet',
      body: { ConfigurationSetName: name },
    }),
  )
  const destination = {
    Enabled: true,
    MatchingEventTypes: AMAZON_SES_WANTED_EVENTS,
    SnsDestination: { TopicArn: topicArn },
  }
  await amazonSesSpread(tools.wait, AMAZON_SES_SPREADING, async () => {
    const made = await amazonSesMade(() =>
      awsRest(ask, {
        method: AWS_METHODS.POST,
        path: fillPath(AMAZON_SES_API_PATHS.EVENT_DESTINATIONS, { name }),
        needs: 'ses:CreateConfigurationSetEventDestination',
        body: { EventDestinationName: name, EventDestination: destination },
      }),
    )
    if (made) return
    await awsRest(ask, {
      method: AWS_METHODS.PUT,
      path: fillPath(AMAZON_SES_API_PATHS.EVENT_DESTINATION, { name, destination: name }),
      needs: 'ses:UpdateConfigurationSetEventDestination',
      body: { EventDestination: destination },
    })
  })
}

export const amazonSesSharedKept = async (link: DashboardAmazonSes): Promise<AmazonSesShared> => {
  const { ask, region } = link
  const [name, accountId] = await Promise.all([link.stem(), amazonSesAccountId(ask)])
  const [topicArn, queueUrl] = await Promise.all([
    topicKept(link, accountId, name),
    queueKept(link, accountId, name),
  ])
  await awsQuery(ask, {
    service: SNS,
    operation: 'Subscribe',
    params: {
      TopicArn: topicArn,
      Protocol: AMAZON_SES_QUEUE_PROTOCOL,
      Endpoint: amazonSesArnOf(SQS, region, accountId, name),
      'Attributes.entry.1.key': 'RawMessageDelivery',
      'Attributes.entry.1.value': 'true',
    },
  })
  await eventsKept(link, name, topicArn)
  return { accountId, name, topicArn, queueUrl }
}

const tenantKept = async (ask: AwsAsk, tenant: string): Promise<void> => {
  const made = await amazonSesMade(() =>
    awsRest(ask, {
      method: AWS_METHODS.POST,
      path: AMAZON_SES_API_PATHS.TENANTS,
      needs: 'ses:CreateTenant',
      body: { TenantName: tenant, SuppressionAttributes: AMAZON_SES_TENANT_SUPPRESSION },
    }),
  )
  if (made) return
  await awsRest(ask, {
    method: AWS_METHODS.POST,
    path: AMAZON_SES_API_PATHS.TENANT_SUPPRESSION,
    needs: 'ses:PutTenantSuppressionAttributes',
    body: { TenantName: tenant, ...AMAZON_SES_TENANT_SUPPRESSION },
  })
}

export const amazonSesAssociated = async (
  ask: AwsAsk,
  tenant: string,
  resource: string,
): Promise<void> => {
  await amazonSesMade(() =>
    awsRest(ask, {
      method: AWS_METHODS.POST,
      path: AMAZON_SES_API_PATHS.TENANT_RESOURCES,
      needs: 'ses:CreateTenantResourceAssociation',
      body: { TenantName: tenant, ResourceArn: resource },
    }),
  )
}

export const amazonSesParted = (ask: AwsAsk, tenant: string, resource: string): Promise<void> =>
  amazonSesGone(() =>
    awsRest(ask, {
      method: AWS_METHODS.POST,
      path: AMAZON_SES_API_PATHS.TENANT_RESOURCE_REMOVAL,
      needs: 'ses:DeleteTenantResourceAssociation',
      body: { TenantName: tenant, ResourceArn: resource },
    }),
  )

export const amazonSesPrepared = async (
  link: DashboardAmazonSes,
  workspaceId: string,
): Promise<string> => {
  const { ask, region, store } = link
  const shared = await link.shared()
  const { accountId } = shared
  const tenant = amazonSesTenantOf(shared.name, workspaceId)
  await tenantKept(ask, tenant)
  await amazonSesAssociated(ask, tenant, amazonSesSetArn(shared, region))
  const domains = await store.rows(DASHBOARD_COLLECTIONS.DOMAINS, {
    workspaceId,
    limit: Number.MAX_SAFE_INTEGER,
    offset: 0,
  })
  for (const { platformDomainId } of domains) {
    const place = amazonSesPlaceOf(platformDomainId)
    if (place?.region !== region || place.accountId !== accountId) continue
    await amazonSesGone(() => amazonSesAssociated(ask, tenant, amazonSesIdentityArn(place)))
  }
  return amazonSesPlaceText({ region, accountId, domain: tenant })
}

const partsGone = async (parts: readonly AmazonSesPart[]): Promise<void> => {
  const unreached: unknown[] = []
  for (const { part, gone } of parts) {
    try {
      await amazonSesGone(gone)
    } catch (error) {
      const { code, unreachable } = awsFailureOf(error)
      log.warn('amazon_ses_left', { part, refusal: code })
      if (unreachable) unreached.push(error)
    }
  }
  if (unreached.length > 0) throw unreached[0]
}

const sharedGone = async (link: DashboardAmazonSes, name: string): Promise<void> => {
  const { ask, region, receives } = link
  const accountId = await amazonSesAccountId(ask)
  const sending: AmazonSesPart[] = [
    {
      part: 'configuration set',
      gone: () =>
        awsRest(ask, {
          method: AWS_METHODS.DELETE,
          path: fillPath(AMAZON_SES_API_PATHS.CONFIGURATION_SET, { name }),
          needs: 'ses:DeleteConfigurationSet',
        }),
    },
    {
      part: 'topic',
      gone: () =>
        awsQuery(ask, {
          service: SNS,
          operation: 'DeleteTopic',
          params: { TopicArn: amazonSesArnOf(SNS, region, accountId, name) },
        }),
    },
    {
      part: 'queue',
      gone: async () => {
        const { QueueUrl } = await awsQueue(ask, {
          operation: 'GetQueueUrl',
          body: { QueueName: name },
        })
        await awsQueue(ask, { operation: 'DeleteQueue', body: { QueueUrl } })
      },
    },
  ]
  const receiving: AmazonSesPart[] = [
    { part: 'receipt rule set', gone: () => amazonSesRuleSetGone(ask, name) },
    { part: 'bucket', gone: () => amazonSesBucketGone(ask, name, accountId, region) },
  ]
  await partsGone(receives ? [...sending, ...receiving] : sending)
}

export const amazonSesReleased = async (
  link: DashboardAmazonSes,
  workspaceId: string,
): Promise<void> => {
  const name = await link.stem()
  const tenant: AmazonSesPart = {
    part: 'tenant',
    gone: () =>
      awsRest(link.ask, {
        method: AWS_METHODS.POST,
        path: AMAZON_SES_API_PATHS.TENANT_REMOVAL,
        needs: 'ses:DeleteTenant',
        body: { TenantName: amazonSesTenantOf(name, workspaceId) },
      }),
  }
  const shared: AmazonSesPart = {
    part: 'setup',
    gone: async () => {
      if (await link.isLinked()) return
      link.setupLost()
      await sharedGone(link, name)
    },
  }
  await partsGone([tenant, shared])
}
