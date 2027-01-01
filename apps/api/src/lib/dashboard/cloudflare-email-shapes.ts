import { z } from 'zod'

const text = z.string().catch('')

const flag = z.boolean().catch(false)

const texts = z.array(z.string()).catch([])

const priority = z.number().optional().catch(undefined)

export const cloudflareZone = z.object({
  id: z.string().min(1),
  name: text,
  status: text,
  account: z.object({ id: text, name: text }),
})

export const cloudflareSendingDomain = z.object({
  tag: z.string().min(1),
  name: text,
  enabled: flag,
  drop_suppressed_recipients: z.boolean().optional().catch(undefined),
})

export const cloudflareRecord = z.object({
  type: text,
  name: text,
  content: text,
  priority,
})

export const cloudflareDnsProblem = z.object({
  code: text,
  existing: cloudflareRecord.optional().catch(undefined),
  missing: cloudflareRecord.optional().catch(undefined),
  multiple: z.array(cloudflareRecord).optional().catch(undefined),
})

export const cloudflareDnsStatus = z.object({
  status: text,
  records: z.array(cloudflareRecord).catch([]),
  errors: z.array(cloudflareDnsProblem).catch([]),
})

export const cloudflareRoutingDns = z
  .object({
    record: z.array(cloudflareRecord).catch([]),
    errors: z.array(cloudflareDnsProblem).catch([]),
  })
  .catch({ record: [], errors: [] })

export const cloudflareLimits = z.object({
  recipient_mode: text,
})

export const cloudflareReputation = z.object({
  status: text,
})

export const cloudflareRouting = z
  .object({ enabled: flag, status: text, support_subaddress: flag })
  .catch({ enabled: false, status: '', support_subaddress: false })

export const cloudflareRule = z
  .object({
    id: text,
    enabled: flag,
    matchers: z.array(z.object({ type: text, field: text, value: text })).catch([]),
    actions: z.array(z.object({ type: text, value: texts })).catch([]),
  })
  .catch({ id: '', enabled: false, matchers: [], actions: [] })

export const cloudflareQueue = z.object({
  queue_id: z.string().min(1),
  queue_name: text,
  consumers: z
    .array(z.object({ consumer_id: text, type: text, script: text, script_name: text }))
    .catch([]),
})

export const cloudflareSubscription = z.object({
  id: z.string().min(1),
  name: text,
  enabled: flag,
  source: z
    .object({ type: text, zone_id: text, domain: text })
    .catch({ type: '', zone_id: '', domain: '' }),
})

export const cloudflareWorkerSettings = z.object({
  bindings: z.array(z.object({ type: text, name: text, text })).catch([]),
})

export const cloudflareSent = z.object({
  message_id: text,
  delivered: texts,
  queued: texts,
  permanent_bounces: texts,
  suppressed_recipients: texts,
})

export const cloudflareSuppression = z.object({
  id: z.string().min(1),
  email: text,
  reason: text,
  read_only: flag,
  note: text,
  created_at: text,
  expires_at: text,
  scope: z.object({ type: text, value: text }).catch({ type: '', value: '' }),
})

export const cloudflareSuppressed = z.object({
  id: z.string().min(1),
})

export const cloudflareListed = z.object({
  items: z.array(z.object({ index: z.number(), id: text, status: text, error: text })),
})

export const cloudflareRelayBatch = z.object({
  events: z.array(z.unknown()),
})

export const cloudflareRelayFacts = z.object({
  from: text,
  to: z.string().min(1),
})

export const cloudflareEvent = z.object({
  type: z.string(),
  source: z.object({ domain: z.string().min(1) }),
  payload: z.object({
    eventId: z.string().min(1),
    messageId: z.string().min(1),
    sender: text,
    recipient: text,
    subject: z.string().optional().catch(undefined),
    delivery: z.object({ smtpResponse: text }).optional().catch(undefined),
    bounce: z.object({ type: text, reason: text }).optional().catch(undefined),
    failure: z.object({ reason: text }).optional().catch(undefined),
    rejection: z.object({ reason: text, party: text, detail: text }).optional().catch(undefined),
    complaint: z.object({ type: text }).optional().catch(undefined),
  }),
  metadata: z.object({ eventTimestamp: text }).catch({ eventTimestamp: '' }),
})
