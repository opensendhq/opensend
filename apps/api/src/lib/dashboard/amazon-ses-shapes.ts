import { z } from 'zod'

const text = z.string().catch('')

const flag = z.boolean().catch(false)

const amount = z.number().catch(0)

const texts = z.array(z.string()).catch([])

export const amazonSesPerson = z.object({ emailAddress: text, diagnosticCode: text })

const people = z.array(amazonSesPerson).catch([])

const verdict = z
  .object({ status: text })
  .catch({ status: '' })
  .transform(({ status }) => status)

export const amazonSesAccount = z.object({
  EnforcementStatus: text,
  SendingEnabled: z.boolean().catch(true),
  ProductionAccessEnabled: z.boolean().catch(true),
  SendQuota: z
    .object({ Max24HourSend: amount, MaxSendRate: amount, SentLast24Hours: amount })
    .catch({ Max24HourSend: 0, MaxSendRate: 0, SentLast24Hours: 0 }),
})

export const amazonSesTenant = z.object({ Tenant: z.object({ SendingStatus: text }) })

export const amazonSesDkim = z
  .object({
    SigningEnabled: z.boolean().catch(true),
    Status: text,
    Tokens: texts,
    SigningHostedZone: text,
    SigningAttributesOrigin: text,
  })
  .catch({
    SigningEnabled: true,
    Status: '',
    Tokens: [],
    SigningHostedZone: '',
    SigningAttributesOrigin: '',
  })

export const amazonSesIdentity = z.object({
  VerifiedForSendingStatus: flag,
  FeedbackForwardingStatus: flag,
  DkimAttributes: amazonSesDkim,
  MailFromAttributes: z
    .object({ MailFromDomain: text, MailFromDomainStatus: text })
    .catch({ MailFromDomain: '', MailFromDomainStatus: '' }),
  Tags: z.array(z.object({ Key: text, Value: text })).catch([]),
})

export const amazonSesDkimRestarted = z.object({
  DkimStatus: text,
  DkimTokens: texts,
  SigningHostedZone: text,
})

export const amazonSesSetupLink = z.object({
  SetupUrl: text,
  DnsProvider: text,
})

export const amazonSesSuppressed = z.object({
  EmailAddress: z.string().min(1),
  Reason: text,
  LastUpdateTime: amount,
})

export const amazonSesQueued = z.object({
  MessageId: text,
  ReceiptHandle: z.string().min(1),
  Body: text,
  Attributes: z.record(z.string(), z.string()).catch({}),
})

export const amazonSesEvent = z.object({
  eventType: z.string().min(1),
  mail: z.object({
    messageId: z.string().min(1),
    timestamp: text,
    destination: texts,
    tags: z.record(z.string(), texts).catch({}),
  }),
  bounce: z
    .object({
      bounceType: text,
      bounceSubType: text,
      bouncedRecipients: people,
      feedbackId: text,
      timestamp: text,
    })
    .optional()
    .catch(undefined),
  complaint: z
    .object({
      complainedRecipients: people,
      complaintSubType: text,
      complaintFeedbackType: text,
      feedbackId: text,
      timestamp: text,
    })
    .optional()
    .catch(undefined),
  delivery: z
    .object({ recipients: texts, smtpResponse: text, timestamp: text })
    .optional()
    .catch(undefined),
  reject: z.object({ reason: text }).optional().catch(undefined),
  open: z.object({ timestamp: text, isBotEvent: text }).optional().catch(undefined),
  click: z.object({ timestamp: text, isBotEvent: text, link: text }).optional().catch(undefined),
  deliveryDelay: z
    .object({ delayType: text, delayedRecipients: people, timestamp: text })
    .optional()
    .catch(undefined),
})

export const amazonSesArrival = z.object({
  notificationType: z.string().min(1),
  mail: z.object({ messageId: z.string().min(1), source: text, timestamp: text }),
  receipt: z.object({
    recipients: texts,
    spamVerdict: verdict,
    virusVerdict: verdict,
    spfVerdict: verdict,
    dkimVerdict: verdict,
    dmarcVerdict: verdict,
    action: z.object({ type: text, bucketName: text, objectKey: text }),
  }),
})
