import {
  AMAZON_NAME,
  AMAZON_SES_HEADERS_MAX,
  AMAZON_SES_NAME,
  AMAZON_SES_STEM,
  amazonSesRegionOf,
} from '#api/constants/amazon-ses-names'
import { AWS_CODES } from '#api/constants/aws'
import {
  DASHBOARD_LETTER_FILE_PROBLEMS,
  DASHBOARD_UNSUBSCRIBE_HEADERS,
} from '#api/constants/dashboard-letters'
import {
  DASHBOARD_PLATFORM_EVENTS,
  DASHBOARD_PLATFORM_VERDICTS,
} from '#api/constants/dashboard-platform'
import { DASHBOARD_SUPPRESSION_REASONS } from '#api/constants/dashboard-sets'
import { MINUTE_MS } from '#api/constants/generals'
import { MIB } from '#api/constants/images'
import { PRODUCT_SLUG } from '#api/constants/product-config'
import type {
  AmazonSesCodes,
  AmazonSesDkimStatuses,
  AmazonSesDomainDetails,
  AmazonSesEventTypes,
  AmazonSesMarks,
  AmazonSesRecordIds,
  AmazonSesTenantSuppression,
  AmazonSesSetupRecords,
} from '#api/types/interfaces/amazon-ses'
import type { DashboardLetterFileProblem } from '#api/types/types/dashboard-letters'
import type { DashboardSuppressionReason } from '#api/types/types/dashboard-sets'

export const AMAZON_SES_LOG_SCOPE: string = 'dashboard-amazon-ses'

export const AMAZON_SES_LINK_MARK: string = 'ses'

export const AMAZON_SES_LINK_STEM: string = `${AMAZON_SES_LINK_MARK}:`

export const AMAZON_SES_MARKS: AmazonSesMarks = {
  MADE: 'made',
  PROVED: 'proved',
  GIVEN: 'given',
}

export const AMAZON_SES_HOME_MARKS: readonly string[] = [
  AMAZON_SES_MARKS.PROVED,
  AMAZON_SES_MARKS.GIVEN,
]

export const AMAZON_SES_PARTS_MAX: number = 10

export const AMAZON_SES_NAME_DEEP: string = `A domain of more than ${AMAZON_SES_PARTS_MAX} parts cannot be added here.`

export const AMAZON_SES_DOMAINS_WAITING: number = 10

export const AMAZON_SES_PROBE_NAME: string = `${AMAZON_SES_STEM}${AMAZON_SES_LINK_MARK}`

export const AMAZON_SES_NAME_PURPOSE: string = 'amazon-ses-names'

export const AMAZON_SES_NAME_LENGTH: number = 10

export const AMAZON_SES_NAME_JOIN: string = '-'

export const AMAZON_SES_NAME_MAX: number = 64

export const AMAZON_SES_NAME_HASH: number = 32

export const AMAZON_SES_ARN: string = 'arn:aws'

export const AMAZON_SES_KEY_JOIN: string = '/'

export const AMAZON_SES_PLACE_JOIN: string = ':'

export const AMAZON_SES_SENDER_JOIN: string = '\n'

export const AMAZON_SES_DETAIL_JOIN: string = ' '

export const AMAZON_SES_DOT: string = '.'

export const AMAZON_SES_CODE_JOIN: string = '|'

export const AMAZON_SES_SAID: string = 'said'

export const AMAZON_SES_CODES: AmazonSesCodes = {
  NO_SENDER: 'no_sender',
  NOT_HELD: 'not_held',
  RATE: 'rate',
  QUOTA: 'quota',
  FILE_UNREACHED: 'file_unreached',
  FILES_TOO_LARGE: 'files_too_large',
  HEADERS_MANY: 'headers_many',
  BUCKET_TAKEN: 'bucket_taken',
  NO_ACCOUNT: 'no_account',
}

export const AMAZON_SES_CONTENT_ID_MAX: number = 78

