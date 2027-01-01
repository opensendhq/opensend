import type {
  FakeAmazonAccountFacts,
  FakeAmazonBounced,
  FakeAmazonCodes,
  FakeAmazonLimits,
  FakeAmazonPolicyKeys,
  FakeAmazonRefusals,
  FakeAmazonRoute,
  FakeAmazonStatuses,
} from '#api/types/interfaces/fake-amazon-ses'

export const FAKE_AMAZON_ACCOUNT: string = '123456789012'

export const FAKE_AMAZON_USER: string = 'opensend'

export const FAKE_AMAZON_USER_ARN: string = `arn:aws:iam::${FAKE_AMAZON_ACCOUNT}:user/${FAKE_AMAZON_USER}`

export const FAKE_AMAZON_ID_PAD: number = 8

export const FAKE_AMAZON_SKEW_MS: number = 300_000

export const FAKE_AMAZON_SECOND_MS: number = 1_000

export const FAKE_AMAZON_LIMITS: FakeAmazonLimits = { NONE: 'none', EACH: 'each', ALL: 'all' }

export const FAKE_AMAZON_UNLIMITED: readonly string[] = ['SendEmail']

export const FAKE_AMAZON_RULES_MAX: number = 200

export const FAKE_AMAZON_QUEUE_REST_MS: number = 60_000

export const FAKE_AMAZON_VISIBILITY: string = 'VisibilityTimeout'

export const FAKE_AMAZON_VISIBILITY_SECONDS: number = 30

export const FAKE_AMAZON_ZONE: string = 'dkim.amazonses.test'

export const FAKE_AMAZON_ALGORITHM: string = 'AWS4-HMAC-SHA256'

export const FAKE_AMAZON_SIGNATURE: RegExp =
  /^AWS4-HMAC-SHA256 Credential=([^/]+)\/(\d{8})\/([a-z0-9-]+)\/([a-z0-9]+)\/aws4_request, SignedHeaders=([a-z0-9;-]+), Signature=([0-9a-f]{64})$/

export const FAKE_AMAZON_MOMENT: RegExp = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/

export const FAKE_AMAZON_BLANKS: RegExp = /\s+/g

export const FAKE_AMAZON_KEPT: RegExp = /[A-Za-z0-9_.~-]/

export const FAKE_AMAZON_HOST: RegExp =
  /^(?:([a-z0-9.-]+)\.)?(email|sns|sqs|s3|sts)\.([a-z0-9-]+)\.amazonaws\.com$/

export const FAKE_AMAZON_HOST_SERVICES: Record<string, string> = {
  email: 'ses',
  sns: 'sns',
  sqs: 'sqs',
  s3: 's3',
  sts: 'sts',
}

export const FAKE_AMAZON_STORED_HEADERS: readonly string[] = ['host', 'x-amz-date']

export const FAKE_AMAZON_OBJECT_HEADERS: readonly string[] = [
  ...FAKE_AMAZON_STORED_HEADERS,
  'x-amz-content-sha256',
]

export const FAKE_AMAZON_TAGGING: string = 'ses:TagResource'

export const FAKE_AMAZON_TRACKING: string = 'ses:ApplyTrackingConfigurationOverrides'

export const FAKE_AMAZON_UNTRACKED: string = `User '${FAKE_AMAZON_USER_ARN}' is not authorized to perform '${FAKE_AMAZON_TRACKING}'`

export const FAKE_AMAZON_RULE_FIELD: string = 'Rule.Actions.member.1.S3Action.'

export const FAKE_AMAZON_RULE_STOP: string =
  '<member><StopAction><Scope>RuleSet</Scope></StopAction></member>'

export const FAKE_AMAZON_REJECTED: [string, Record<string, unknown>] = [
  'reject',
  { reason: 'Bad content' },
]

export const FAKE_AMAZON_SENT: [string, Record<string, unknown>] = ['send', {}]

