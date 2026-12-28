import {
  DASHBOARD_BLOCKED_DOMAIN,
  DASHBOARD_BLOCKED_MAX,
  DASHBOARD_BLOCKED_SHAPE,
  DASHBOARD_INBOX_ACTIONS,
  DASHBOARD_INBOX_FROM_NAME,
  DASHBOARD_INBOX_FROM_NAME_MAX,
  DASHBOARD_INBOX_FROM_NAME_SHAPE,
  DASHBOARD_INBOX_INSTRUCTIONS_MAX,
  DASHBOARD_INBOX_LOCAL,
  DASHBOARD_INBOX_LOCAL_MAX,
  DASHBOARD_INBOX_LOCAL_SHAPE,
  DASHBOARD_INBOX_NAME_MAX,
  DASHBOARD_INBOX_TONES,
  DASHBOARD_LABEL_COLOR,
  DASHBOARD_LABEL_COLOR_MESSAGE,
  DASHBOARD_LABEL_NAME_MAX,
} from '#api/constants/dashboard-inboxes'
import { EMAIL_ADDRESS_MAX } from '#api/constants/email-address'
import { valuesOf } from '#api/constants/sets'
import { emailAddress } from '#api/lib/dashboard/email-input'
import { dashboardId } from '#api/lib/dashboard/schemas'
import { z } from 'zod'

const localFits = (address: string): boolean => {
  const local = address.slice(0, address.lastIndexOf('@'))
  return local.length <= DASHBOARD_INBOX_LOCAL_MAX && DASHBOARD_INBOX_LOCAL.test(local)
}

export const inboxKey = z.string().trim().min(1).max(EMAIL_ADDRESS_MAX)

export const byInbox = z.object({ id: inboxKey.describe('The id of the inbox, or its address.') })

export const inboxAddress = emailAddress
  .transform((address) => address.toLowerCase())
  .refine(localFits, DASHBOARD_INBOX_LOCAL_SHAPE)

export const inboxName = z.string().trim().min(1).max(DASHBOARD_INBOX_NAME_MAX)

export const inboxFromName = z
  .string()
  .trim()
  .max(DASHBOARD_INBOX_FROM_NAME_MAX)
  .regex(DASHBOARD_INBOX_FROM_NAME, DASHBOARD_INBOX_FROM_NAME_SHAPE)

export const inboxAgentInput = z.object({
  instructions: z
    .string()
    .trim()
    .min(1)
    .max(DASHBOARD_INBOX_INSTRUCTIONS_MAX)
    .nullable()
    .optional()
    .describe(
      'What to do with new mail, in your own words, 4,000 characters at most. `null` turns the agent off.',
    ),
  tone: z
    .nativeEnum({ ...DASHBOARD_INBOX_TONES })
    .nullable()
    .optional()
    .describe('How its drafts sound. `null` leaves that to it.'),
  actions: z
    .array(z.nativeEnum({ ...DASHBOARD_INBOX_ACTIONS }))
    .transform((given) => valuesOf(DASHBOARD_INBOX_ACTIONS).filter((action) => given.includes(action)))
    .optional()
    .describe(
      'Everything it may do. It never sends: an answer or a forward waits as a draft. An empty list turns it off.',
    ),
})

export const blockedSenders = z
  .array(
    z
      .string()
      .trim()
      .toLowerCase()
      .max(EMAIL_ADDRESS_MAX)
      .refine(
        (entry) =>
          DASHBOARD_BLOCKED_DOMAIN.test(entry) || emailAddress.safeParse(entry).success,
        DASHBOARD_BLOCKED_SHAPE,
      ),
  )
  .max(DASHBOARD_BLOCKED_MAX)

export const labelName = z.string().trim().min(1).max(DASHBOARD_LABEL_NAME_MAX)

export const labelColor = z
  .string()
  .trim()
  .regex(DASHBOARD_LABEL_COLOR, DASHBOARD_LABEL_COLOR_MESSAGE)
  .transform((color) => color.toUpperCase())

export const byLabel = byInbox.extend({ label: dashboardId.describe('The id of the label.') })