export const AMAZON_SES_REASONS: Record<string, string> = {
  [AMAZON_SES_CODES.NO_SENDER]: `This domain is not set up for sending at ${AMAZON_SES_NAME} yet. Verify the domain first.`,
  [AMAZON_SES_CODES.NOT_HELD]: `${AMAZON_SES_NAME} keeps no schedule for this server, and this email could not be kept here until its time.`,
  [AMAZON_SES_CODES.RATE]: `The ${AMAZON_SES_NAME} account is at its sending rate for now.`,
  [AMAZON_SES_CODES.QUOTA]: `The ${AMAZON_SES_NAME} account has sent as many emails as it may in 24 hours.`,
  [AMAZON_SES_CODES.FILE_UNREACHED]: 'A file given by address could not be fetched.',
  [AMAZON_SES_CODES.FILES_TOO_LARGE]: 'The files given by address are larger than an email may carry.',
  [AMAZON_SES_CODES.HEADERS_MANY]: `${AMAZON_SES_NAME} takes at most ${AMAZON_SES_HEADERS_MAX} headers of your own on an email.`,
  [AMAZON_SES_CODES.BUCKET_TAKEN]: `Another AWS account holds the S3 bucket this server would keep arriving mail in, so it cannot receive.`,
  [AMAZON_SES_CODES.NO_ACCOUNT]: `${AMAZON_NAME} did not say which account the access key belongs to.`,
}

export const AMAZON_SES_FILE_CODES: Record<DashboardLetterFileProblem, string> = {
  [DASHBOARD_LETTER_FILE_PROBLEMS.UNREACHED]: AMAZON_SES_CODES.FILE_UNREACHED,
  [DASHBOARD_LETTER_FILE_PROBLEMS.TOO_LARGE]: AMAZON_SES_CODES.FILES_TOO_LARGE,
}

export const AMAZON_SES_SUSPENDED: string = `${AMAZON_NAME} has stopped the sending of this AWS account. The SES console says why.`

export const AMAZON_SES_PAUSED: string = `${AMAZON_SES_NAME} has paused the sending of this workspace. The SES console says why under Tenants, and it is resumed there, unless ${AMAZON_NAME} set the pause itself: then answer its case in the AWS Support Center.`

export const AMAZON_SES_SANDBOX: string = `This AWS account is still in the sandbox of ${AMAZON_SES_NAME}, which sends 200 emails a day and only to addresses and domains verified there. Ask for production access in the SES console.`

export const AMAZON_SES_SEND_REASONS: Record<string, string> = {
  AccountSuspendedException: AMAZON_SES_SUSPENDED,
  SendingPausedException: `Sending is paused at ${AMAZON_SES_NAME}. The SES console says why.`,
  MailFromDomainNotVerifiedException: `${AMAZON_NAME} does not find the bounce records of this domain. Check them on the page of the domain.`,
}

export const AMAZON_SES_QUEUE_REASONS: Record<string, string> = {
  QueueDeletedRecently: `${AMAZON_NAME} frees the name of a deleted queue after a minute. Try again then.`,
}

export const AMAZON_SES_BUCKET_REASONS: Record<string, string> = {
  BucketAlreadyExists: AMAZON_SES_REASONS[AMAZON_SES_CODES.BUCKET_TAKEN] ?? '',
}

export const AMAZON_SES_EXISTS: readonly string[] = [
  'AlreadyExistsException',
  'AlreadyExists',
  'BucketAlreadyOwnedByYou',
]

export const AMAZON_SES_SPREADING: readonly string[] = [
  'BadRequestException',
  'InvalidParameterValue',
  'InvalidParameter',
  'InvalidS3Configuration',
  'InvalidSnsTopic',
  'InvalidSNSDestination',
]

export const AMAZON_SES_SPREAD_WAITS_MS: readonly number[] = [1_500, 3_000, 6_000, 10_000]

export const AMAZON_SES_PARTING: readonly string[] = ['BadRequestException', 'ConflictException']

export const AMAZON_SES_PART_WAITS_MS: readonly number[] = [1_500, 3_000]

export const AMAZON_SES_LOST: RegExp = /\b(?:tenants?|configuration set)\b/i

export const AMAZON_SES_LOST_CODES: readonly string[] = [
  'AccessDeniedException',
  'NotFoundException',
  'BadRequestException',
  'ConfigurationSetDoesNotExist',
  'ConfigurationSetDoesNotExistException',
]

export const AMAZON_SES_REPAIR_MS: number = 60_000

export const AMAZON_SES_UNVERIFIED: RegExp = /not verified/i

