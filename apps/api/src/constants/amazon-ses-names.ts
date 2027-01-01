import { PRODUCT_SLUG } from '#api/constants/product-config'
import type { AmazonSesPolicy, AmazonSesRegion } from '#api/types/interfaces/amazon-ses-names'

export const AMAZON_NAME: string = 'Amazon'

export const AMAZON_SES_NAME: string = 'Amazon SES'

export const AMAZON_SES_STEM: string = `${PRODUCT_SLUG}-`

export const AMAZON_SES_USERS_URL: string = 'https://console.aws.amazon.com/iam/home#/users'

export const AMAZON_SES_HEADERS_MAX: number = 15

export const AMAZON_SES_REGION_DEFAULT: string = 'us-east-1'

export const AMAZON_SES_REGIONS: readonly AmazonSesRegion[] = [
  { id: 'us-east-1', name: 'US East (N. Virginia)', receives: true, isOffAtFirst: false },
  { id: 'us-east-2', name: 'US East (Ohio)', receives: true, isOffAtFirst: false },
  { id: 'us-west-1', name: 'US West (N. California)', receives: true, isOffAtFirst: false },
  { id: 'us-west-2', name: 'US West (Oregon)', receives: true, isOffAtFirst: false },
  { id: 'ca-central-1', name: 'Canada (Central)', receives: true, isOffAtFirst: false },
  { id: 'ca-west-1', name: 'Canada West (Calgary)', receives: false, isOffAtFirst: true },
  { id: 'mx-central-1', name: 'Mexico (Central)', receives: false, isOffAtFirst: true },
  { id: 'sa-east-1', name: 'South America (Sao Paulo)', receives: true, isOffAtFirst: false },
  { id: 'eu-central-1', name: 'Europe (Frankfurt)', receives: true, isOffAtFirst: false },
  { id: 'eu-central-2', name: 'Europe (Zurich)', receives: false, isOffAtFirst: true },
  { id: 'eu-west-1', name: 'Europe (Ireland)', receives: true, isOffAtFirst: false },
  { id: 'eu-west-2', name: 'Europe (London)', receives: true, isOffAtFirst: false },
  { id: 'eu-west-3', name: 'Europe (Paris)', receives: true, isOffAtFirst: false },
  { id: 'eu-north-1', name: 'Europe (Stockholm)', receives: true, isOffAtFirst: false },
  { id: 'eu-south-1', name: 'Europe (Milan)', receives: true, isOffAtFirst: true },
  { id: 'eu-south-2', name: 'Europe (Spain)', receives: false, isOffAtFirst: true },
  { id: 'af-south-1', name: 'Africa (Cape Town)', receives: true, isOffAtFirst: true },
  { id: 'il-central-1', name: 'Israel (Tel Aviv)', receives: true, isOffAtFirst: true },
  { id: 'ap-south-1', name: 'Asia Pacific (Mumbai)', receives: true, isOffAtFirst: false },
  { id: 'ap-south-2', name: 'Asia Pacific (Hyderabad)', receives: false, isOffAtFirst: true },
  { id: 'ap-east-2', name: 'Asia Pacific (Taipei)', receives: false, isOffAtFirst: true },
  { id: 'ap-northeast-1', name: 'Asia Pacific (Tokyo)', receives: true, isOffAtFirst: false },
  { id: 'ap-northeast-2', name: 'Asia Pacific (Seoul)', receives: true, isOffAtFirst: false },
  { id: 'ap-northeast-3', name: 'Asia Pacific (Osaka)', receives: true, isOffAtFirst: false },
  { id: 'ap-southeast-1', name: 'Asia Pacific (Singapore)', receives: true, isOffAtFirst: false },
  { id: 'ap-southeast-2', name: 'Asia Pacific (Sydney)', receives: true, isOffAtFirst: false },
  { id: 'ap-southeast-3', name: 'Asia Pacific (Jakarta)', receives: true, isOffAtFirst: true },
  { id: 'ap-southeast-4', name: 'Asia Pacific (Melbourne)', receives: false, isOffAtFirst: true },
  { id: 'ap-southeast-5', name: 'Asia Pacific (Malaysia)', receives: false, isOffAtFirst: true },
  { id: 'ap-southeast-6', name: 'Asia Pacific (New Zealand)', receives: false, isOffAtFirst: true },
  { id: 'ap-southeast-7', name: 'Asia Pacific (Thailand)', receives: false, isOffAtFirst: true },
]

