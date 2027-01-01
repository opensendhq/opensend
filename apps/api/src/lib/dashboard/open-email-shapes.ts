import { OPEN_EMAIL_VERDICT } from '#api/constants/open-email'
import { z } from 'zod'

const text = z.string().catch('')

const textOrNull = z.string().nullable().catch(null)

const flag = z.boolean().catch(false)

const count = z.number().catch(0)

const limit = z.number().nullable().catch(null)

export const openEmailWhoami = z.object({
  type: text,
  accountId: textOrNull,
  domains: z.array(z.string()).optional().catch(undefined),
  rights: z.array(z.string()).optional().catch(undefined),
})

export const openEmailAccount = z.object({
  id: text,
  verificationToken: textOrNull,
  verifiedRecipientsOnly: flag,
  sendHold: textOrNull,
})

export const openEmailRecord = z.object({
  kind: text,
  type: text,
  name: text,
  value: text,
  priority: z.number().optional().catch(undefined),
  ok: z.boolean().optional().catch(undefined),
})

export const openEmailDomain = z.object({
  domain: text,
  sending: flag,
  sendVerified: flag,
  sendOnly: flag,
  receiveOnly: flag,
  mxHost: textOrNull,
  sendHold: textOrNull,
  records: z.array(openEmailRecord).catch([]),
})

export const openEmailDnsCheck = z.object({
  records: z.array(openEmailRecord).catch([]),
})

export const openEmailIdentity = z.object({
  id: text,
  primaryAddress: textOrNull,
  ephemeral: flag,
})

export const openEmailRoute = z.object({
  destinationType: text,
  mailboxId: textOrNull,
})

export const openEmailPatterns = z.object({
  patterns: z
    .array(
      z.object({
        id: z.number(),
        pattern: text,
        destinationType: text,
        mailboxId: textOrNull,
      }),
    )
    .catch([]),
  nextCursor: z.string().optional().catch(undefined),
})

export const openEmailSent = z.object({
  deliveryId: text,
  recipients: z
    .array(
      z.object({
        address: text,
        status: text,
        error: z.string().optional().catch(undefined),
      }),
    )
    .catch([]),
})

export const openEmailUsage = z.object({
  messages: count,
  messagesHour: count,
  recipients: count,
  recipientsHour: count,
  msgsPerDay: limit,
  msgsPerHour: limit,
  rcptsPerDay: limit,
  rcptsPerHour: limit,
})

export const openEmailAccountUsage = z.object({
  send: openEmailUsage,
})

export const openEmailSuppression = z.object({
  address: text,
  reason: text,
  detail: textOrNull,
  firstEventAt: count,
})

export const openEmailSuppressions = z.object({
  suppressions: z.array(openEmailSuppression).catch([]),
  nextCursor: z.string().optional().catch(undefined),
})

export const openEmailLists = z.object({
  lists: z
    .array(
      z.object({
        id: text,
        name: text,
        scopeKind: text,
        direction: text,
        verdict: text,
      }),
    )
    .catch([]),
  nextCursor: z.string().optional().catch(undefined),
})

export const openEmailList = z.object({
  id: text,
})

export const openEmailEntry = z.object({
  pattern: text,
  note: textOrNull,
  createdAt: count,
})

export const openEmailEntries = z.object({
  entries: z.array(openEmailEntry).catch([]),
  nextCursor: z.string().optional().catch(undefined),
})

export const openEmailBatch = z.object({
  id: z.string().min(1),
  sentAt: z.number(),
  events: z
    .array(
      z.object({
        type: text,
        ts: count,
        data: z.record(z.string(), z.unknown()).catch({}),
      }),
    )
    .catch([]),
})

export const openEmailAdded = z.object({
  added: count,
  invalid: z.array(z.string()).catch([]),
})

const person = z.object({
  email: text,
  name: textOrNull,
})

const verdict = z
  .string()
  .transform((said) => OPEN_EMAIL_VERDICT.exec(said.trim().toLowerCase())?.[0] ?? null)
  .nullable()
  .catch(null)

export const openEmailArrival = z.object({
  deliveryId: z.string().min(1),
  from: text,
  to: z.string().min(1),
  receivedAt: count,
  size: count,
  message: z.object({
    from: z.array(person).catch([]),
    subject: textOrNull,
    text: textOrNull,
    html: textOrNull,
    messageId: textOrNull,
    headers: z.record(z.string(), z.array(z.string()).catch([])).catch({}),
    textTruncated: z.boolean().optional().catch(undefined),
    htmlTruncated: z.boolean().optional().catch(undefined),
    bodiesOmitted: z.string().optional().catch(undefined),
    auth: z
      .object({
        spf: verdict,
        dkim: verdict,
        dmarc: verdict,
        arc: verdict,
        junk: z.boolean().nullable().catch(null),
      })
      .nullable()
      .catch(null),
    attachments: z
      .array(
        z.object({
          filename: text,
          contentType: text,
          size: count,
          content: textOrNull,
          contentId: textOrNull,
          inline: flag,
          url: z.string().optional().catch(undefined),
        }),
      )
      .catch([]),
  }),
})