export const AMAZON_SES_IDENTITY_BREAK: RegExp = /[\s,<>"…]+|\.{2,}/

export const AMAZON_SES_SENDER_UNVERIFIED: string = `${AMAZON_SES_NAME} no longer holds the domain of this email as verified. This server checks the domain again within a minute, and its page lists the records to add.`

export const AMAZON_SES_STANDING_CODES: readonly string[] = [
  'AccountSuspendedException',
  'SendingPausedException',
  'MailFromDomainNotVerifiedException',
  AWS_CODES.KEY_REFUSED,
  AWS_CODES.NOT_ALLOWED,
  AWS_CODES.CLOCK_WRONG,
  AWS_CODES.REGION_CLOSED,
]

export const AMAZON_SES_QUOTA_SPENT: RegExp = /daily (?:message|sending) quota/i

export const AMAZON_SES_QUOTA_HOLD_MS: number = 600_000

export const AMAZON_SES_RATE_WAITS_MS: readonly number[] = [1_100, 2_200, 4_400]

export const AMAZON_SES_REGION_FIRST: string = 'us-east-1'

export const AMAZON_SES_ID_HOST_FIRST: string = 'email'

export const AMAZON_SES_ID_DOMAIN: string = 'amazonses.com'

export const AMAZON_SES_SHUTDOWN: string = 'SHUTDOWN'

export const AMAZON_SES_PROBATION: string = 'PROBATION'

export const AMAZON_SES_ACCOUNT_TTL_MS: number = 60_000

export const AMAZON_SES_TENANT_STOPPED: string = 'DISABLED'

export const AMAZON_SES_PAUSE_TTL_MS: number = 5_000

export const AMAZON_SES_TURN_MAX_MS: number = 15_000

export const AMAZON_SES_LANES_MIN: number = 5

export const AMAZON_SES_LANES_MAX: number = 50

export const AMAZON_SES_LANE_SECONDS: number = 0.3

export const AMAZON_SES_ROOM_SECONDS: number = 15

export const AMAZON_SES_RESERVE_SHARE: number = 0.05

export const AMAZON_SES_RESERVED: string = `The ${AMAZON_SES_NAME} account has sent almost as many emails as it may in 24 hours. The last ${AMAZON_SES_RESERVE_SHARE * 100} percent are kept for other emails than broadcasts.`

export const AMAZON_SES_TOPIC_POLICY: string = 'Policy'

export const AMAZON_SES_QUEUE_PROTOCOL: string = 'sqs'

export const AMAZON_SES_POLICY_VERSION: string = '2012-10-17'

export const AMAZON_SES_SERVICE: string = 'ses.amazonaws.com'

export const AMAZON_SES_TOPIC_SERVICE: string = 'sns.amazonaws.com'

export const AMAZON_SES_QUEUE_ATTRIBUTES: Record<string, string> = {
  MessageRetentionPeriod: '1209600',
  VisibilityTimeout: '120',
  ReceiveMessageWaitTimeSeconds: '20',
}

export const AMAZON_SES_EVENT_TYPES: AmazonSesEventTypes = {
  SEND: 'Send',
  REJECT: 'Reject',
  BOUNCE: 'Bounce',
  COMPLAINT: 'Complaint',
  DELIVERY: 'Delivery',
  OPEN: 'Open',
  CLICK: 'Click',
  DELAY: 'DeliveryDelay',
}

export const AMAZON_SES_WANTED_EVENTS: readonly string[] = [
  'SEND',
  'REJECT',
  'BOUNCE',
  'COMPLAINT',
  'DELIVERY',
  'OPEN',
  'CLICK',
  'DELIVERY_DELAY',
]

export const AMAZON_SES_PLATFORM_EVENTS: Record<string, string> = {
  [AMAZON_SES_EVENT_TYPES.SEND]: DASHBOARD_PLATFORM_EVENTS.EMAIL_SENT,
  [AMAZON_SES_EVENT_TYPES.REJECT]: DASHBOARD_PLATFORM_EVENTS.EMAIL_FAILED,
  [AMAZON_SES_EVENT_TYPES.BOUNCE]: DASHBOARD_PLATFORM_EVENTS.EMAIL_BOUNCED,
  [AMAZON_SES_EVENT_TYPES.COMPLAINT]: DASHBOARD_PLATFORM_EVENTS.EMAIL_COMPLAINED,
  [AMAZON_SES_EVENT_TYPES.DELIVERY]: DASHBOARD_PLATFORM_EVENTS.EMAIL_DELIVERED,
  [AMAZON_SES_EVENT_TYPES.OPEN]: DASHBOARD_PLATFORM_EVENTS.EMAIL_OPENED,
  [AMAZON_SES_EVENT_TYPES.CLICK]: DASHBOARD_PLATFORM_EVENTS.EMAIL_CLICKED,
  [AMAZON_SES_EVENT_TYPES.DELAY]: DASHBOARD_PLATFORM_EVENTS.EMAIL_DELIVERY_DELAYED,
}

export const AMAZON_SES_BOT: string = 'Likely'

export const AMAZON_SES_PERMANENT: string = 'Permanent'

export const AMAZON_SES_AUTO_REPLY: string = 'AutoReply'

export const AMAZON_SES_NOT_SPAM: string = 'not-spam'

export const AMAZON_SES_LISTED_KINDS: readonly string[] = [
  'Suppressed',
  'OnAccountSuppressionList',
  'OnTenantSuppressionList',
  'EmailValidationSuppressed',
]

export const amazonSesLeftOut = (addresses: string): string =>
  `Left out, because they are on a suppression list at ${AMAZON_NAME}: ${addresses}.`

export const AMAZON_SES_REJECTED_DETAIL: string = `${AMAZON_NAME} found a virus in this email and did not send it.`

export const AMAZON_SES_EVENT_ID_PREFIX: string = 'ses:'

export const AMAZON_SES_SENT_ID_PREFIX: string = 'ses-sent:'

export const AMAZON_SES_SUPPRESSED_ID_PREFIX: string = 'ses-suppressed:'

export const AMAZON_SES_INBOUND_ID_PREFIX: string = 'ses-in:'

export const AMAZON_SES_RECEIVED: string = 'Received'

export const AMAZON_SES_STORED: string = 'S3'

export const AMAZON_SES_MAIL_MAX_BYTES: number = 41 * MIB

export const AMAZON_SES_MAIL_TIMEOUT_MS: number = 60_000

export const AMAZON_SES_MAIL_LANES: number = 2

export const AMAZON_SES_MAIL_WAITING: number = 40

export const AMAZON_SES_VERDICTS: Record<string, string> = {
  PASS: DASHBOARD_PLATFORM_VERDICTS.PASS,
  FAIL: DASHBOARD_PLATFORM_VERDICTS.FAIL,
}

export const AMAZON_SES_DKIM_STATUSES: AmazonSesDkimStatuses = {
  PENDING: 'PENDING',
  SUCCESS: 'SUCCESS',
  FAILED: 'FAILED',
  TEMPORARY_FAILURE: 'TEMPORARY_FAILURE',
  NOT_STARTED: 'NOT_STARTED',
}

export const AMAZON_SES_PROVED: readonly string[] = [
  AMAZON_SES_DKIM_STATUSES.SUCCESS,
  AMAZON_SES_DKIM_STATUSES.TEMPORARY_FAILURE,
]

export const AMAZON_SES_STOPPED: readonly string[] = [
  AMAZON_SES_DKIM_STATUSES.FAILED,
  AMAZON_SES_DKIM_STATUSES.NOT_STARTED,
]

export const AMAZON_SES_OWN_KEYS: string = 'AWS_SES'

export const AMAZON_SES_RESTART_REFUSED: readonly string[] = [
  'BadRequestException',
  'LimitExceededException',
]

export const AMAZON_SES_OTHER_KEYS: string = 'EXTERNAL'

export const AMAZON_SES_TAG: string = PRODUCT_SLUG

export const AMAZON_SES_KEY_LENGTH: string = 'RSA_2048_BIT'

export const AMAZON_SES_DKIM_ZONE: string = 'dkim.amazonses.com'

export const AMAZON_SES_DKIM_LABEL: string = '_domainkey'

export const AMAZON_SES_DKIM_NOBODYS: string = 'no-such-record'

export const AMAZON_SES_DMARC_LABEL: string = '_dmarc'

export const AMAZON_SES_DMARC_VALUE: string = 'v=DMARC1; p=none;'

export const AMAZON_SES_DMARC_SHAPE: RegExp = /^v\s*=\s*DMARC1\b/i

export const AMAZON_SES_BOUNCE_LABEL: string = 'ses-bounce'

export const AMAZON_SES_BOUNCE_DEFAULT: string = 'USE_DEFAULT_VALUE'

export const AMAZON_SES_SPF_VALUE: string = 'v=spf1 include:amazonses.com ~all'

export const AMAZON_SES_SPF_NEEDS: string = 'include:amazonses.com'

export const AMAZON_SES_SPF_SHAPE: RegExp = /^v=spf1\b/i

export const AMAZON_SES_MX_PRIORITY: number = 10

export const AMAZON_SES_RECORD_IDS: AmazonSesRecordIds = {
  DKIM: 'dkim',
  BOUNCE_MX: 'bounce-mx',
  BOUNCE_TXT: 'bounce-txt',
  DMARC: 'dmarc',
  RECEIVING: 'receiving',
}

export const AMAZON_SES_SETUP_RECORDS: AmazonSesSetupRecords = { Dkim: {}, MailFrom: {}, Dmarc: {} }

export const AMAZON_SES_NO_SETUP_CODE: string = 'DnsSetupNotSupportedException'

export const AMAZON_SES_SETUP_FRESH_MS: number = 10 * MINUTE_MS

export const AMAZON_SES_SETUP_AGAIN_MS: number = MINUTE_MS

export const AMAZON_SES_SETUPS_KEPT: number = 500

export const AMAZON_SES_TLS_OPTIONAL: string = 'Optional'

export const AMAZON_SES_BUCKET_ROOM: string = 'http://s3.amazonaws.com/doc/2006-03-01/'

export const AMAZON_SES_BUCKET_DAYS: number = 15

export const AMAZON_SES_BUCKET_PAGES_MAX: number = 50

export const AMAZON_SES_DOMAIN_DETAILS: AmazonSesDomainDetails = {
  waiting: `Add these records where the DNS of the domain is run. ${AMAZON_NAME} looks for them by itself, and this page follows.`,
  proxied: `Where the CNAME records should be, the DNS of this domain answers with addresses, so ${AMAZON_NAME} cannot read them. Switch the proxy off for all three where the DNS is run. Cloudflare calls that DNS only.`,
  checking: `The records are in place, and ${AMAZON_NAME} is confirming them. That takes minutes as a rule, and 72 hours at most.`,
  lost: `${AMAZON_NAME} no longer finds the DKIM records of this domain. Put them back, or it stops sending for the domain in a few days.`,
  suspended: AMAZON_SES_SUSPENDED,
  paused: AMAZON_SES_PAUSED,
  probation: `${AMAZON_NAME} has put the sending of this AWS account under review. The SES console says why.`,
  sandbox: AMAZON_SES_SANDBOX,
  mixedMx: `Other MX records stand beside the one of ${AMAZON_NAME}, so part of the mail of this domain goes elsewhere. Delete them to receive all of it here.`,
  unanswered:
    'The DNS of this domain did not answer just now, so a record may be missing from this list. It is looked up again by itself.',
  unreached:
    'No DNS lookup of this server was answered in the last hour, so it cannot say whether the mail of this domain goes to another service today. Publish the MX record at the domain only to receive its mail here, and the TXT record at _dmarc only where there is none yet. If a firewall is in the way, let the server out to dns.google.',
}

export const amazonSesForeignMx = (host: string): string =>
  `The mail of this domain goes to another mail service, so the record that would bring it here is left out. To move it here, wait until the domain is verified, since ${AMAZON_NAME} takes in no mail for it before. Then replace the MX records of that service with ${host}, priority ${AMAZON_SES_MX_PRIORITY}, and check the domain again after a while. To keep that service, add a subdomain that receives here, such as in.example.com. An inbox can then take the mail you forward to it.`

export const amazonSesOnlySends = (region: string): string =>
  `${AMAZON_SES_NAME} receives no mail in ${amazonSesRegionOf(region)?.name ?? region}, so this domain only sends.`

export const amazonSesReceivesNothing = (region: string): string =>
  `${AMAZON_SES_NAME} receives no mail in ${amazonSesRegionOf(region)?.name ?? region}.`

export const amazonSesHeaderRefused = (name: string): string =>
  `${AMAZON_SES_NAME} sets the header ${name} itself, so an email cannot carry one of its own.`

export const AMAZON_SES_OWN_HEADERS: readonly string[] = [
  'bcc',
  'cc',
  'content-disposition',
  'content-type',
  'content-transfer-encoding',
  'date',
  'from',
  'message-id',
  'mime-version',
  'reply-to',
  'return-path',
  'subject',
  'to',
]

export const AMAZON_SES_OWN_HEADER_STEM: string = 'x-ses-'

export const AMAZON_SES_REFERENCES: string = 'references'

export const AMAZON_SES_SENDER_HEADER: string = 'sender'

export const AMAZON_SES_HEADER_MAX: number = 996

export const AMAZON_SES_HEADERS_RELAYED: number =
  AMAZON_SES_HEADERS_MAX - DASHBOARD_UNSUBSCRIBE_HEADERS.length

export const amazonSesHeaderLong = (name: string): string =>
  `The header ${name} is too long: ${AMAZON_SES_NAME} takes ${AMAZON_SES_HEADER_MAX} characters, its name included.`

export const AMAZON_SES_NO_TRACK: string = 'ses:no-track'

export const AMAZON_SES_LINK_STARTS: readonly string[] = ['href="', "href='"]

export const AMAZON_SES_FILE_NAME_MAX: number = 255

export const AMAZON_SES_AUTO_HEADERS: Record<string, string> = {
  'Auto-Submitted': 'auto-generated',
}

export const AMAZON_SES_CHARSET: string = 'UTF-8'

export const AMAZON_SES_FILE_ENCODING: string = 'BASE64'

export const AMAZON_SES_FILE_ATTACHED: string = 'ATTACHMENT'

export const AMAZON_SES_FILE_INLINE: string = 'INLINE'

export const AMAZON_SES_FILES_MAX_BYTES: number = 29 * MIB

export const AMAZON_SES_FILE_TYPE_MAX: number = 78

export const AMAZON_SES_FILE_EXTENSION: string = 'bin'

export const AMAZON_SES_ON: string = 'ENABLED'

export const AMAZON_SES_OFF: string = 'DISABLED'

export const AMAZON_SES_SEND_TIMEOUT_MS: number = 60_000

export const AMAZON_SES_SEND_CHARS_PER_MS: number = 200

export const AMAZON_SES_PROBE_TIMEOUT_MS: number = 8_000

export const AMAZON_SES_LISTED_FOR: Record<string, DashboardSuppressionReason> = {
  BOUNCE: DASHBOARD_SUPPRESSION_REASONS.BOUNCE,
  COMPLAINT: DASHBOARD_SUPPRESSION_REASONS.COMPLAINT,
}

export const AMAZON_SES_TENANT_SUPPRESSION: AmazonSesTenantSuppression = {
  SuppressedReasons: ['BOUNCE', 'COMPLAINT'],
  SuppressionScope: 'TENANT',
}

export const AMAZON_SES_LISTED_BY_HAND: string = 'BOUNCE'

export const AMAZON_SES_LISTED_AT_ONCE: number = 10

export const AMAZON_SES_LISTED_PAGE: string = '1000'

export const AMAZON_SES_LISTED_PAGE_SMALL: string = '100'

export const AMAZON_SES_LISTED_PAGES_MAX: number = 50

export const AMAZON_SES_LISTED_MOST: number =
  Number(AMAZON_SES_LISTED_PAGE) * AMAZON_SES_LISTED_PAGES_MAX

export const AMAZON_SES_LISTED_MS: number = 60_000

export const AMAZON_SES_LISTED_REST: number = 10

export const AMAZON_SES_LISTED_PATIENCE_MS: number = 3_000

export const AMAZON_SES_LISTED_CHANGE_MS: number = 120_000

export const AMAZON_SES_LISTED_CHANGES_MAX: number = 10_000

export const AMAZON_SES_LISTED_REFUSED: string = 'BadRequestException'

export const AMAZON_SES_LISTED_BOXED: string = `${AMAZON_NAME} takes an address onto the list by hand only once this AWS account is out of the sandbox. Bounces and complaints are added by themselves.`

export const AMAZON_SES_KEPT_SUPPRESSION: string =
  'This address complained about an email, so it stays on the list.'

export const AMAZON_SES_QUEUE_BATCH: number = 10

export const AMAZON_SES_QUEUE_WAIT_SECONDS: number = 20

export const AMAZON_SES_QUEUE_BUSY_WAIT_SECONDS: number = 1

export const AMAZON_SES_QUEUE_TIMEOUT_MS: number = 30_000

export const AMAZON_SES_QUEUE_LANES_MAX: number = 8

export const AMAZON_SES_QUEUE_HANDLING_LANES: number = 5

export const AMAZON_SES_QUEUE_TAKEN: string = 'ApproximateReceiveCount'

export const AMAZON_SES_QUEUE_AGAIN_MAX_SECONDS: number = 3_600

export const AMAZON_SES_EARLY_TAKES: number = 10

export const AMAZON_SES_QUEUE_ENVELOPE: string = 'Notification'

export const AMAZON_SES_IDLE_MS: number = 5_000

export const AMAZON_SES_REST_MS: number = 1_000

export const AMAZON_SES_TROUBLED_MS: number = 15_000

export const AMAZON_SES_REFUSED_MS: number = 60_000

export const AMAZON_SES_LOOKS_EVERY_MS: number = 60_000

export const AMAZON_SES_UNDELETED_MS: number = 300_000

export const AMAZON_SES_DNS_HEARD_MS: number = 3_600_000

export const AMAZON_SES_UNPROVED_LOOK_MS: number = 900_000