export const FAKE_AMAZON_ROUTES: readonly FakeAmazonRoute[] = [
  { method: 'GET', shape: /^\/v2\/email\/account$/, operation: 'GetAccount' },
  { method: 'POST', shape: /^\/v2\/email\/outbound-emails$/, operation: 'SendEmail' },
  { method: 'POST', shape: /^\/v2\/email\/identities$/, operation: 'CreateEmailIdentity' },
  { method: 'GET', shape: /^\/v2\/email\/identities\/([^/]+)$/, operation: 'GetEmailIdentity' },
  { method: 'DELETE', shape: /^\/v2\/email\/identities\/([^/]+)$/, operation: 'DeleteEmailIdentity' },
  {
    method: 'PUT',
    shape: /^\/v2\/email\/identities\/([^/]+)\/dkim\/signing$/,
    operation: 'PutEmailIdentityDkimSigningAttributes',
  },
  {
    method: 'PUT',
    shape: /^\/v2\/email\/identities\/([^/]+)\/mail-from$/,
    operation: 'PutEmailIdentityMailFromAttributes',
  },
  {
    method: 'PUT',
    shape: /^\/v2\/email\/identities\/([^/]+)\/feedback$/,
    operation: 'PutEmailIdentityFeedbackAttributes',
  },
  {
    method: 'POST',
    shape: /^\/v2\/email\/identities\/([^/]+)\/dns-setup-url$/,
    operation: 'CreateDnsSetupUrl',
  },
  { method: 'POST', shape: /^\/v2\/email\/configuration-sets$/, operation: 'CreateConfigurationSet' },
  {
    method: 'DELETE',
    shape: /^\/v2\/email\/configuration-sets\/([^/]+)$/,
    operation: 'DeleteConfigurationSet',
  },
  {
    method: 'POST',
    shape: /^\/v2\/email\/configuration-sets\/([^/]+)\/event-destinations$/,
    operation: 'CreateConfigurationSetEventDestination',
  },
  {
    method: 'PUT',
    shape: /^\/v2\/email\/configuration-sets\/([^/]+)\/event-destinations\/([^/]+)$/,
    operation: 'UpdateConfigurationSetEventDestination',
  },
  { method: 'POST', shape: /^\/v2\/email\/tenants$/, operation: 'CreateTenant' },
  { method: 'POST', shape: /^\/v2\/email\/tenants\/get$/, operation: 'GetTenant' },
  { method: 'POST', shape: /^\/v2\/email\/tenants\/delete$/, operation: 'DeleteTenant' },
  {
    method: 'POST',
    shape: /^\/v2\/email\/tenant\/suppression$/,
    operation: 'PutTenantSuppressionAttributes',
  },
  {
    method: 'POST',
    shape: /^\/v2\/email\/tenants\/resources$/,
    operation: 'CreateTenantResourceAssociation',
  },
  {
    method: 'POST',
    shape: /^\/v2\/email\/tenants\/resources\/delete$/,
    operation: 'DeleteTenantResourceAssociation',
  },
  {
    method: 'GET',
    shape: /^\/v2\/email\/suppression\/addresses$/,
    operation: 'ListSuppressedDestinations',
  },
  {
    method: 'PUT',
    shape: /^\/v2\/email\/suppression\/addresses$/,
    operation: 'PutSuppressedDestination',
  },
  {
    method: 'GET',
    shape: /^\/v2\/email\/suppression\/addresses\/([^/]+)$/,
    operation: 'GetSuppressedDestination',
  },
  {
    method: 'DELETE',
    shape: /^\/v2\/email\/suppression\/addresses\/([^/]+)$/,
    operation: 'DeleteSuppressedDestination',
  },
]

export const FAKE_AMAZON_ACTIONS: Record<string, string> = {
  's3:HeadBucket': 's3:ListBucket',
  's3:ListObjectsV2': 's3:ListBucket',
  's3:PutBucketLifecycleConfiguration': 's3:PutLifecycleConfiguration',
  'sqs:DeleteMessageBatch': 'sqs:DeleteMessage',
  'sqs:ChangeMessageVisibilityBatch': 'sqs:ChangeMessageVisibility',
}

export const FAKE_AMAZON_FREE: readonly string[] = ['sts:GetCallerIdentity']

export const FAKE_AMAZON_HEALTHY: FakeAmazonAccountFacts = {
  enforcement: 'HEALTHY',
  sending: true,
  production: true,
  dayMax: 50_000,
  rate: 14,
  daySent: 0,
}

export const FAKE_AMAZON_CODES: FakeAmazonCodes = {
  BAD: 'BadRequestException',
  BROKEN: 'InternalFailure',
  EXISTS: 'AlreadyExistsException',
  LIMIT: 'LimitExceededException',
  MISSING: 'NotFoundException',
  REJECTED: 'MessageRejected',
  THROTTLED: 'TooManyRequestsException',
}

export const FAKE_AMAZON_STATUSES: FakeAmazonStatuses = {
  PENDING: 'PENDING',
  SUCCESS: 'SUCCESS',
}

export const FAKE_AMAZON_TENANT_SENDS: string = 'ENABLED'

export const FAKE_AMAZON_TENANT_STOPPED: string = 'DISABLED'

export const FAKE_AMAZON_LISTED: string = 'TENANT'

export const FAKE_AMAZON_BOUNCED: FakeAmazonBounced = {
  bounceType: 'Permanent',
  bounceSubType: 'General',
}

export const FAKE_AMAZON_SENDER: string = 'ada@customer.test'

