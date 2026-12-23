import {
  DASHBOARD_ATTACHMENT_CONTENT_MAX,
  DASHBOARD_ATTACHMENT_NAME,
  DASHBOARD_ATTACHMENT_NAME_MAX,
  DASHBOARD_ATTACHMENT_ONE_SOURCE,
  DASHBOARD_ATTACHMENT_PATH_MAX,
  DASHBOARD_ATTACHMENT_PATH_HTTPS,
  DASHBOARD_ATTACHMENT_PATH_START,
  DASHBOARD_ATTACHMENT_TYPE_LINE,
  DASHBOARD_ATTACHMENT_TYPE_MAX,
  DASHBOARD_ATTACHMENTS_MAX,
  DASHBOARD_BASE64,
  DASHBOARD_BATCH_MAX,
  DASHBOARD_EMAIL_HEADER_NAME,
  DASHBOARD_EMAIL_HEADER_RESERVED,
  DASHBOARD_EMAIL_HEADER_VALUE,
  DASHBOARD_EMAIL_HEADERS_MANY,
  DASHBOARD_EMAIL_HEADERS_MAX,
  DASHBOARD_EMAIL_RESERVED_HEADERS,
  DASHBOARD_EMAIL_RESERVED_TAGS,
  DASHBOARD_EMAIL_TAG_PART,
  DASHBOARD_EMAIL_TAG_RESERVED,
  DASHBOARD_EMAIL_TAGS_MANY,
  DASHBOARD_EMAIL_TAGS_MAX,
  DASHBOARD_IDEMPOTENCY_KEY,
  DASHBOARD_ONE_LINE,
  DASHBOARD_VARIABLE_MAX,
} from '#api/constants/dashboard-emails'
import {
  DASHBOARD_CONTENT_ID,
  DASHBOARD_CONTENT_ID_FIELD,
  DASHBOARD_CONTENT_ID_MAX,
  DASHBOARD_CONTENT_ID_SHAPE,
  dashboardContentIdTaken,
} from '#api/constants/dashboard-content-ids'
import {
  DASHBOARD_BODY_MAX,
  DASHBOARD_RECIPIENTS_MAX,
  DASHBOARD_TEXT_MAX,
} from '#api/constants/dashboard'
import { dashboardSandboxAddress } from '#api/constants/dashboard-sandbox'
import { EMAIL_ADDRESS_LONG, EMAIL_ADDRESS_MAX } from '#api/constants/email-address'
import {
  DASHBOARD_BATCH_VALIDATIONS,
  DASHBOARD_SANDBOX_OUTCOMES,
} from '#api/constants/dashboard-sets'
import { repeatedContentIds } from '#api/lib/dashboard/content-ids'
import { byId, dashboardId } from '#api/lib/dashboard/schemas'
import { z } from 'zod'

export const emailAddress = z
  .string()
  .trim()
  .email()
  .refine((address) => address.length <= EMAIL_ADDRESS_MAX, EMAIL_ADDRESS_LONG)

export const emailAddresses = z.union([
  emailAddress,
  z.array(emailAddress).min(1).max(DASHBOARD_RECIPIENTS_MAX),
])

const address = emailAddress

const addresses = emailAddresses

const headersInput = z
  .record(
    z.string().regex(DASHBOARD_EMAIL_HEADER_NAME),
    z.string().regex(DASHBOARD_EMAIL_HEADER_VALUE),
  )
  .refine(
    (headers) => Object.keys(headers).length <= DASHBOARD_EMAIL_HEADERS_MAX,
    DASHBOARD_EMAIL_HEADERS_MANY,
  )
  .refine(
    (headers) =>
      Object.keys(headers).every(
        (name) => !DASHBOARD_EMAIL_RESERVED_HEADERS.includes(name.toLowerCase()),
      ),
    DASHBOARD_EMAIL_HEADER_RESERVED,
  )

const tagsInput = z
  .record(z.string().regex(DASHBOARD_EMAIL_TAG_PART), z.string().regex(DASHBOARD_EMAIL_TAG_PART))
  .refine((tags) => Object.keys(tags).length <= DASHBOARD_EMAIL_TAGS_MAX, DASHBOARD_EMAIL_TAGS_MANY)
  .refine(
    (tags) => Object.keys(tags).every((name) => !DASHBOARD_EMAIL_RESERVED_TAGS.includes(name)),
    DASHBOARD_EMAIL_TAG_RESERVED,
  )

