import {
  docsList,
  docsNumber,
  docsTable,
  docsText,
  docsView,
  docsWalkthrough,
} from '@/constants/docs'
import { DOCS_VIEWS } from '@/constants/docs-views'
import { docsExample } from '@/constants/docs-examples'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import { docsServerNext } from '@/constants/docs-server-release'
import { SITE_SERVER_AMAZON_SES_VERSION } from '@/constants/site-server-versions'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import {
  DASHBOARD_BODY_MAX,
  DASHBOARD_FILLED_MAX,
  DASHBOARD_NAME_MAX,
  DASHBOARD_PAGE_SIZE_MAX,
  DASHBOARD_RANGE_DAYS_MAX,
  DASHBOARD_RECIPIENTS_MAX,
  DASHBOARD_TEMPLATE_VERSIONS_MAX,
  DASHBOARD_TEXT_MAX,
} from '@repo/api/constants/dashboard'
import { DASHBOARD_TEXT_MEGABYTES } from '@repo/api/constants/dashboard-text'
import { DASHBOARD_CHATS_KEPT } from '@repo/api/constants/dashboard-ask'
import { DASHBOARD_REQUEST_MAX_MEGABYTES } from '@repo/api/constants/dashboard-requests'
import {
  DASHBOARD_ATTACHMENTS_MAX,
  DASHBOARD_BATCH_CHARS_MAX,
  DASHBOARD_BATCH_MAX,
  DASHBOARD_EMAIL_HEADERS_MAX,
  DASHBOARD_EMAIL_TAGS_MAX,
} from '@repo/api/constants/dashboard-emails'
import { DOCS_HOOK_TIMEOUT_SECONDS, DOCS_RETRY_TRIES } from '@/constants/docs-deliveries'
import {
  DASHBOARD_INBOUND_DOWNLOAD_MINUTES,
  DASHBOARD_INBOUND_FILE_MAX_MEGABYTES,
} from '@repo/api/constants/dashboard-inbound'
import { DASHBOARD_IMAGE_MAX_MEGABYTES } from '@repo/api/constants/dashboard-images'
import {
  DASHBOARD_INBOXES_MAX,
  DASHBOARD_LABELS_MAX,
  DASHBOARD_TRASH_DAYS,
} from '@repo/api/constants/dashboard-inboxes'
import {
  DASHBOARD_PROPERTIES_MAX,
  DASHBOARD_TOPICS_MAX,
} from '@repo/api/constants/dashboard-people'
import {
  DASHBOARD_FREE_AI_PER_DAY,
  DASHBOARD_FREE_AI_STEPS_PER_DAY,
  DASHBOARD_MOST_AI_PER_DAY,
  DASHBOARD_MOST_AI_STEPS_PER_DAY,
} from '@repo/api/constants/dashboard-plans'
import {
  DASHBOARD_KEY_REQUESTS_LIMIT,
  DASHBOARD_KEY_REQUESTS_PERIOD_SECONDS,
  DASHBOARD_RETRY_AFTER_HEADER,
} from '@repo/api/constants/dashboard-key-requests'
import { AMAZON_SES_HEADERS_MAX, AMAZON_SES_NAME } from '@repo/api/constants/amazon-ses-names'
import type { DocsPage } from '@/types/interfaces/docs'
import { DOCS_SAMPLE_BILLING_PLANS } from '@/constants/docs-samples/billing.generated'
import { DOCS_SAMPLE_WORKSPACE_GET } from '@/constants/docs-samples/workspace.generated'