export const FAKE_AMAZON_REFUSALS: FakeAmazonRefusals = {
  signature: {
    status: 403,
    code: 'SignatureDoesNotMatch',
    message:
      'The request signature we calculated does not match the signature you provided. Check your AWS Secret Access Key and signing method.',
  },
  key: {
    status: 403,
    code: 'InvalidClientTokenId',
    message: 'The security token included in the request is invalid.',
  },
  noQueue: {
    status: 400,
    code: 'com.amazonaws.sqs#QueueDoesNotExist',
    message: 'The specified queue does not exist.',
  },
  noTopic: { status: 404, code: 'NotFound', message: 'Topic does not exist' },
  noBucket: { status: 404, code: 'NoSuchBucket', message: 'The specified bucket does not exist' },
  noKey: { status: 404, code: 'NoSuchKey', message: 'The specified key does not exist.' },
  noChecksum: {
    status: 400,
    code: 'InvalidRequest',
    message: 'Missing required header for this request: Content-MD5 OR x-amz-checksum-*',
  },
  notEmpty: {
    status: 409,
    code: 'BucketNotEmpty',
    message: 'The bucket you tried to delete is not empty',
  },
  bucketTaken: {
    status: 409,
    code: 'BucketAlreadyExists',
    message: 'The requested bucket name is not available.',
  },
  bucketOwned: {
    status: 409,
    code: 'BucketAlreadyOwnedByYou',
    message:
      'Your previous request to create the named bucket succeeded and you already own it.',
  },
  bucketPlace: {
    status: 400,
    code: 'IllegalLocationConstraintException',
    message:
      'The unspecified location constraint is incompatible for the region specific endpoint this request was sent to.',
  },
}

export const FAKE_AMAZON_POLICY_KEYS: FakeAmazonPolicyKeys = {
  account: 'aws:sourceaccount',
  arn: 'aws:sourcearn',
}

export const FAKE_AMAZON_LOOSE: readonly string[] = ['ArnLike', 'StringLike']

export const FAKE_AMAZON_PROVED: string =
  'Successfully validated SNS topic for Amazon SES event publishing.'

export const FAKE_AMAZON_SETUP_OBJECT: string = 'AMAZON_SES_SETUP_NOTIFICATION'

export const FAKE_AMAZON_EVENT_KINDS: Record<string, string> = {
  Send: 'SEND',
  Reject: 'REJECT',
  Bounce: 'BOUNCE',
  Complaint: 'COMPLAINT',
  Delivery: 'DELIVERY',
  Open: 'OPEN',
  Click: 'CLICK',
  DeliveryDelay: 'DELIVERY_DELAY',
}

export const FAKE_AMAZON_SEND_FIELDS: readonly string[] = [
  'FromEmailAddress',
  'Destination',
  'ReplyToAddresses',
  'Content',
  'EmailTags',
  'ConfigurationSetName',
  'TenantName',
  'ConfigurationOverrides',
]

export const FAKE_AMAZON_SIMPLE_FIELDS: readonly string[] = [
  'Subject',
  'Body',
  'Headers',
  'Attachments',
]

export const FAKE_AMAZON_FILE_FIELDS: readonly string[] = [
  'FileName',
  'RawContent',
  'ContentTransferEncoding',
  'ContentDisposition',
  'ContentType',
  'ContentId',
]

export const FAKE_AMAZON_SENDER_HEADER: string = 'sender'

export const FAKE_AMAZON_OWN_HEADERS: readonly string[] = [
  'bcc',
  'cc',
  'content-disposition',
  'content-type',
  'date',
  'from',
  'message-id',
  'mime-version',
  'reply-to',
  'return-path',
  'subject',
  'to',
]

export const FAKE_AMAZON_HEADERS_MAX: number = 15

export const FAKE_AMAZON_HEADER_NAME_MAX: number = 126

export const FAKE_AMAZON_HEADER_MAX: number = 996

export const FAKE_AMAZON_RECIPIENTS_MAX: number = 50

export const FAKE_AMAZON_FILE_NAME_MAX: number = 255

export const FAKE_AMAZON_FILE_WORD_MAX: number = 78

export const FAKE_AMAZON_MESSAGE_MAX: number = 41_943_040

export const FAKE_AMAZON_BATCH_MAX: number = 10

export const FAKE_AMAZON_PAGE_MAX: number = 1_000

export const FAKE_AMAZON_PRINTABLE: RegExp = /^[\x20-\x7E]+$/

export const FAKE_AMAZON_ASCII: RegExp = /^[\x20-\x7E]*$/

export const FAKE_AMAZON_TAG: RegExp = /^[A-Za-z0-9_-]{1,256}$/

export const FAKE_AMAZON_NAMED: RegExp = /^[A-Za-z0-9_-]{1,64}$/

export const FAKE_AMAZON_RULE_NAME: RegExp = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,62}[A-Za-z0-9]$/

export const FAKE_AMAZON_PLUS: RegExp = /\+[^@]*@/

export const FAKE_AMAZON_BUCKET_NAME: RegExp = /^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/

export const FAKE_AMAZON_FILE_NAME: RegExp = /\.([A-Za-z0-9]{1,10})$/

export const FAKE_AMAZON_BASE64: RegExp =
  /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/

export const FAKE_AMAZON_BAD_FILES: readonly string[] = ['exe', 'bat', 'cmd', 'js', 'vbs', 'scr']

export const FAKE_AMAZON_ANGLED: RegExp = /<([^<>]+)>\s*$/

export const FAKE_AMAZON_WILD: string = '*'

export const FAKE_AMAZON_SPECIAL: RegExp = /[.+?^${}()|[\]\\]/g