const attachmentInput = z
  .object({
    filename: z
      .string()
      .trim()
      .min(1)
      .max(DASHBOARD_ATTACHMENT_NAME_MAX)
      .regex(DASHBOARD_ATTACHMENT_NAME)
      .describe('The name of the file as the recipient sees it.'),
    content: z
      .string()
      .max(DASHBOARD_ATTACHMENT_CONTENT_MAX)
      .regex(DASHBOARD_BASE64)
      .optional()
      .describe('The file, encoded as Base64. Give this or `path`, not both.'),
    path: z
      .string()
      .trim()
      .url()
      .max(DASHBOARD_ATTACHMENT_PATH_MAX)
      .regex(DASHBOARD_ATTACHMENT_PATH_START, DASHBOARD_ATTACHMENT_PATH_HTTPS)
      .optional()
      .describe('An `https://` address to fetch the file from. Give this or `content`, not both.'),
    contentType: z
      .string()
      .trim()
      .min(1)
      .max(DASHBOARD_ATTACHMENT_TYPE_MAX)
      .refine((type) => DASHBOARD_ONE_LINE.test(type), DASHBOARD_ATTACHMENT_TYPE_LINE)
      .optional()
      .describe(
        'The media type of the file, such as `application/pdf`. Without it the type is taken from the name.',
      ),
    contentId: z
      .string()
      .trim()
      .min(1)
      .max(DASHBOARD_CONTENT_ID_MAX)
      .regex(DASHBOARD_CONTENT_ID, DASHBOARD_CONTENT_ID_SHAPE)
      .optional()
      .describe(
        'Shows the file in place inside the HTML, which names it as `cid:` and this id, as `<img src="cid:logo">` does for `logo`. Letters, digits and `. _ - + = $ @`, 128 at most, and one of its own for each file of the email.',
      ),
  })
  .refine((file) => Boolean(file.content) !== Boolean(file.path), DASHBOARD_ATTACHMENT_ONE_SOURCE)

const templateInput = z.object({
  id: z
    .string()
    .trim()
    .min(1)
    .max(DASHBOARD_TEXT_MAX)
    .describe('The id or the alias of a published template.'),
  variables: z
    .record(z.string(), z.union([z.string().max(DASHBOARD_VARIABLE_MAX), z.number()]))
    .optional()
    .describe(
      'A value for each `{{NAME}}` in the template, by name. A variable with a default in the template can be left out.',
    ),
})

const idempotencyKey = z.string().regex(DASHBOARD_IDEMPOTENCY_KEY).optional()

const sendAt = z.string().datetime({ offset: true })

export const emailSender = z
  .string()
  .trim()
  .min(1)
  .max(DASHBOARD_TEXT_MAX)
  .regex(DASHBOARD_ONE_LINE)

