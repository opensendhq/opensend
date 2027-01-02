import {
  DOCS_JSON,
  DOCS_TS,
  docsCode,
  docsList,
  docsTable,
  docsText,
  docsWalkthrough,
} from '@/constants/docs'
import { docsAnswer, docsExample } from '@/constants/docs-examples'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import { docsServerFrom } from '@/constants/docs-server-release'
import {
  SITE_SERVER_CLOUDFLARE_VERSION,
  SITE_SERVER_EVEN_WAYS_VERSION,
} from '@/constants/site-server-versions'
import type { DocsPage } from '@/types/interfaces/docs'
import { AMAZON_SES_HEADERS_MAX, AMAZON_SES_NAME } from '@repo/api/constants/amazon-ses-names'
import { PaperPlaneTilt } from '@phosphor-icons/react'
import { DASHBOARD_RECIPIENTS_MAX } from '@repo/api/constants/dashboard'
import {
  DASHBOARD_SMTP_IDEMPOTENCY_HEADER,
  DASHBOARD_SMTP_TOPIC_HEADER,
} from '@repo/api/constants/dashboard-smtp'
import {
  DASHBOARD_ATTACHMENTS_MAX,
  DASHBOARD_BATCH_MAX,
  DASHBOARD_EMAIL_HEADERS_MAX,
  DASHBOARD_EMAIL_TAGS_MAX,
  DASHBOARD_IDEMPOTENCY_HEADER,
} from '@repo/api/constants/dashboard-emails'
import {
  DASHBOARD_STATISTICS_DAYS_MAX,
  DASHBOARD_STATISTICS_HOUR_DAYS_MAX,
  DASHBOARD_STATISTICS_POINTS_MAX,
} from '@repo/api/constants/dashboard-statistics'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import {
  DOCS_SAMPLE_EMAILS_BATCH,
  DOCS_SAMPLE_EMAILS_CANCEL,
  DOCS_SAMPLE_EMAILS_GET,
  DOCS_SAMPLE_EMAILS_SEND,
  DOCS_SAMPLE_EMAILS_UPDATE,
} from '@/constants/docs-samples/emails.generated'
import {
  DOCS_SAMPLE_METRICS_GET,
  DOCS_SAMPLE_METRICS_INSPECT,
} from '@/constants/docs-samples/metrics.generated'

