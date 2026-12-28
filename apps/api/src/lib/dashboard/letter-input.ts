import {
  DASHBOARD_BODY_MAX,
  DASHBOARD_RECIPIENTS_MAX,
  DASHBOARD_TEXT_MAX,
} from '#api/constants/dashboard'
import {
  DASHBOARD_EMAIL_THREAD_HEADERS,
  DASHBOARD_ONE_LINE,
} from '#api/constants/dashboard-emails'
import { DASHBOARD_THREAD_OWN_HEADERS } from '#api/constants/dashboard-inboxes'
import { emailAddress, emailAddresses, headersInput } from '#api/lib/dashboard/email-input'
import { z } from 'zod'

export const letterPeople = emailAddresses

export const draftPeople = z.union([
  emailAddress,
  z.array(emailAddress).max(DASHBOARD_RECIPIENTS_MAX),
])

export const draftSubject = z.string().trim().max(DASHBOARD_TEXT_MAX).regex(DASHBOARD_ONE_LINE)

export const letterSubject = draftSubject.min(1)

export const letterBody = z.string().max(DASHBOARD_BODY_MAX)

export const letterHeaders = headersInput.refine(
  (headers) =>
    Object.keys(headers).every(
      (name) => !DASHBOARD_EMAIL_THREAD_HEADERS.includes(name.toLowerCase()),
    ),
  DASHBOARD_THREAD_OWN_HEADERS,
)

export const letterFields = {
  cc: letterPeople.optional().describe('Who gets a copy: one address, or a list.'),
  bcc: letterPeople
    .optional()
    .describe('Who gets a copy without the others seeing: one address, or a list.'),
  html: letterBody.optional().describe('What you write, as HTML.'),
  text: letterBody.optional().describe('What you write, as plain text. With `html`, or alone.'),
  headers: letterHeaders
    .optional()
    .describe(
      'Extra headers for the message, by name. Up to 20, and not the ones that keep it in its thread.',
    ),
}
