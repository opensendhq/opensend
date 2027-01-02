import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_BILLING_INTERVALS,
  DASHBOARD_DOMAIN_RECORD_TYPES,
  DASHBOARD_DOMAIN_STATUSES,
  DASHBOARD_KEY_ACCESS,
  DASHBOARD_MODES,
  DASHBOARD_MEMBER_ROLES,
  DASHBOARD_MEMBER_STATUSES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REGIONS,
  DASHBOARD_SERVICE_IDS,
  DASHBOARD_SERVICE_STATES,
} from '#api/constants/dashboard-sets'
import {
  DASHBOARD_ID_MAX,
  DASHBOARD_NAME_MAX,
  DASHBOARD_PAGE_SIZE,
  DASHBOARD_PAGE_SIZE_MAX,
  DASHBOARD_SEARCH_MAX,
  DASHBOARD_STORE_KINDS,
} from '#api/constants/dashboard'
import {
  DASHBOARD_BUTTON_MAX,
  DASHBOARD_HEX_COLOR,
  DASHBOARD_MESSAGE_MAX,
} from '#api/constants/dashboard-defaults'
import { DASHBOARD_SENDER_CHECKS } from '#api/constants/dashboard-inbound'
import { DASHBOARD_PAGE_TEXT } from '#api/constants/dashboard-surfaces'
import { TIME_RANGES } from '#api/constants/ranges'
import { z, type ZodTypeAny } from 'zod'

export const dashboardId = z.string().trim().min(1).max(DASHBOARD_ID_MAX)

export const dashboardName = z.string().trim().min(1).max(DASHBOARD_NAME_MAX)

export const dashboardTime = z.string()

export const byId = z.object({ id: dashboardId.describe('The id of the item.') })

export const emailThreadId = z
  .string()
  .nullable()
  .describe('The id of the thread the email is in, or `null` when no inbox has it.')

export const senderCheckField = z
  .nativeEnum({ ...DASHBOARD_SENDER_CHECKS })
  .nullable()
  .describe(
    'Whether the address in `from` really sent it: `verified` when its domain vouches for the email, `failed` when the email breaks the rules of that domain, `unknown` when the domain says neither. `null` when nobody checked, and for mail you sent.',
  )

export const pageInput = z.object({
  q: z
    .string()
    .trim()
    .max(DASHBOARD_SEARCH_MAX)
    .optional()
    .describe(DASHBOARD_PAGE_TEXT.Q),
  limit: z.coerce
    .number<number>()
    .int()
    .min(1)
    .max(DASHBOARD_PAGE_SIZE_MAX)
    .default(DASHBOARD_PAGE_SIZE)
    .describe(DASHBOARD_PAGE_TEXT.LIMIT),
  offset: z.coerce
    .number<number>()
    .int()
    .min(0)
    .default(0)
    .describe(DASHBOARD_PAGE_TEXT.OFFSET),
  after: dashboardId
    .optional()
    .describe(
      DASHBOARD_PAGE_TEXT.AFTER,
    ),
  before: dashboardId
    .optional()
    .describe(
      DASHBOARD_PAGE_TEXT.BEFORE,
    ),
})

export const windowInput = z.object({
  range: z
    .nativeEnum({ ...TIME_RANGES })
    .optional()
    .describe(
      DASHBOARD_PAGE_TEXT.RANGE,
    ),
  from: z
    .string()
    .trim()
    .optional()
    .describe(DASHBOARD_PAGE_TEXT.FROM),
  to: z
    .string()
    .trim()
    .optional()
    .describe(DASHBOARD_PAGE_TEXT.TO),
})

export const listOf = <Item extends ZodTypeAny>(item: Item) =>
  z.object({
    object: z.literal(DASHBOARD_OBJECTS.LIST),
    data: z.array(item).describe('The items on this page.'),
    total: z
      .number()
      .int()
      .nonnegative()
      .describe('How many items match in all, on every page together.'),
    hasMore: z.boolean().describe('Whether more items follow this page.'),
  })

