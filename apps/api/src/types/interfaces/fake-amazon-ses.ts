import type { AwsKey } from '#api/types/interfaces/aws'
import type { DashboardPlatformFetch } from '#api/types/types/dashboard-platform'
import type { FakeAmazonLimit } from '#api/types/types/fake-amazon-ses'

export interface FakeAmazonRoute {
  method: string
  shape: RegExp
  operation: string
}

export interface FakeAmazonRefusal {
  status: number
  code: string
  message: string
}

export interface FakeAmazonRefusals {
  signature: FakeAmazonRefusal
  key: FakeAmazonRefusal
  noQueue: FakeAmazonRefusal
  noTopic: FakeAmazonRefusal
  noBucket: FakeAmazonRefusal
  noKey: FakeAmazonRefusal
  noChecksum: FakeAmazonRefusal
  notEmpty: FakeAmazonRefusal
  bucketTaken: FakeAmazonRefusal
  bucketOwned: FakeAmazonRefusal
  bucketPlace: FakeAmazonRefusal
}

export interface FakeAmazonCodes {
  BAD: string
  BROKEN: string
  EXISTS: string
  LIMIT: string
  MISSING: string
  REJECTED: string
  THROTTLED: string
}

export interface FakeAmazonStatuses {
  PENDING: string
  SUCCESS: string
}

export interface FakeAmazonBounced {
  bounceType: string
  bounceSubType: string
}

export interface FakeAmazonPerson {
  emailAddress: string
}

export interface FakeAmazonVerdict {
  status: string
}

export interface FakeAmazonPolicyKeys {
  account: string
  arn: string
}

export interface FakeAmazonAccountFacts {
  enforcement: string
  sending: boolean
  production: boolean
  dayMax: number
  rate: number
  daySent: number
}

export interface FakeAmazonCall {
  service: string
  operation: string
  action: string
  region: string
  method: string
  path: string
  parts: string[]
  bucket: string
  key: string
  query: Record<string, string>
  headers: Headers
  body: Record<string, unknown>
  text: string
  at: number
}

export interface FakeAmazonFault {
  operation: string
  times: number
  status?: number
  code?: string
  message?: string
  lost?: boolean
  kept?: boolean
}

export interface FakeAmazonIdentity {
  name: string
  verified: boolean
  signing: boolean
  origin: string
  dkim: string
  tokens: string[]
  zone: string
  mailFrom: string
  mailFromStatus: string
  forwarding: boolean
  tags: Record<string, string>
}

export interface FakeAmazonDestination {
  enabled: boolean
  types: string[]
  topicArn: string
}

export interface FakeAmazonSet {
  name: string
  destinations: Record<string, FakeAmazonDestination>
}

export interface FakeAmazonListed {
  address: string
  reason: string
  at: number
  byHand: boolean
}

export interface FakeAmazonTenant {
  name: string
  sending: string
  resources: string[]
  reasons: string[]
  scope: string
  listed: FakeAmazonListed[]
}

export interface FakeAmazonSubscription {
  endpoint: string
  raw: boolean
}

export interface FakeAmazonTopic {
  arn: string
  policy: string
  subscriptions: FakeAmazonSubscription[]
}

export interface FakeAmazonQueued {
  id: string
  handle: string
  body: string
  taken: number
  visibleAt: number
}

export interface FakeAmazonQueue {
  name: string
  url: string
  attributes: Record<string, string>
  messages: FakeAmazonQueued[]
}

export interface FakeAmazonBucket {
  name: string
  region: string
  policy: string
  lifecycle: string
  objects: Map<string, Uint8Array<ArrayBuffer>>
}

export interface FakeAmazonRule {
  name: string
  enabled: boolean
  scans: boolean
  tls: string
  recipients: string[]
  bucket: string
  prefix: string
  topicArn: string
}

export interface FakeAmazonRuleSet {
  name: string
  rules: FakeAmazonRule[]
}

export interface FakeAmazonSend {
  messageId: string
  at: number
  from: string
  to: string[]
  recipients: string[]
  set: string
  tenant: string
  tags: Record<string, string>
  body: Record<string, unknown>
}

export interface FakeAmazonLimits {
  NONE: 'none'
  EACH: 'each'
  ALL: 'all'
}

export interface FakeAmazonState {
  calls: FakeAmazonCall[]
  limit: FakeAmazonLimit
  takenAt: Record<string, number>
  key: AwsKey
  lacking: string[]
  faults: FakeAmazonFault[]
  down: boolean
  ahead: number
  account: FakeAmazonAccountFacts
  identities: Record<string, FakeAmazonIdentity>
  sets: Record<string, FakeAmazonSet>
  tenants: Record<string, FakeAmazonTenant>
  topics: Record<string, FakeAmazonTopic>
  queues: Record<string, FakeAmazonQueue>
  goneQueues: Record<string, number>
  buckets: Record<string, FakeAmazonBucket>
  takenBuckets: string[]
  ruleSets: Record<string, FakeAmazonRuleSet>
  active: string
  sends: FakeAmazonSend[]
  boxed: string[]
  pageMax: number
  silent: boolean
  slow: Record<string, Promise<void>>
  bareKeys: boolean
  setupUrl: string
}

export interface FakeAmazonWorld {
  state: FakeAmazonState
  now: () => number
  next: (stem: string) => string
  arnOf: (service: string, resource: string) => string
  published: (topicArn: string, message: string, sourceArn: string) => boolean
}

export interface FakeAmazonArrival {
  from?: string
  to: string | string[]
  raw: string
  verdicts?: Record<string, string>
}

export interface FakeAmazonSource {
  service: string
  action: string
  resource: string
  account: string
  arn: string
}

export interface FakeAmazonSes {
  state: FakeAmazonState
  fetcher: DashboardPlatformFetch
  verify: (domain: string) => void
  arrive: (mail: FakeAmazonArrival) => string | null
  tell: (messageId: string, kind: string, about?: Record<string, unknown>) => boolean
  fail: (operation: string, fault?: Partial<FakeAmazonFault>) => void
  waiting: () => number
}