export const DOCS_PAGE_LIMITS: DocsPage = {
  ...DOCS_HEADS.LIMITS,
  sections: [
    {
      id: 'sizes',
      title: 'Sizes',
      blocks: [
        docsTable(
          'The largest a request can be',
          ['What', 'Limit'],
          [
            [
              'Recipients of one email',
              `${DASHBOARD_RECIPIENTS_MAX}, counting \`to\`, \`cc\` and \`bcc\``,
            ],
            ['Subject', `${docsNumber(DASHBOARD_TEXT_MAX)} characters`],
            [
              'HTML body, and text body',
              `${docsNumber(DASHBOARD_BODY_MAX)} characters each, and ${docsNumber(DASHBOARD_FILLED_MAX)} once the variables are filled in`,
            ],
            [
              'Headers of your own',
              `${DASHBOARD_EMAIL_HEADERS_MAX}, or ${AMAZON_SES_HEADERS_MAX} on a server of your own that sends through ${AMAZON_SES_NAME}`,
            ],
            ['Tags', `${DASHBOARD_EMAIL_TAGS_MAX}`],
            ['Attachments', `${DASHBOARD_ATTACHMENTS_MAX} files, 10 MB together`],
            [
              'Emails in one batch',
              `${DASHBOARD_BATCH_MAX}, with ${docsNumber(DASHBOARD_BATCH_CHARS_MAX)} characters of HTML and text together once the variables are filled in`,
            ],
            ['A whole request', `${DASHBOARD_REQUEST_MAX_MEGABYTES} MB`],
            ['Scheduling ahead', '30 days'],
            ['Names', `${DASHBOARD_NAME_MAX} characters`],
            ['Items on one page of a list', `${DASHBOARD_PAGE_SIZE_MAX}`],
            ['A custom period', `${docsNumber(DASHBOARD_RANGE_DAYS_MAX)} days`],
            ['Idempotency key', '256 characters, kept for 24 hours'],
            ['An image or a font', `${DASHBOARD_IMAGE_MAX_MEGABYTES} MB`],
            ['Files of one received email', `${DASHBOARD_INBOUND_FILE_MAX_MEGABYTES} MB together`],
            ['Topics of a workspace', `${DASHBOARD_TOPICS_MAX}`],
            ['Contact properties of a workspace', `${DASHBOARD_PROPERTIES_MAX}`],
            ['Inboxes of a workspace', docsNumber(DASHBOARD_INBOXES_MAX)],
            ['Labels of an inbox', `${DASHBOARD_LABELS_MAX}`],
          ],
        ),
        docsText(
          'A request past one of these is refused with `422`, and the message names the field. Past the topics, the contact properties or the inboxes of a workspace, or the labels of an inbox, it is refused with `403` and `topic_limit`, `property_limit`, `inbox_limit` or `label_limit`. <inboxes>Inboxes</inboxes> has the smaller limits of an inbox. A received email is kept whatever its files weigh, and a file past the limit is listed as `too_large` and not stored.',
        ),
      ],
    },
    {
      id: 'plans',
      title: 'What a plan allows',
      blocks: [
        docsView(DOCS_VIEWS.PLANS),
        docsText(
          'A new domain, member or contact past the number of the plan is refused, with `domain_limit`, `member_limit` or `contact_limit`. The free plan has one seat, yours, so teammates come with a paid plan.',
        ),
        docsText(
          'One person has one free workspace, and closing it to start again does not start a new month. Another one is paid for before it exists: `workspace.create` takes the plan to buy and answers with the address of a checkout page, and the workspace is made when the payment arrives. Asking for another workspace without a plan answers `workspace_limit`. When a paid plan is over for good, cancelled or left unpaid, the teammates of the workspace and its open invitations are removed. A renewal that failed and is still being retried removes nobody. Without its plan the workspace goes back to the free plan when its owner has no other free workspace, and otherwise it is locked until its owner chooses a plan or closes it: nothing is sent or added, and a person who opens it gets `403` with the code `limit_reached` for anything but its settings and billing. A server of your own sells no plans, so every workspace made on it works at once, on the `self_hosted` plan with the limits its owner sets under Settings, Server.',
        ),
        docsList(
          'Emails and API requests are counted by calendar month, in UTC, and the counts start again on the first.',
          'On a paid plan sending goes on past the limit. Each email past the number of the month is an extra one, counted email by email at the price the table names, for what your app sends and for marketing apart. `billing.plans` has that price in `extraEmailCents`, and `extra` in `workspace.get` says how many there were this month and what they cost so far.',
          'A workspace can set a ceiling for its extra emails, under Billing in the dashboard: how many emails past the plan a calendar month may have, both kinds together, or zero for none. Once a month has that many, an email the plan does not include is refused with `email_limit` until the count starts again or the ceiling is raised, and the owner and the admins get an email. An email the plan includes is never refused by it. Single emails that were scheduled while there was no ceiling still go out and are charged, also past it, and the same people are told when that happens. They are told as well when a ceiling is set at or below what the month already has. A broadcast scheduled for later takes its emails when it goes out, so it stops at the ceiling and waits. `workspace.get` has the ceiling as `extra.limit`, which is `null` while there is none. It holds while the workspace pays for a plan, and it is kept when a plan ends, so it holds again with the next one. `billing.update` sets it, for a person signed in as the owner or an admin and for no key, so that a key that leaks cannot take it away.',
          'Extra emails are billed after each month of the plan, also when it is paid by the year. They are counted by calendar month and billed by the month of the plan, so one invoice can hold the extra emails of two calendar months, each within its ceiling where there is one. On a plan paid by the month they are on the invoice that renews it, and while that one is not paid the whole plan is on hold. On a plan paid by the year they have an invoice of their own. While that one is not paid the plan goes on, `plan.owes` is true and sending stops at the limit.',
          'An invoice for extra emails stays due after the plan is over, and `plan.owes` is true then too. Until it is paid, `billing.checkout` answers `plan_overdue`.',
          'An email scheduled for later counts on a paid plan when it goes out, so one you cancel costs nothing. One set for after the time the plan is paid until, or for the last day before it, counts when it is accepted, as every scheduled email on the free plan does, and as every one does while the workspace has a ceiling for extra emails, so that it holds its place under it. It then counts in the month in which it is accepted, also when it goes out in a later one. Cancelling it gives the count back, in a later month too. When that month then has fewer extra emails, they come off your next invoice, and an invoice you have paid stays as it is.',
          `An email whose every address is on the suppression list reaches nobody and is not counted. It is kept with the status \`failed\`. On a server of your own that sends through <amazonSes>Amazon SES</amazonSes> it does count, because Amazon takes the email first and says so a moment later.${docsServerNext(SITE_SERVER_AMAZON_SES_VERSION)}`,
          'On the free plan sending stops at the limit. An email, a batch or a broadcast that would pass the number of the month is refused with `email_limit`, until the count starts again or the workspace moves to a paid plan. A broadcast that is going out waits, and an automation that would send pauses itself. Both say so with `limit` in `pausedReason`, and both go on by themselves when there is room again. No plan has a daily sending limit.',
          'No plan changes by itself. A larger plan starts as soon as it is paid, and what is left of the period you paid for counts toward its price. A smaller plan starts when that period ends, and until then `workspace.get` names it as `next`. A cancelled plan runs to the end of the period, which is its `endsAt`. While a payment that failed is tried again, the paid plan waits in `onHold`. Until it is paid, the workspace has the limits of the free plan, or is locked when its owner has another free workspace. A plan that is not paid within a week of its invoice can end any day after that.',
          'While an invoice is open the plan can only be cancelled. While a payment is still on its way no larger one starts, and a plan on hold is not cancelled before that payment arrives or fails. `billing.edit` answers `plan_overdue` then, and the message says which of the two it is. A new card on the billing page is charged for the open invoice at once. Two people cannot change the plan in the same moment: the second one gets `amount_changed`, and nothing is charged for it.',
          'Mail that arrives is never turned away. Past the number of the plan it is still stored, and nothing is charged for it.',
          `A workspace on the free plan may write ${DASHBOARD_TEXT_MEGABYTES} MB a month: its emails, drafts, notes, templates, contacts, events and logs, and what those start. Past that a request that writes is refused with \`403\` and \`limit_reached\`, automations wait and webhooks are not posted, until the first of the month or a paid plan. Reading, deleting and changing a contact go on. A paid plan has no such limit, and a server of your own has none.`,
          'The images you upload and the copies of images, the picture of the workspace, the text, the HTML and the files of received mail, and the files of drafts and of emails written in an <inboxes>inbox</inboxes>, count toward the storage of the plan. Once it is full no new copy is made: an image is left out of the email until there is room, a received file is listed as not kept, a received email is kept without its text and HTML and says why in `bodyReason`, a reply goes out and its thread only names the files, and an upload or a draft with a file is refused with `storage_full`. Nothing already stored is deleted, and deleting an image, a received file, a received email, a draft or a thread frees its room.',
          'The owner and the admins of a workspace get an email when four fifths of the emails of a month are used, and again at the limit, for what programs send and for marketing apart, and when the ceiling for extra emails is reached. They hear about contacts the same way, and about the last domain or seat when it is taken, on a plan that includes more than one.',
          'The owner and the billing email address get an email when the plan starts, changes, renews or ends, and when a cancellation or a move to a smaller plan is set or undone. Each payment has one as well, with the invoice and what it came to: when it arrives, when it is refused or your bank wants you to approve it, while it is still open, and when money is paid back. The one about a refused payment names the day until which the plan is kept. An open payment is brought up again after three and six days, and for the plan itself after 13, 20 and 27 days too. `workspace.update` sets the address as `billingEmail`.',
          'Four of these emails come ahead of time: seven days before a plan paid by the year renews, with what a year costs, seven days before a cancelled plan ends, unless it was cancelled in its last ten days, three days before an invoice with extra emails on it, and thirty days before the card expires.',
          'Plans are sold through Link, a service of Stripe, so a receipt with its invoice as a PDF comes from Link as well, to the same address. On the statement of your card the payment starts with `LINK.COM*`.',
          'Each person can turn off, for each workspace, the emails that ask nothing of them: about a limit that is close, and the updates about the plan. The switches are on the profile page, under Letters, and `members.inspect` and `members.edit` read and change them for the person signed in. The emails that need someone, such as a payment that failed or a limit that was reached, always come.',
        ),
        docsExample(DOCS_SAMPLE_WORKSPACE_GET),
        docsWalkthrough(
          'See what the workspace used in the dashboard',
          FEATURE_TONES.NEUTRAL,
          {
            id: 'usage',
            title: 'Open the usage',
            text: 'Open Settings, then Usage. Each line shows what the workspace used this period against what its plan allows, and says so when a limit is near.',
            scene: DOCS_SCENES.USAGE,
            mark: DOCS_SCENE_MARKS.USAGE_METERS,
          },
        ),
        docsText(
          'The plans are data too. `billing.plans` lists them with their prices and marks the one the workspace is on, `billing.checkout` answers with the address of a checkout page for a plan, or, for a workspace that pays already, of its own Billing page, where the plan is changed (the plan it has already answers `plan_current`), `billing.portal` with the page where the card is kept and the name, the address and the tax ID on the invoices, and `billing.invoices` with what the workspace was charged. A change of plan charges the card on file, so it is made by the owner or an admin who is signed in, and not by an admin whose role came from an API key, until a person has set that role again: `billing.inspect` says what it costs and when it starts, and `billing.edit` makes it.',
        ),
        docsExample(DOCS_SAMPLE_BILLING_PLANS),
      ],
    },
    {
      id: 'rate',
      title: 'Requests',
      blocks: [
        docsText(
          `The API keys of one workspace may make ${DASHBOARD_KEY_REQUESTS_LIMIT} requests in any ${DASHBOARD_KEY_REQUESTS_PERIOD_SECONDS} seconds between them, whichever key sends them. Past that a request gets \`429\` with the code \`rate_limited\` and a \`${DASHBOARD_RETRY_AFTER_HEADER}\` header that says how many seconds to wait, and nothing is done, so it is safe to send it again after the wait. What the dashboard asks for a signed-in person is not counted, and a server of your own sets no such limit. Three things have a limit of their own. A workspace that asks the assistant a lot within an hour gets \`429\` with the code \`ask_busy\`, too many invitation emails in a day, from one workspace or to one address, get \`429\` with the code \`rate_limited\`, and more texts in one day than the plan has for \`drafts.write\` get \`429\` with the code \`writing_limit\`: ${DASHBOARD_MOST_AI_PER_DAY} on a paid plan and ${DASHBOARD_FREE_AI_PER_DAY} on the free one. The agents of its inboxes look at as many emails a day, counted apart, and leave the rest to a person. The AI steps of its automations are counted apart too, ${DASHBOARD_MOST_AI_STEPS_PER_DAY} a day on a paid plan and ${DASHBOARD_FREE_AI_STEPS_PER_DAY} on the free one, and a run over that waits for the next day.`,
        ),
      ],
    },
    {
      id: 'webhooks',
      title: 'Webhooks',
      blocks: [
        docsList(
          `Your endpoint has ${DOCS_HOOK_TIMEOUT_SECONDS} seconds to answer.`,
          `A delivery is tried up to ${DOCS_RETRY_TRIES} times.`,
          'A delivery is kept forever.',
        ),
      ],
    },
    {
      id: 'kept',
      title: 'How long things are kept',
      blocks: [
        docsText(
          'Nothing in this list is deleted by itself, however old it is: it stays until the workspace is closed, or until you delete it where the list says so.',
        ),
        docsList(
          'Every email you sent or received, with each event that happened to it. A received email can be deleted. One that arrived while the storage of the plan was full is kept without its text and HTML.',
          'Every file of a received email that was stored, until you delete it or its email.',
          'Every thread of an inbox with its notes, its drafts and the files that were sent from it, until you delete it or the inbox. Its emails are kept apart from it, under Emails.',
          'Every request a key made, in the <refLogs>logs</refLogs>.',
          'Every delivery to a webhook, with what your endpoint answered.',
          'Every event your app sent, and every run of an automation with what each step did.',
        ),
        docsText('A few things are short-lived on purpose.'),
        docsList(
          'An idempotency key is kept for 24 hours.',
          'The content of an attachment you send is not kept once the email is sent. A file of an email written in an inbox is, until you delete its thread or the inbox.',
          `A link to download a file of a received email, a thread or a draft, or to show its picture in place, works for at least ${DASHBOARD_INBOUND_DOWNLOAD_MINUTES} minutes and then ends.`,
          `A thread in the trash of an inbox is deleted after ${DASHBOARD_TRASH_DAYS} days. Its emails are not.`,
          `A template keeps its last ${DASHBOARD_TEMPLATE_VERSIONS_MAX} versions, and the assistant keeps the ${DASHBOARD_CHATS_KEPT} latest chats of each person.`,
          'The key of a program that signed in with your two-factor code ends after one hour.',
        ),
      ],
    },
  ],
}