export const removedView = z.object({
  object: z.nativeEnum({ ...DASHBOARD_OBJECTS }).describe('What kind of thing was removed.'),
  id: z.string().describe('The id of what was removed.'),
  deleted: z.literal(true).describe('Always `true`: it is gone for good.'),
})

export const domainRecordView = z.object({
  id: z.string().describe('The id of the record.'),
  type: z
    .nativeEnum({ ...DASHBOARD_DOMAIN_RECORD_TYPES })
    .describe('The type of DNS record: `MX`, `TXT` or `CNAME`.'),
  host: z.string().describe('The name to publish the record under.'),
  value: z.string().describe('What the record has to hold.'),
  priority: z
    .number()
    .int()
    .nullable()
    .describe('The priority of an `MX` record, and `null` for the other types.'),
  ttl: z
    .string()
    .describe('How long resolvers may keep the record, as your DNS provider writes it.'),
  status: z
    .nativeEnum({ ...DASHBOARD_DOMAIN_STATUSES })
    .describe('Whether the record was found: `pending`, `verified` or `failed`.'),
})

export const domainEventView = z.object({
  id: z.string().describe('The id of the event.'),
  title: z.string().describe('What happened, in a few words.'),
  at: dashboardTime.describe('When it happened.'),
  status: z
    .nativeEnum({ ...DASHBOARD_DOMAIN_STATUSES })
    .describe('Where verification stood after it.'),
  detail: z.string().describe('More about what happened.'),
})

export const domainView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.DOMAIN),
  id: z.string().describe('The id of the domain.'),
  name: z.string().describe('The domain name, such as `mail.example.com`.'),
  status: z
    .nativeEnum({ ...DASHBOARD_DOMAIN_STATUSES })
    .describe(
      'Where verification stands: `pending` until the records for sending are found, `verified` once the domain can send, `failed` when the platform refused it.',
    ),
  region: z
    .nativeEnum({ ...DASHBOARD_REGIONS })
    .describe('The region kept on the domain. It does not change how mail is sent.'),
  openTracking: z.boolean().describe('Whether opens are counted for mail from this domain.'),
  clickTracking: z.boolean().describe('Whether clicks are counted for mail from this domain.'),
  records: z
    .array(domainRecordView)
    .describe('The DNS records to publish, each with whether it was found.'),
  events: z.array(domainEventView).describe('What has happened to the domain since it was added.'),
  createdAt: dashboardTime.describe('When the domain was added.'),
})

export const apiKeyView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.API_KEY),
  id: z.string().describe('The id of the key.'),
  name: z.string().describe('The name you gave the key.'),
  access: z
    .nativeEnum({ ...DASHBOARD_KEY_ACCESS })
    .describe(
      'What the key may do: `full` for everything, `sending` for sending email and nothing else.',
    ),
  mode: z
    .nativeEnum({ ...DASHBOARD_MODES })
    .describe(
      '`live` for a key that sends real email, `test` for a key whose emails are simulated and reach nobody.',
    ),
  preview: z.string().describe('The prefix and the last four characters of the key.'),
  domainId: z
    .string()
    .nullable()
    .describe(
      'The id of the one domain a sending key may send from, or `null` when it may send from any.',
    ),
  domain: z.string().nullable().describe('The name of that domain, or `null`.'),
  lastUsedAt: dashboardTime
    .nullable()
    .describe('When the key last made a request, or `null` if it never has.'),
  createdAt: dashboardTime.describe('When the key was made.'),
})

export const apiKeyCreatedView = apiKeyView.extend({
  token: z.string().describe('The key itself. It is shown this once and cannot be read again.'),
})

