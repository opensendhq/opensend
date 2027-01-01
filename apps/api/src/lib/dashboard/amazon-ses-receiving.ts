import {
  AMAZON_SES_BUCKET_DAYS,
  AMAZON_SES_BUCKET_PAGES_MAX,
  AMAZON_SES_BUCKET_REASONS,
  AMAZON_SES_BUCKET_ROOM,
  AMAZON_SES_POLICY_VERSION,
  AMAZON_SES_REGION_FIRST,
  AMAZON_SES_SERVICE,
  AMAZON_SES_SPREADING,
  AMAZON_SES_TLS_OPTIONAL,
} from '#api/constants/amazon-ses'
import {
  AWS_CHECKSUM_HEADER,
  AWS_JSON,
  AWS_METHODS,
  AWS_ROOT_PATH,
  AWS_SCOPE_JOIN,
  AWS_SERVICES,
  AWS_XML,
} from '#api/constants/aws'
import {
  amazonSesGone,
  amazonSesMade,
  amazonSesSpread,
} from '#api/lib/dashboard/amazon-ses-failures'
import {
  amazonSesArnOf,
  amazonSesBucketOf,
  amazonSesRuleOf,
} from '#api/lib/dashboard/amazon-ses-place'
import { awsQuery } from '#api/lib/dashboard/aws-protocols'
import { awsChecksumOf, awsEncoded } from '#api/lib/dashboard/aws-signature'
import { awsXmlAt, awsXmlMembers, awsXmlOf, awsXmlText } from '#api/lib/dashboard/aws-xml'
import type {
  AmazonSesReceiving,
  AmazonSesRule,
  AmazonSesRuleSet,
  AmazonSesShared,
  DashboardAmazonSes,
} from '#api/types/interfaces/amazon-ses'
import type { AwsAnswer, AwsXmlNode } from '#api/types/interfaces/aws'
import type { AwsAsk } from '#api/types/types/aws'

const { S3, SES } = AWS_SERVICES

export const amazonSesObjectPath = (key: string): string =>
  `${AWS_ROOT_PATH}${key.split(AWS_SCOPE_JOIN).map(awsEncoded).join(AWS_SCOPE_JOIN)}`

const bucketSet = async (
  ask: AwsAsk,
  bucket: string,
  setting: string,
  needs: string,
  type: string,
  body: string,
): Promise<AwsAnswer> =>
  ask({
    service: S3,
    method: AWS_METHODS.PUT,
    bucket,
    query: { [setting]: '' },
    needs,
    headers: { 'content-type': type, [AWS_CHECKSUM_HEADER]: await awsChecksumOf(body) },
    body,
  })

const bucketKept = async (
  ask: AwsAsk,
  bucket: string,
  accountId: string,
  region: string,
): Promise<void> => {
  const elsewhere = region !== AMAZON_SES_REGION_FIRST
  await amazonSesMade(() =>
    ask({
      service: S3,
      method: AWS_METHODS.PUT,
      bucket,
      needs: 's3:CreateBucket',
      reasons: AMAZON_SES_BUCKET_REASONS,
      ...(elsewhere
        ? {
            headers: { 'content-type': AWS_XML },
            body: `<CreateBucketConfiguration xmlns="${AMAZON_SES_BUCKET_ROOM}"><LocationConstraint>${region}</LocationConstraint></CreateBucketConfiguration>`,
          }
        : {}),
    }),
  )
  await bucketSet(
    ask,
    bucket,
    'policy',
    's3:PutBucketPolicy',
    AWS_JSON,
    JSON.stringify({
      Version: AMAZON_SES_POLICY_VERSION,
      Statement: [
        {
          Effect: 'Allow',
          Principal: { Service: AMAZON_SES_SERVICE },
          Action: 's3:PutObject',
          Resource: `arn:aws:s3:::${bucket}/*`,
          Condition: {
            StringEquals: { 'AWS:SourceAccount': accountId },
            ArnLike: {
              'AWS:SourceArn': amazonSesArnOf(SES, region, accountId, 'receipt-rule-set/*'),
            },
          },
        },
      ],
    }),
  )
  await bucketSet(
    ask,
    bucket,
    'lifecycle',
    's3:PutLifecycleConfiguration',
    AWS_XML,
    `<LifecycleConfiguration xmlns="${AMAZON_SES_BUCKET_ROOM}"><Rule><ID>expire</ID><Filter><Prefix></Prefix></Filter><Status>Enabled</Status><Expiration><Days>${AMAZON_SES_BUCKET_DAYS}</Days></Expiration></Rule></LifecycleConfiguration>`,
  )
}

const ruleOf = (node: AwsXmlNode): AmazonSesRule => {
  const actions = awsXmlMembers(node, 'Actions')
  const stored = actions.map((action) => awsXmlAt(action, 'S3Action')).find(Boolean) ?? null
  const said = (name: string): string => (stored ? awsXmlText(stored, name) : '')
  return {
    name: awsXmlText(node, 'Name'),
    enabled: awsXmlText(node, 'Enabled') === 'true',
    scans: awsXmlText(node, 'ScanEnabled') === 'true',
    recipients: awsXmlMembers(node, 'Recipients').map(({ text }) => text.trim()),
    bucket: said('BucketName'),
    prefix: said('ObjectKeyPrefix'),
    topicArn: said('TopicArn'),
  }
}

