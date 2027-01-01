import type { AwsCodes, AwsMethods, AwsServices } from '#api/types/interfaces/aws'
import type { AwsService } from '#api/types/types/aws'

export const AWS_NAME: string = 'AWS'

export const AWS_DOMAIN: string = 'amazonaws.com'

export const AWS_SERVICES: AwsServices = {
  SES: 'ses',
  SNS: 'sns',
  SQS: 'sqs',
  S3: 's3',
  STS: 'sts',
}

export const AWS_HOST_STEMS: Record<AwsService, string> = {
  [AWS_SERVICES.SES]: 'email',
  [AWS_SERVICES.SNS]: 'sns',
  [AWS_SERVICES.SQS]: 'sqs',
  [AWS_SERVICES.S3]: 's3',
  [AWS_SERVICES.STS]: 'sts',
}

export const AWS_QUERY_VERSIONS: Record<string, string> = {
  [AWS_SERVICES.SES]: '2010-12-01',
  [AWS_SERVICES.SNS]: '2010-03-31',
  [AWS_SERVICES.STS]: '2011-06-15',
}

export const AWS_METHODS: AwsMethods = {
  GET: 'GET',
  HEAD: 'HEAD',
  POST: 'POST',
  PUT: 'PUT',
  DELETE: 'DELETE',
}

export const AWS_ROOT_PATH: string = '/'

export const AWS_JSON: string = 'application/json'

export const AWS_QUEUE_JSON: string = 'application/x-amz-json-1.0'

export const AWS_QUEUE_TARGET: string = 'AmazonSQS.'

export const AWS_FORM: string = 'application/x-www-form-urlencoded; charset=utf-8'

export const AWS_XML: string = 'application/xml'

export const AWS_SIGN_ALGORITHM: string = 'AWS4-HMAC-SHA256'

export const AWS_SIGN_KEY_STEM: string = 'AWS4'

export const AWS_SIGN_END: string = 'aws4_request'

export const AWS_SIGN_JOIN: string = '\n'

export const AWS_SCOPE_JOIN: string = '/'

export const AWS_HEADER_JOIN: string = ';'

export const AWS_QUERY_JOIN: string = '&'

export const AWS_DAY_LENGTH: number = 8

export const AWS_DATE_NOISE: RegExp = /[:-]|\.\d{3}/g

export const AWS_BLANKS: RegExp = /\s+/g