export const memberView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.MEMBER),
  id: z.string().describe('The id of the member.'),
  name: z.string().describe('The name of the person.'),
  email: z.string().describe('The address of the person.'),
  role: z
    .nativeEnum({ ...DASHBOARD_MEMBER_ROLES })
    .describe('What the member may do: `owner`, `admin`, `member` or `viewer`.'),
  status: z
    .nativeEnum({ ...DASHBOARD_MEMBER_STATUSES })
    .describe('`invited` until the person signs in within 7 days of the invitation, `active` after that.'),
  invitedBy: z.string().describe('The name of who invited them.'),
  invitedAt: dashboardTime
    .nullable()
    .describe('When the invitation was sent, or `null` for the person who made the workspace.'),
  lastActiveAt: dashboardTime
    .nullable()
    .describe('When the member last used the workspace, or `null`.'),
  invitationUrl: z
    .string()
    .nullable()
    .describe(
      'A link that lets an invited person choose a password and join without an emailed code, or `null`. Only the owner of a server a team hosts itself is given it, signed in, while the invitation is waiting.',
    ),
  createdAt: dashboardTime.describe('When the member was added.'),
})

export const limitView = z.object({
  id: z.string().describe('Which limit this is, such as `domains` or `members`.'),
  used: z.number().nonnegative().describe('How much of it is used: emails and requests this month, everything else as it stands now.'),
  limit: z.number().nonnegative().describe('How much the plan allows.'),
})

export const unsubscribePageView = z.object({
  title: z
    .string()
    .trim()
    .min(1)
    .max(DASHBOARD_NAME_MAX)
    .describe('The heading of the page a reader sees once they are unsubscribed.'),
  message: z
    .string()
    .trim()
    .max(DASHBOARD_MESSAGE_MAX)
    .describe('The sentence under the heading. Empty for none.'),
  button: z
    .string()
    .trim()
    .max(DASHBOARD_BUTTON_MAX)
    .describe(
      'The words on the button that subscribes the reader again, under the heading. Empty for no button.',
    ),
  accent: z
    .string()
    .regex(DASHBOARD_HEX_COLOR)
    .describe(
      'The colour of the buttons and of the reason a reader picks, as a hex colour such as `#111111`.',
    ),
  askReason: z
    .boolean()
    .describe(
      'Whether the page asks why the reader unsubscribed. Their answer is kept on the contact as `unsubscribeReason`.',
    ),
  showLogo: z
    .boolean()
    .describe(
      'Whether every page behind the link shows the picture and the name of the workspace at the top.',
    ),
})