export const AMAZON_SES_SENDING_ACTIONS: readonly string[] = [
  'ses:GetAccount',
  'ses:SendEmail',
  'ses:SendRawEmail',
  'ses:ApplyTrackingConfigurationOverrides',
  'ses:CreateEmailIdentity',
  'ses:TagResource',
  'ses:GetEmailIdentity',
  'ses:DeleteEmailIdentity',
  'ses:PutEmailIdentityMailFromAttributes',
  'ses:PutEmailIdentityFeedbackAttributes',
  'ses:PutEmailIdentityDkimSigningAttributes',
  'ses:CreateDnsSetupUrl',
  'ses:CreateConfigurationSet',
  'ses:DeleteConfigurationSet',
  'ses:CreateConfigurationSetEventDestination',
  'ses:UpdateConfigurationSetEventDestination',
  'ses:CreateTenant',
  'ses:GetTenant',
  'ses:DeleteTenant',
  'ses:PutTenantSuppressionAttributes',
  'ses:CreateTenantResourceAssociation',
  'ses:DeleteTenantResourceAssociation',
  'ses:ListSuppressedDestinations',
  'ses:GetSuppressedDestination',
  'ses:PutSuppressedDestination',
  'ses:DeleteSuppressedDestination',
  'ses:DescribeActiveReceiptRuleSet',
  'ses:SetActiveReceiptRuleSet',
  'ses:CreateReceiptRuleSet',
  'ses:DeleteReceiptRuleSet',
  'ses:CreateReceiptRule',
  'ses:UpdateReceiptRule',
  'ses:DeleteReceiptRule',
]

export const AMAZON_SES_REPORTING_ACTIONS: readonly string[] = [
  'sns:CreateTopic',
  'sns:SetTopicAttributes',
  'sns:Subscribe',
  'sns:DeleteTopic',
  'sqs:CreateQueue',
  'sqs:GetQueueUrl',
  'sqs:SetQueueAttributes',
  'sqs:ReceiveMessage',
  'sqs:DeleteMessage',
  'sqs:ChangeMessageVisibility',
  'sqs:DeleteQueue',
  's3:CreateBucket',
  's3:PutBucketPolicy',
  's3:PutLifecycleConfiguration',
  's3:ListBucket',
  's3:GetObject',
  's3:DeleteObject',
  's3:DeleteBucket',
]

export const AMAZON_SES_POLICY: AmazonSesPolicy = {
  Version: '2012-10-17',
  Statement: [
    {
      Effect: 'Allow',
      Action: AMAZON_SES_SENDING_ACTIONS,
      Resource: ['*'],
    },
    {
      Effect: 'Allow',
      Action: AMAZON_SES_REPORTING_ACTIONS,
      Resource: [
        `arn:aws:sns:*:*:${AMAZON_SES_STEM}*`,
        `arn:aws:sqs:*:*:${AMAZON_SES_STEM}*`,
        `arn:aws:s3:::${AMAZON_SES_STEM}*`,
      ],
    },
  ],
}

export const AMAZON_SES_POLICY_TEXT: string = JSON.stringify(AMAZON_SES_POLICY, null, 2)

export const amazonSesRegionOf = (id: string | null | undefined): AmazonSesRegion | null =>
  AMAZON_SES_REGIONS.find((region) => region.id === id) ?? null