export const emailLetterInput = z.object({
  from: emailSender
    .optional()
    .describe(
      'The sender, on a verified domain. An address, or a name and an address as `Acme <hello@mail.example.com>`. Needed unless a template gives one.',
    ),
  to: addresses.describe(
    `Who the email is for: one address, or a list. \`to\`, \`cc\` and \`bcc\` take 50 addresses at most together. A test address, such as \`${dashboardSandboxAddress(DASHBOARD_SANDBOX_OUTCOMES.DELIVERED)}\` or \`${dashboardSandboxAddress(DASHBOARD_SANDBOX_OUTCOMES.BOUNCED)}\`, reaches nobody and ends the way its name says.`,
  ),
  cc: addresses.optional().describe('Who gets a copy: one address, or a list, within the 50 addresses of `to`, `cc` and `bcc` together.'),
  bcc: addresses
    .optional()
    .describe('Who gets a copy without the others seeing: one address, or a list, within the 50 addresses of `to`, `cc` and `bcc` together.'),
  replyTo: address
    .optional()
    .describe(
      'The address replies go to, when it is not the sender. Without it, the one of the template when it has one, then the default of the workspace.',
    ),
  subject: z
    .string()
    .trim()
    .min(1)
    .max(DASHBOARD_TEXT_MAX)
    .regex(DASHBOARD_ONE_LINE)
    .optional()
    .describe('The subject line. Needed unless a template gives one.'),
  html: z.string().max(DASHBOARD_BODY_MAX).optional().describe('The message as HTML. It is ignored with a template, whose HTML is sent in its place.'),
  text: z
    .string()
    .max(DASHBOARD_BODY_MAX)
    .optional()
    .describe(
      'The message as plain text. Send it with `html`, or alone. With a template it replaces the plain text of the template.',
    ),
  headers: headersInput
    .optional()
    .describe(
      'Extra headers for the message, by name. Up to 20, and not the ones the platform writes itself. `In-Reply-To` and `References` join the email to the one it answers. The platform our cloud sends through does not take those two yet, so there the email goes out without them.',
    ),
  tags: tagsInput
    .optional()
    .describe(
      'Labels of your own for the email, by name, such as `{ "campaign": "welcome" }`. Up to 10, and each name and value is 1 to 256 letters, digits, `_` or `-`. They come back on the email and in webhooks.',
    ),
  template: templateInput
    .optional()
    .describe(
      'A published template to build the email from. Its HTML takes the place of `html`, and its subject, plain text, sender and reply address are used when you give none.',
    ),
  topicId: dashboardId
    .optional()
    .describe(
      'The id of a topic to send the email on. Each address in `to`, `cc` and `bcc` is then checked by itself: a contact who is unsubscribed or does not get the topic is left out, and an address that is no contact follows the default of the topic. When nobody in `to` is left, the email is not sent and is kept as `failed`. With `scheduledAt` the check is made again when that time comes.',
    ),
})

const contentIdsOwn = (
  files: z.output<typeof attachmentInput>[],
  context: z.RefinementCtx,
): void => {
  for (const [index, first] of repeatedContentIds(files.map((file) => file.contentId))) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: [index, DASHBOARD_CONTENT_ID_FIELD],
      message: dashboardContentIdTaken(first),
    })
  }
}

export const emailSendInput = emailLetterInput.extend({
  attachments: z
    .array(attachmentInput)
    .max(DASHBOARD_ATTACHMENTS_MAX)
    .superRefine(contentIdsOwn)
    .optional()
    .describe(
      'Files to attach. Up to 10, and 10 MB together. A file with a `contentId` is shown in place where the HTML names it.',
    ),
  scheduledAt: sendAt
    .optional()
    .describe(
      'When to send it, as an ISO 8601 time with an offset, such as `2026-12-01T09:00:00Z`. Up to 30 days ahead. Without it the email is sent now. With `topicId` it goes out up to a minute after that time, to the addresses that still get the topic then.',
    ),
  idempotencyKey: idempotencyKey.describe(
    'A key of your own, 1 to 256 letters, digits, `_`, `.`, `:` or `-`. A repeat of this request with the same key within a day answers with the first result and sends nothing, and the same key with other fields is refused with `idempotency_mismatch`. The `Idempotency-Key` header does the same.',
  ),
})

export const emailBatchInput = z.object({
  emails: z
    .array(emailLetterInput)
    .min(1)
    .max(DASHBOARD_BATCH_MAX)
    .describe(
      'The emails to send, up to 100. Each takes the same fields as one email, without attachments or a schedule.',
    ),
  validation: z
    .nativeEnum({ ...DASHBOARD_BATCH_VALIDATIONS })
    .default(DASHBOARD_BATCH_VALIDATIONS.STRICT)
    .describe(
      'What an email refused while the batch is checked does to the others: `strict` refuses the whole batch and sends nothing, `permissive` sends the rest and lists the refused one with its reason. Without it you get `strict`. A malformed field in any email refuses the whole batch either way.',
    ),
  idempotencyKey: idempotencyKey.describe(
    'A key of your own, 1 to 256 letters, digits, `_`, `.`, `:` or `-`. A repeat of this request with the same key within a day answers with the first result and sends nothing, and the same key with other fields is refused with `idempotency_mismatch`. The `Idempotency-Key` header does the same.',
  ),
})

export const emailUpdateInput = byId.extend({
  scheduledAt: sendAt.describe(
    'The new time to send it, as an ISO 8601 time with an offset. Up to 30 days ahead.',
  ),
})