export const AWS_ENCODED_TOO: RegExp = /[!'()*]/g

export const AWS_DATE_HEADER: string = 'x-amz-date'

export const AWS_HASH_HEADER: string = 'x-amz-content-sha256'

export const AWS_CHECKSUM_HEADER: string = 'x-amz-checksum-sha256'

export const AWS_CHECKSUM_KIND: string = 'SHA-256'

export const AWS_TARGET_HEADER: string = 'x-amz-target'

export const AWS_ERROR_HEADER: string = 'x-amzn-errortype'

export const AWS_ERROR_TAIL: RegExp = /:.*$/s

export const AWS_ERROR_STEM: RegExp = /^.*#/s

export const AWS_XML_PARTS: RegExp = /<(\/?)([A-Za-z_][\w:.-]*)([^<>]*)>|<[^<>]*>|([^<]+)/g

export const AWS_XML_ENTITY: RegExp = /&(?:#x([0-9a-f]{1,6})|#(\d{1,7})|([a-z]{2,4}));/gi

export const AWS_XML_ENTITIES: Record<string, string> = {
  lt: '<',
  gt: '>',
  amp: '&',
  quot: '"',
  apos: "'",
}

export const AWS_XML_POINT_MAX: number = 0x10ffff

export const AWS_XML_MEMBER: string = 'member'

export const AWS_TIMEOUT_MS: number = 20_000

export const AWS_ANSWER_MAX_BYTES: number = 4_194_304

export const AWS_FAILURE_MAX: number = 400

export const AWS_BUSY_STATUS: number = 429

export const AWS_MISSING_STATUS: number = 404

export const AWS_FORBIDDEN_STATUS: number = 403

export const AWS_SERVER_FAULT_FROM: number = 500

export const AWS_RETRY_MAX_SECONDS: number = 60

export const AWS_RETRY_WAITS_MS: readonly number[] = [1_100, 2_200, 4_400]

export const AWS_PACED: readonly AwsService[] = [AWS_SERVICES.SES]

export const AWS_TURN_MS: number = 1_100

export const AWS_TURNS_MAX: number = 60

export const AWS_TURNS_AGAIN: number = 5

export const AWS_CLOCK_MS: number = 240_000

export const AWS_CODES: AwsCodes = {
  KEY_REFUSED: 'key_refused',
  NOT_ALLOWED: 'not_allowed',
  ADDRESS_UNSAFE: 'address_unsafe',
  NO_ANSWER: 'no_answer',
  CLOCK_WRONG: 'clock_wrong',
  REGION_CLOSED: 'region_closed',
  TOO_LARGE: 'too_large',
}

export const AWS_CODE_JOIN: string = '|'

export const AWS_LIST_JOIN: string = ', '

export const AWS_KEY_REFUSALS: readonly string[] = [
  'InvalidClientTokenId',
  'UnrecognizedClientException',
  'InvalidAccessKeyId',
  'SignatureDoesNotMatch',
  'InvalidSignatureException',
  'InvalidSignature',
  'IncompleteSignature',
  'IncompleteSignatureException',
  'MissingAuthenticationToken',
  'MissingAuthenticationTokenException',
  'AuthFailure',
  'ExpiredToken',
  'ExpiredTokenException',
]

export const AWS_NOT_ALLOWED: readonly string[] = [
  'AccessDenied',
  'AccessDeniedException',
  'AuthorizationError',
  'AuthorizationErrorException',
  'UnauthorizedOperation',
  'NotAuthorized',
]

export const AWS_THROTTLES: readonly string[] = [
  'Throttling',
  'ThrottlingException',
  'ThrottledException',
  'TooManyRequestsException',
  'RequestThrottled',
  'RequestThrottledException',
  'RequestLimitExceeded',
  'SlowDown',
]

export const AWS_CONFLICTS: readonly string[] = [
  'ConcurrentModificationException',
  'ConcurrentAccess',
  'ConcurrentAccessException',
  'OperationAborted',
  'QueueDeletedRecently',
]

export const AWS_MISSING: readonly string[] = [
  'NotFoundException',
  'NotFound',
  'NoSuchKey',
  'NoSuchBucket',
  'QueueDoesNotExist',
  'AWS.SimpleQueueService.NonExistentQueue',
  'RuleSetDoesNotExist',
  'RuleDoesNotExist',
]

export const AWS_LATE: readonly string[] = [
  'RequestExpired',
  'RequestTimeTooSkewed',
  'RequestInTheFuture',
]

export const AWS_DENIED_ACTION: RegExp =
  /not authorized to perform:? [`'"]?([a-z0-9-]{2,30}:[A-Za-z]{2,60})/

export const AWS_UNTIED: RegExp = /not associated with/i

export const AWS_CLOSED: readonly string[] = ['OptInRequired', 'SubscriptionRequiredException']

export const AWS_REASONS: Record<string, string> = {
  [AWS_CODES.KEY_REFUSED]: `${AWS_NAME} did not accept the access key. Check that its id and its secret are whole, and that it is still active there.`,
  [AWS_CODES.ADDRESS_UNSAFE]: `The address of ${AWS_NAME} in the settings of this server is not an https address, so nothing is sent to it.`,
  [AWS_CODES.NO_ANSWER]: `${AWS_NAME} did not answer in time.`,
  [AWS_CODES.CLOCK_WRONG]: `The clock of this server is wrong, and ${AWS_NAME} refuses a request that is minutes off. Set the clock of the server right.`,
  [AWS_CODES.REGION_CLOSED]: `The ${AWS_NAME} account cannot use this region yet. Turn the region on in the account, or choose another one.`,
  [AWS_CODES.TOO_LARGE]: `${AWS_NAME} answered with more than this server reads at once.`,
}

export const AWS_TEMPORARY_KEY_ID: RegExp = /^ASIA/

export const AWS_KEY_OR_REGION: string = `${AWS_NAME} did not accept the access key. This region is off in an account until you turn it on there, and until then ${AWS_NAME} does not know the key in it. If it is on, check that the id and the secret of the key are whole, and that it is still active.`

export const AWS_KEY_TEMPORARY: string = `This is a temporary access key, which ${AWS_NAME} gives out for some hours and only together with a token. Enter the access key of a user in IAM, whose id starts with AKIA.`

export const awsNotAllowed = (actions: readonly string[]): string =>
  actions.length === 1
    ? `The access key may not do this at ${AWS_NAME}: ${actions[0]}. Add it to the policy of its user.`
    : `The access key may not do these at ${AWS_NAME}: ${actions.join(AWS_LIST_JOIN)}. Add them to the policy of its user.`

export const awsAnswered = (message: string): string => `${AWS_NAME} answered: ${message}`