export const amazonSesRuleSetOf = async (ask: AwsAsk): Promise<AmazonSesRuleSet | null> => {
  const told = await awsQuery(ask, { service: SES, operation: 'DescribeActiveReceiptRuleSet' })
  const active = awsXmlAt(
    told,
    'DescribeActiveReceiptRuleSetResponse',
    'DescribeActiveReceiptRuleSetResult',
  )
  const name = active ? awsXmlText(active, 'Metadata', 'Name') : ''
  if (!active || !name) return null
  return { name, rules: awsXmlMembers(active, 'Rules').map(ruleOf) }
}

export const amazonSesReceivingKept = async (
  { ask, region }: DashboardAmazonSes,
  { accountId, name }: AmazonSesShared,
): Promise<AmazonSesReceiving> => {
  const bucket = amazonSesBucketOf(name, accountId, region)
  await bucketKept(ask, bucket, accountId, region)
  const active = await amazonSesRuleSetOf(ask)
  if (active) return { bucket, ruleSet: active.name }
  await amazonSesMade(() =>
    awsQuery(ask, {
      service: SES,
      operation: 'CreateReceiptRuleSet',
      params: { RuleSetName: name },
    }),
  )
  await awsQuery(ask, {
    service: SES,
    operation: 'SetActiveReceiptRuleSet',
    params: { RuleSetName: name },
  })
  return { bucket, ruleSet: name }
}

const isSame = (held: AmazonSesRule, wanted: AmazonSesRule): boolean =>
  held.enabled &&
  held.scans &&
  held.recipients.join() === wanted.recipients.join() &&
  held.bucket === wanted.bucket &&
  held.prefix === wanted.prefix &&
  held.topicArn === wanted.topicArn

export const amazonSesRuleKept = async (
  { ask, tools }: DashboardAmazonSes,
  { name: stem, topicArn }: AmazonSesShared,
  { bucket }: AmazonSesReceiving,
  { name: ruleSet, rules }: AmazonSesRuleSet,
  domain: string,
): Promise<void> => {
  const wanted: AmazonSesRule = {
    name: await amazonSesRuleOf(stem, domain, tools.hash),
    enabled: true,
    scans: true,
    recipients: [domain],
    bucket,
    prefix: `${domain}${AWS_SCOPE_JOIN}`,
    topicArn,
  }
  const held = rules.find(({ name }) => name === wanted.name)
  if (held && isSame(held, wanted)) return
  await amazonSesSpread(tools.wait, AMAZON_SES_SPREADING, () =>
    awsQuery(ask, {
      service: SES,
      operation: held ? 'UpdateReceiptRule' : 'CreateReceiptRule',
      params: {
        RuleSetName: ruleSet,
        'Rule.Name': wanted.name,
        'Rule.Enabled': 'true',
        'Rule.TlsPolicy': AMAZON_SES_TLS_OPTIONAL,
        'Rule.ScanEnabled': 'true',
        'Rule.Recipients.member.1': domain,
        'Rule.Actions.member.1.S3Action.BucketName': bucket,
        'Rule.Actions.member.1.S3Action.ObjectKeyPrefix': wanted.prefix,
        'Rule.Actions.member.1.S3Action.TopicArn': topicArn,
      },
    }),
  )
}

export const amazonSesRuleGone = async (
  { ask, tools }: DashboardAmazonSes,
  stem: string,
  domain: string,
): Promise<void> => {
  const active = await amazonSesRuleSetOf(ask)
  const name = await amazonSesRuleOf(stem, domain, tools.hash)
  if (!active?.rules.some((rule) => rule.name === name)) return
  await amazonSesGone(() =>
    awsQuery(ask, {
      service: SES,
      operation: 'DeleteReceiptRule',
      params: { RuleSetName: active.name, RuleName: name },
    }),
  )
}

export const amazonSesRuleSetGone = async (ask: AwsAsk, name: string): Promise<void> => {
  const active = await amazonSesRuleSetOf(ask)
  if (active?.name === name) {
    if (active.rules.length > 0) return
    await awsQuery(ask, { service: SES, operation: 'SetActiveReceiptRuleSet' })
  }
  await amazonSesGone(() =>
    awsQuery(ask, {
      service: SES,
      operation: 'DeleteReceiptRuleSet',
      params: { RuleSetName: name },
    }),
  )
}

export const amazonSesObjectGone = (ask: AwsAsk, bucket: string, key: string): Promise<void> =>
  amazonSesGone(() =>
    ask({
      service: S3,
      method: AWS_METHODS.DELETE,
      bucket,
      path: amazonSesObjectPath(key),
      needs: 's3:DeleteObject',
    }),
  )

export const amazonSesBucketGone = async (
  ask: AwsAsk,
  stem: string,
  accountId: string,
  region: string,
): Promise<void> => {
  const bucket = amazonSesBucketOf(stem, accountId, region)
  for (let page = 0; page < AMAZON_SES_BUCKET_PAGES_MAX; page += 1) {
    const { bytes } = await ask({
      service: S3,
      method: AWS_METHODS.GET,
      bucket,
      query: { 'list-type': '2' },
      needs: 's3:ListBucket',
    })
    const listed = awsXmlAt(awsXmlOf(new TextDecoder().decode(bytes)), 'ListBucketResult')
    const keys = (listed?.children ?? [])
      .filter(({ name }) => name === 'Contents')
      .map((entry) => awsXmlText(entry, 'Key'))
      .filter(Boolean)
    for (const key of keys) await amazonSesObjectGone(ask, bucket, key)
    if (keys.length === 0) break
  }
  await ask({
    service: S3,
    method: AWS_METHODS.DELETE,
    bucket,
    needs: 's3:DeleteBucket',
  })
}