export const DOCS_PAGE_SENDING: DocsPage = {
  ...DOCS_HEADS.SENDING,
  sections: [
    {
      id: 'dashboard',
      title: 'In the dashboard',
      blocks: [
        docsText('Four steps send an email without code. Choose a step to see its screen.'),
        docsWalkthrough(
          'Send an email in the dashboard',
          FEATURE_TONES.BLUE,
          {
            id: 'open',
            title: 'Open Emails',
            text: 'Open Emails in the sidebar, then press Send email or `N`.',
            scene: DOCS_SCENES.EMAILS,
            mark: DOCS_SCENE_MARKS.SEND_EMAIL,
          },
          {
            id: 'write',
            title: 'Write the email',
            text: 'Give the sender, the recipient, a subject and a message. The sender is an address on a domain you have verified. More options holds Cc, Bcc, a reply address, a template with its variables, tags, attachments and a time to send at, and a topic once the workspace has one.',
            scene: DOCS_SCENES.EMAIL_SEND,
            mark: DOCS_SCENE_MARKS.CREATE_FIELDS,
          },
          {
            id: 'send',
            title: 'Send it',
            text: 'Press Send email or Enter. The email is queued and joins the list.',
            scene: DOCS_SCENES.EMAIL_SEND,
            mark: DOCS_SCENE_MARKS.CREATE_SUBMIT,
            icon: PaperPlaneTilt,
          },
          {
            id: 'follow',
            title: 'See what happened',
            text: 'Open the email in the list. Its page shows where it stands and every event with its time, newest first.',
            scene: DOCS_SCENES.EMAIL_SENT,
            mark: DOCS_SCENE_MARKS.EMAIL_EVENTS,
          },
        ),
      ],
    },
    {
      id: 'one',
      title: 'Send one email',
      blocks: [
        docsText(
          'An email needs a sender, at least one recipient, a subject and a body. The sender is an address on a domain the workspace has verified. The body is `html`, `text` or both. With `html` alone, the email also gets a plain text written from it, for mail programs that show no HTML.',
        ),
        docsExample(DOCS_SAMPLE_EMAILS_SEND),
        docsList(
          `\`to\`, \`cc\` and \`bcc\` each take one address or a list. One email goes to at most ${DASHBOARD_RECIPIENTS_MAX} addresses, counting all three together.`,
          '`replyTo` is where a reply goes when it should not go to the sender. Without it the email gets the reply address of its template, then the default of the workspace, which you set in the settings of the workspace or with `workspace.update`.',
          `\`headers\` adds up to ${DASHBOARD_EMAIL_HEADERS_MAX} headers of your own, or ${AMAZON_SES_HEADERS_MAX} on a server of your own that sends through ${AMAZON_SES_NAME}. The ones the platform writes itself are refused. \`In-Reply-To\` and \`References\` put an answer in the conversation it belongs to, as <receiving>Receiving email</receiving> shows.`,
          `\`tags\` are up to ${DASHBOARD_EMAIL_TAGS_MAX} labels of your own, such as \`{ "category": "receipt" }\`. They come back on the email and in every webhook about it. A name and a value are each 1 to 256 letters, digits, \`_\` or \`-\`.`,
          'An email from the address of one of your <inboxes>inboxes</inboxes> is listed there too, in the thread it answers or as a new one.',
          'An email sent with a test key, or only to test addresses, goes to the <sandbox>sandbox</sandbox>: it reaches nobody, and what happens to it is simulated.',
        ),
        docsText(
          'A sender that is not on a verified domain is refused with `email_domain_missing`, and a send past the number of the month with `email_limit` where sending stops there: on the free plan, while an invoice for extra emails is not paid, and once the ceiling a workspace set for its extra emails is reached. Otherwise a paid plan sends on, and what each extra email costs is under <limits>Limits</limits>. <errors>Errors</errors> lists every code.',
        ),
        docsText('<refEmails>The Emails reference</refEmails> lists every field.'),
      ],
    },
    {
      id: 'attachments',
      title: 'Attachments',
      blocks: [
        docsText(
          `An email takes up to ${DASHBOARD_ATTACHMENTS_MAX} files, 10 MB together. Give each file as Base64 in \`content\`, or as an \`https://\` address in \`path\` that the file is fetched from. A file needs a \`filename\`, and \`contentType\` when the name does not say what it is.`,
        ),
        docsCode(DOCS_JSON, DOCS_INDEX.snippets.sendAttachments),
        docsText(
          'To show a picture inside the HTML, give its file a `contentId` and name it there as `cid:` and that id, as `<img src="cid:logo">` does above. The file then travels inside the message, where mail apps show it in place. A content id is letters, digits and `. _ - + = $ @`, 128 at most, and two files of one email cannot share one.',
        ),
        docsText(
          'The email the API keeps lists the name, type, size and content id of each file. The content of a file is not kept after sending. An email written in an <inboxes>inbox</inboxes> is the exception and keeps its files.',
        ),
      ],
    },
    {
      id: 'templates',
      title: 'Send from a template',
      blocks: [
        docsText(
          'Give `template` in place of `subject`, `html` and `text`. `id` is the id or the alias of a published template, and `variables` holds a value for each `{{NAME}}` in it. A value is escaped before it goes into the HTML.',
        ),
        docsCode(DOCS_JSON, DOCS_INDEX.snippets.sendTemplate),
        docsText(
          'A template that is not published is refused with `template_missing`, and a variable without a value with `template_variable_missing`. <templates>Templates</templates> explains publishing.',
        ),
        docsText(
          'A template can carry a sender, a reply address and a default for a variable. Then `from` and `replyTo` can be left out of the request, and so can a variable that has a default. What you do give wins over the template.',
        ),
      ],
    },
    {
      id: 'schedule',
      title: 'Send later',
      blocks: [
        docsText(
          'Give `scheduledAt` as an ISO 8601 time with an offset, up to 30 days ahead. The email is kept with the status `scheduled` and sent at that time. An email on a topic is kept by the API itself, so that its topic can be checked again when its time comes, and it goes out up to a minute after that time. A time in the past is refused with `email_schedule_past`, and one more than 30 days ahead with `email_schedule_far`.',
        ),
        docsText('Until then you can move it to another time, or cancel it.'),
        docsWalkthrough(
          'Move or cancel a scheduled email in the dashboard',
          FEATURE_TONES.BLUE,
          {
            id: 'move',
            title: 'Move it',
            text: 'Open the email while it is still Scheduled and press Reschedule to pick another time.',
            scene: DOCS_SCENES.EMAIL_SCHEDULED,
            mark: DOCS_SCENE_MARKS.MOVE_EMAIL,
          },
          {
            id: 'cancel',
            title: 'Cancel it',
            text: 'Cancel email takes it off the schedule, and it is never sent. The three dots of its row in Emails offer it too, and both ask first.',
            scene: DOCS_SCENES.EMAIL_SCHEDULED,
            mark: DOCS_SCENE_MARKS.CANCEL_EMAIL,
          },
        ),
        docsExample(DOCS_SAMPLE_EMAILS_UPDATE),
        docsExample(DOCS_SAMPLE_EMAILS_CANCEL),
        docsText(
          'Both work only while the email is still `scheduled`. After that the answer is `409` with the code `email_not_scheduled`. A webhook gets `email.scheduled` when the email is accepted and again when it is moved, and `email.canceled` when it is cancelled. A cancelled email does not count toward your plan.',
        ),
      ],
    },
    {
      id: 'batch',
      title: 'Send a batch',
      blocks: [
        docsText(
          `One request sends up to ${DASHBOARD_BATCH_MAX} emails. Each takes the same fields as one email, without attachments or a schedule.`,
        ),
        docsExample(DOCS_SAMPLE_EMAILS_BATCH),
        docsText(
          'Every email is checked first. One that is wrong refuses the whole batch, unless `validation` is `permissive`: then the rest are sent and the wrong one is listed with its reason. A malformed field in any email refuses the whole batch either way. After that each email is accepted or refused by itself. The answer has one entry per email, in the order you sent them, with the id of the email or the reason it was refused.',
        ),
        docsAnswer(DOCS_SAMPLE_EMAILS_BATCH),
      ],
    },
    {
      id: 'topics',
      title: 'Send on a topic',
      blocks: [
        docsText(
          'A <broadcasts>topic</broadcasts> is a kind of mail a reader can say yes or no to. Give `topicId`, and the email only goes to the addresses that get that topic. Each address in `to`, `cc` and `bcc` is checked by itself.',
        ),
        docsList(
          'A contact who is unsubscribed, or who does not get the topic, is left out.',
          'An address that is no contact follows what the topic says for someone who never chose: it stays for `opt_in` and is left out for `opt_out`.',
          'While somebody in `to` is left, the email goes to the addresses that are left, and its first event says who was left out and why.',
          'When nobody in `to` is left, nothing is sent and nothing is refused. The answer is `200` with the email as you sent it, its `status` is `failed` and its event says why. It does not count towards your plan, and a webhook gets `email.failed`.',
          'In a batch such an email refuses nothing either, whatever `validation` says. Its entry carries the id and the status `failed` of the email, with the code `topic_opted_out` in `error`, and it is counted under `failed`.',
          'With `scheduledAt` the check is made twice: when the API accepts the email, and again when its time comes. Whoever no longer gets the topic then is left out, and the event that queues the email says who. An address left out when the email was accepted stays out.',
          'When nobody in `to` is left at that time, the email ends `failed`, does not count towards your plan, and a webhook gets `email.failed`. When the domain it was to come from is not verified at that time, the email waits for it, still `scheduled`, for up to a day. After that, or at once when the domain is no longer in your workspace, it ends `failed` the same way.',
          'The topic cannot be deleted while the email waits: deleting it answers `topic_in_use` until the email is sent or cancelled.',
          'A `topicId` no topic has is refused with `topic_missing`.',
        ),
        docsText(
          'An email on a topic that goes out to exactly one address, a contact, carries the `List-Unsubscribe` headers, so the mail app shows its own unsubscribe button, and `{{unsubscribe_url}}` in its HTML and its text is filled with the same link. One click takes the reader out of that topic only. With more than one address, or one that is no contact, `{{unsubscribe_url}}` is replaced by nothing. Nothing is added to the message, a `List-Unsubscribe` header of your own is kept, and a template needs no value for `{{unsubscribe_url}}`.',
        ),
      ],
    },
    {
      id: 'idempotency',
      title: 'Retry without sending twice',
      blocks: [
        docsText(
          `A request can fail on the way back, after the email was accepted. To make a retry safe, send a key of your own with the request: the \`${DASHBOARD_IDEMPOTENCY_HEADER}\` header, or \`idempotencyKey\` in the body. A repeat with the same key answers with the first result and sends nothing.`,
        ),
        docsCode(DOCS_TS, DOCS_INDEX.snippets.sdkIdempotent),
        docsList(
          'A key is 1 to 256 letters, digits, `_`, `.`, `:` or `-`, and is kept for 24 hours.',
          'The same key with a different request is refused with `idempotency_mismatch`.',
          'A repeat that arrives while the first request is still being handled gets `idempotency_busy`. Try again in a moment.',
          'When the first request was refused, the key is free again.',
          'A batch keeps its whole answer under the key once one of its emails was taken, the refused ones included. Send those again in a request of their own, with a new key.',
          `${docsServerFrom(SITE_SERVER_CLOUDFLARE_VERSION)}, the answer can be \`send_unsure\`: the service it sends through never said whether it took the email. Nothing is kept as the first result then, so a repeat may send the email again. <errors>Errors</errors> says what to do.`,
        ),
      ],
    },
    {
      id: 'smtp',
      title: 'Send over SMTP',
      blocks: [
        docsText(
          'A server you host also takes email over SMTP, for a program that speaks nothing else. The program signs in with an API key as its password, and its messages become emails of this API, under the rules on this page. <smtp>SMTP on your own server</smtp> has the settings, the ports and an example. Our cloud does not offer SMTP yet.',
        ),
        docsText(
          `Two headers of the message are read as instructions and taken off it: \`${DASHBOARD_SMTP_IDEMPOTENCY_HEADER}\` is the idempotency key above, and \`${DASHBOARD_SMTP_TOPIC_HEADER}\` sends the email on a topic.`,
        ),
      ],
    },
    {
      id: 'status',
      title: 'What happens to an email',
      blocks: [
        docsText(
          'The `status` of an email is where it stands now, and `events` is everything that happened to it, oldest first.',
        ),
        docsTable(
          'The statuses of an email',
          ['Status', 'Meaning'],
          [
            ['`scheduled`', 'Kept until the time you set.'],
            ['`queued`', 'Accepted by the API and handed to the sending platform.'],
            ['`sent`', 'On its way to the receiving mail server.'],
            ['`delivered`', 'Taken by the receiving mail server.'],
            ['`delayed`', 'The receiving mail server asked to try again later.'],
            ['`bounced`', 'Refused by the receiving mail server for good. <bounceCodes>What its code means</bounceCodes>.'],
            ['`complained`', 'Marked as spam by the recipient.'],
            ['`failed`', 'It could not be sent at all, or nobody it was for gets its topic.'],
            ['`opened`, `clicked`', 'The recipient opened it or followed a link, when tracking is on.'],
            ['`canceled`', 'Canceled while it was still scheduled.'],
          ],
        ),
        docsExample(DOCS_SAMPLE_EMAILS_GET),
        docsAnswer(DOCS_SAMPLE_EMAILS_GET),
        docsText(
          '`emails.list` lists what you sent, newest first. `status` narrows it to one status, such as `bounced`, and `mode` to live or test email.',
        ),
      ],
    },
    {
      id: 'metrics',
      title: 'Measure what you sent',
      blocks: [
        docsText(
          'One request counts a whole period: how much was sent, delivered, opened, clicked, bounced and marked as spam, as totals, as rates, for each day and for each domain. The Metrics page of the dashboard draws the same numbers.',
        ),
        docsExample(DOCS_SAMPLE_METRICS_GET),
        docsAnswer(DOCS_SAMPLE_METRICS_GET),
        docsList(
          '`range` is `today`, `week`, `month`, `year`, `all` or `custom`, and `custom` needs `from` and `to` as dates. Without it you get the last month. `domain` counts one sending domain only.',
          'A rate is a fraction from 0 to 1. Delivered, bounced and complained are fractions of what was sent, and opened and clicked are fractions of what was delivered.',
          'For an email, opens and clicks are counted only when its domain has tracking on, and <domains>Domains</domains> shows how to switch it. A broadcast has `openTracking` and `clickTracking` of its own, both on unless you switch them off.',
          'Test emails are left out, so a run of tests never bends the numbers.',
        ),
      ],
    },
    {
      id: 'statistics',
      title: 'Where each recipient stands',
      blocks: [
        docsText(
          'The metrics count emails, and the statistics count people. A second request reads them: how many emails were accepted and where each of their recipients stands, as totals and minute by minute, hour by hour or day by day, with the kinds of email, the senders and the suppression list. The Metrics page of the dashboard shows them under Statistics.',
        ),
        docsExample(DOCS_SAMPLE_METRICS_INSPECT),
        docsAnswer(DOCS_SAMPLE_METRICS_INSPECT),
        docsList(
          `\`range\`, \`from\` and \`to\` work as for the metrics, in whole days, and a period is ${DASHBOARD_STATISTICS_DAYS_MAX} days at most, so \`all\` is the last year.`,
          '`timezone` cuts the days where you are, such as `Europe/Berlin`: each runs from midnight to midnight there, so a day of the summer time change has 23 or 25 hours. Without it the days are in UTC, and the answer names the zone it used in `timezone`.',
          `\`grain\` is \`minute\`, \`hour\` or \`day\`, and \`day\` when you give none. A series holds ${DASHBOARD_STATISTICS_POINTS_MAX} points at most, so \`minute\` takes a period of one day and \`hour\` one of ${DASHBOARD_STATISTICS_HOUR_DAYS_MAX} days at most.`,
          '`sender`, `recipient` and `tag` narrow every figure. A tag is its name, such as `campaign`, or its name and value, such as `campaign:welcome`, and several tags separated by commas, up to 10, keep the emails that carry every one. The suppression list is not kept by them, so it is empty while one is given.',
          'Each recipient is counted once, by where it stands now. A point of the series counts the emails accepted in it and what has become of their recipients since.',
          'Test emails are left out here too.',
          '`connected` is `false` while sending is not connected, and every figure is zero then.',
          'Our cloud has the figures from the sending platform. When that cannot be reached the answer is `platform_unreachable`, and when it refuses, `statistics_refused` with its reason.',
          `${docsServerFrom(SITE_SERVER_EVEN_WAYS_VERSION)}, that server counts them itself, whichever way it sends. An older one answers \`connected: false\` when it sends through another service or its workspaces share one key.`,
        ),
      ],
    },
  ],
}