export const workspaceView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.WORKSPACE),
  id: z.string().describe('The id of the workspace.'),
  name: z.string().describe('The name of the workspace.'),
  slug: z.string().describe('The name in lowercase letters, digits and dashes.'),
  image: z
    .string()
    .nullable()
    .describe('The address of the picture of the workspace, or `null` when it has none.'),
  named: z
    .boolean()
    .describe(
      '`false` while the workspace still has the name it was given when its owner first signed in. The dashboard asks the owner for a name then. An update that sends a name makes it `true`.',
    ),
  plan: z
    .object({
      id: z
        .string()
        .describe(
          'The id of the plan: `free`, `starter`, `pro` or `max`, `self_hosted` on a server a team hosts itself, or `none` while a workspace that has to be paid for waits for its plan and can do nothing.',
        ),
      name: z.string().describe('The name of the plan.'),
      renewsAt: dashboardTime.describe('When the counts of the current month start again.'),
      interval: z
        .nativeEnum({ ...DASHBOARD_BILLING_INTERVALS })
        .nullable()
        .describe('How the plan is paid: by the `month` or by the `year`. `null` when nobody pays for it.'),
      paidUntil: dashboardTime.nullable().describe('Until when the plan is paid for, or `null`.'),
      endsAt: dashboardTime
        .nullable()
        .describe('When the plan ends, once it is cancelled. `null` while it renews by itself.'),
      next: z
        .object({
          id: z.string().describe('The id of the plan it moves to.'),
          name: z.string().describe('The name of that plan.'),
          interval: z
            .nativeEnum({ ...DASHBOARD_BILLING_INTERVALS })
            .describe('How that plan is paid: by the `month` or by the `year`.'),
          startsAt: dashboardTime.describe('When that plan starts.'),
        })
        .nullable()
        .describe(
          'The plan the workspace moves to when the paid period ends, after somebody chose a smaller one. `null` when no move is planned.',
        ),
      onHold: z
        .object({
          id: z.string().describe('The id of the plan on hold.'),
          name: z.string().describe('The name of that plan.'),
        })
        .nullable()
        .describe(
          'The paid plan that is on hold, because a payment did not go through or the subscription is paused. It comes back once that is settled. `null` when nothing is on hold.',
        ),
      owes: z
        .boolean()
        .describe(
          'Whether an invoice for emails past the limit is unpaid. Until it is paid, sending stops at the limit and no plan can be bought.',
        ),
      extraEmailCents: z
        .number()
        .nullable()
        .describe(
          'What every 1,000 emails past the limit cost now, in cents of a US dollar, counted email by email. `null` when sending stops at the limit and nothing is charged past it. Where a ceiling is set, `extra.limit` says how many such emails a month may have.',
        ),
      stopsAtLimit: z
        .boolean()
        .describe(
          'Whether sending stops when the emails of the month are used up. When it does not, `extraEmailCents` says what the emails past the limit cost, and sending still stops once the month has as many of them as `extra.limit` allows, where a ceiling is set.',
        ),
    })
    .describe('The plan the workspace is on.'),
  limits: z.array(limitView).describe('Every limit of the plan, with how much of it is used.'),
  usage: z
    .array(
      z.object({
        id: z.string().describe('What is counted, such as `transactional` or `contacts`.'),
        used: z.number().nonnegative().describe('How much of it is used: emails and requests this month, everything else as it stands now.'),
      }),
    )
    .describe('Everything that is counted, whether the plan limits it or not.'),
  extra: z
    .object({
      emails: z
        .number()
        .int()
        .describe('How many emails went past the limits of the plan this month.'),
      cents: z.number().int().describe('What they cost so far, in cents of a US dollar.'),
      limit: z
        .number()
        .int()
        .nullable()
        .describe(
          'The most emails past the limits of the plan that a calendar month may have, both kinds together, as a person set it under Billing in the dashboard. Sending stops there until the count starts again. `0` stops it at the limits of the plan, and `null` means that no ceiling is set. It holds while the workspace pays for a plan, and is kept when a plan ends.',
        ),
    })
    .describe('What this month has used beyond the plan. Zero on a plan that stops at its limits.'),
  viewer: z
    .object({
      name: z.string().describe('The name of the person, or of the API key.'),
      email: z.string().describe('The address of the person. Empty for an API key.'),
      image: z.string().nullable().describe('The address of their picture, or `null`.'),
      kind: z
        .nativeEnum({ ...DASHBOARD_ACTOR_KINDS })
        .describe(
          'How the request was signed: `session` for a signed-in person, `key` for an API key.',
        ),
      role: z
        .nativeEnum({ ...DASHBOARD_MEMBER_ROLES })
        .nullable()
        .describe('Their role in the workspace, or `null` for an API key.'),
    })
    .describe('Who is asking.'),
  storage: z
    .nativeEnum({ ...DASHBOARD_STORE_KINDS })
    .describe(
      'Where the data is kept: `d1` for the database, `memory` when nothing outlives a restart.',
    ),
  services: z
    .array(
      z.object({
        id: z
          .nativeEnum({ ...DASHBOARD_SERVICE_IDS })
          .describe(
            'The part: `api`, `sending`, `receiving`, `webhooks`, `payments`, `assistant` or `images`, the storage that keeps copies of your images.',
          ),
        state: z
          .nativeEnum({ ...DASHBOARD_SERVICE_STATES })
          .describe(
            '`ok` when it works, `off` when it is not connected, `degraded` or `down` when it fails.',
          ),
      }),
    )
    .describe('What the API is connected to, and whether each part works.'),
  unsubscribePage: unsubscribePageView.describe('How the unsubscribe page of the workspace looks.'),
  billingEmail: z.string().describe('Where invoices and billing notices are sent.'),
  replyTo: z
    .string()
    .describe(
      'The address replies go to when a message names none and its template has none. Empty for none.',
    ),
  hostImages: z
    .boolean()
    .describe(
      'Always `true`: a copy is kept of every image and font of your templates and broadcasts, and outgoing mail links only the copy. Copies are made while the `images` service is `ok`.',
    ),
  createdAt: dashboardTime.describe('When the workspace was made.'),
})
