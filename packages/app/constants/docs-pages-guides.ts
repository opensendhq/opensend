import {
  DOCS_HTTP,
  DOCS_JSON,
  DOCS_TS,
  DOCS_VIEWS,
  docsAnswer,
  docsCode,
  docsExample,
  docsList,
  docsNote,
  docsSteps,
  docsTable,
  docsText,
  docsView,
  docsWalkthrough,
} from '@/constants/docs'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import { DASHBOARD_EMAIL_SEND_TITLE } from '@/constants/dashboard-mail-copy'
import type { DocsPage } from '@/types/interfaces/docs'
import { PaperPlaneTilt } from '@phosphor-icons/react'
import { DASHBOARD_RECIPIENTS_MAX } from '@repo/api/constants/dashboard'
import {
  DASHBOARD_SMTP_IDEMPOTENCY_HEADER,
  DASHBOARD_SMTP_TOPIC_HEADER,
} from '@repo/api/constants/dashboard-smtp'
import {
  DASHBOARD_PREFERENCES_ALL,
  DASHBOARD_PREFERENCES_SAVE,
  DASHBOARD_UNSUBSCRIBE_LABEL,
  DASHBOARD_UNSUBSCRIBE_REASON_SEND,
} from '@repo/api/constants/dashboard-broadcasts'
import { DASHBOARD_UNSUBSCRIBE_PAGE } from '@repo/api/constants/dashboard-defaults'
import {
  DASHBOARD_CONTACT_AUDIENCES_MAX,
  DASHBOARD_UNSUBSCRIBE_REASONS,
} from '@repo/api/constants/dashboard-people'
import { valuesOf } from '@repo/api/constants/sets'
import {
  DASHBOARD_DESIGN_FONTS_MAX,
  DASHBOARD_DESIGN_HTML_MAX,
  DASHBOARD_DESIGN_OPERATIONS_MAX,
  DASHBOARD_DESIGN_PHONE_BREAKPOINT,
} from '@repo/api/constants/dashboard-design'
import {
  DASHBOARD_ATTACHMENTS_MAX,
  DASHBOARD_BATCH_MAX,
  DASHBOARD_EMAIL_HEADERS_MAX,
  DASHBOARD_EMAIL_TAGS_MAX,
  DASHBOARD_IDEMPOTENCY_HEADER,
} from '@repo/api/constants/dashboard-emails'
import {
  DASHBOARD_STARTER_STYLE_DESCRIPTIONS,
  DASHBOARD_STARTER_STYLE_ORDER,
} from '@repo/api/constants/dashboard-starter-kit'
import {
  DASHBOARD_HOSTED_FONT_WEIGHTS,
  DASHBOARD_HOSTED_FONTS,
  DASHBOARD_IMAGE_ATTEMPTS_MAX,
  DASHBOARD_IMAGE_MAX_MEGABYTES,
  DASHBOARD_IMAGES_PER_SAVE,
} from '@repo/api/constants/dashboard-images'
import { PRODUCT_APP_HOST } from '@repo/api/constants/product-config'
import {
  DASHBOARD_INBOUND_DOWNLOAD_MINUTES,
  DASHBOARD_INBOUND_FILE_MAX_MEGABYTES,
  DASHBOARD_INBOUND_FIRST_MEGABYTES,
} from '@repo/api/constants/dashboard-inbound'
import { DASHBOARD_INBOUND_FILES_MAX } from '@repo/api/constants/dashboard-platform'
import {
  DASHBOARD_STATISTICS_DAYS_MAX,
  DASHBOARD_STATISTICS_HOUR_DAYS_MAX,
  DASHBOARD_STATISTICS_POINTS_MAX,
} from '@repo/api/constants/dashboard-statistics'
import {
  DASHBOARD_WEBHOOK_BACKOFF_MS,
  DASHBOARD_WEBHOOK_DELIVERY_HEADER,
  DASHBOARD_WEBHOOK_EVENT_HEADER,
  DASHBOARD_WEBHOOK_SIGNATURE_HEADER,
  DASHBOARD_WEBHOOK_TIMEOUT_MS,
  DASHBOARD_WEBHOOK_TOLD_MAX,
} from '@repo/api/constants/dashboard-webhooks'

const MS_PER_MINUTE: number = 60_000

const MS_PER_HOUR: number = 3_600_000

const MS_PER_SECOND: number = 1_000

const spanOf = (ms: number): string =>
  ms % MS_PER_HOUR === 0 ? `${ms / MS_PER_HOUR} h` : `${ms / MS_PER_MINUTE} min`
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export const DOCS_RETRY_WAITS: string = DASHBOARD_WEBHOOK_BACKOFF_MS.map(spanOf).join(', ')

export const DOCS_RETRY_TRIES: number = DASHBOARD_WEBHOOK_BACKOFF_MS.length + 1

export const DOCS_HOOK_TIMEOUT_SECONDS: number = DASHBOARD_WEBHOOK_TIMEOUT_MS / MS_PER_SECOND

export const DOCS_DELIVERY_HEADERS: string = Object.entries(DOCS_INDEX.delivery.headers)
  .map(([name, value]) => `${name}: ${value}`)
  .join('\n')

export const DOCS_STARTER_STYLES: string[] = DASHBOARD_STARTER_STYLE_ORDER.map(
  (style) => `\`${style}\`: ${DASHBOARD_STARTER_STYLE_DESCRIPTIONS[style]}`,
)

export const DOCS_UNSUBSCRIBE_PAGE_BODY: string = JSON.stringify(
  {
    unsubscribePage: {
      title: 'You are off the Acme list',
      message: 'You will get no more news from us.',
      button: 'Take me back',
      accent: '#111111',
      askReason: true,
      showLogo: true,
    },
  },
  null,
  2,
)

export const DOCS_UNSUBSCRIBE_REASONS: string = valuesOf(DASHBOARD_UNSUBSCRIBE_REASONS)
  .map((reason) => `\`${reason}\``)
  .join(', ')

export const DOCS_PAGE_SENDING: DocsPage = {
  slug: 'sending',
  title: 'Sending email',
  lede: 'One request sends an email. The same request takes attachments, a template, a time to send at and a key that makes a retry safe.',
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
          'An email needs a sender, at least one recipient, a subject and a body. The sender is an address on a domain the workspace has verified. The body is `html`, `text` or both.',
        ),
        docsExample('emails.send'),
        docsList(
          `\`to\`, \`cc\` and \`bcc\` each take one address or a list. One email goes to at most ${DASHBOARD_RECIPIENTS_MAX} addresses, counting all three together.`,
          '`replyTo` is where a reply goes when it should not go to the sender. Without it the email gets the reply address of its template, then the default of the workspace, which you set in the settings of the workspace or with `workspace.update`.',
          `\`headers\` adds up to ${DASHBOARD_EMAIL_HEADERS_MAX} headers of your own. The ones the platform writes itself are refused.`,
          `\`tags\` are up to ${DASHBOARD_EMAIL_TAGS_MAX} labels of your own, such as \`{ "category": "receipt" }\`. They come back on the email and in every webhook about it. A name and a value are each 1 to 256 letters, digits, \`_\` or \`-\`.`,
          'An email sent with a test key, or only to test addresses, goes to the <sandbox>sandbox</sandbox>: it reaches nobody, and what happens to it is simulated.',
        ),
        docsText(
          'A sender that is not on a verified domain is refused with `email_domain_missing`, and, on a plan that stops at its limit, a send past what it has left with `email_limit`. <errors>Errors</errors> lists every code.',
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
          'The email the API keeps lists the name, type, size and content id of each file. The content of a file is not kept after sending.',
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
        docsExample('emails.update'),
        docsExample('emails.cancel'),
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
        docsExample('emails.batch'),
        docsText(
          'Every email is checked first. One that is wrong refuses the whole batch, unless `validation` is `permissive`: then the rest are sent and the wrong one is listed with its reason. A malformed field in any email refuses the whole batch either way. After that each email is accepted or refused by itself. The answer has one entry per email, in the order you sent them, with the id of the email or the reason it was refused.',
        ),
        docsAnswer('emails.batch'),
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
          'When nobody in `to` is left at that time, the email ends `failed`, its count on your plan goes back, and a webhook gets `email.failed`.',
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
        ),
      ],
    },
    {
      id: 'smtp',
      title: 'Send over SMTP',
      blocks: [
        docsText(
          'A server you host also takes email over SMTP, for a program that speaks nothing else. The program signs in with an API key as its password, and its messages become emails of this API, under the rules on this page. <selfHostingSmtp>Self-hosting</selfHostingSmtp> has the settings, the ports and an example. Our cloud does not offer SMTP yet.',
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
            ['`bounced`', 'Refused by the receiving mail server for good.'],
            ['`complained`', 'Marked as spam by the recipient.'],
            ['`failed`', 'It could not be sent at all, or nobody it was for gets its topic.'],
            ['`opened`, `clicked`', 'The recipient opened it or followed a link, when tracking is on.'],
            ['`canceled`', 'Canceled while it was still scheduled.'],
          ],
        ),
        docsExample('emails.get'),
        docsAnswer('emails.get'),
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
        docsExample('metrics.get'),
        docsAnswer('metrics.get'),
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
      title: 'What the sending platform measured',
      blocks: [
        docsText(
          'The metrics count the events of your emails as they reach the API, and the platform statistics are what the sending platform measured itself. A second request reads those: how many emails it accepted and where each of their recipients stands, as totals and minute by minute, hour by hour or day by day, with the kinds of email, the senders and the suppression list. The Metrics page of the dashboard shows them under Platform statistics.',
        ),
        docsExample('metrics.inspect'),
        docsAnswer('metrics.inspect'),
        docsList(
          `\`range\`, \`from\` and \`to\` work as for the metrics, in whole days, and a period is ${DASHBOARD_STATISTICS_DAYS_MAX} days at most, so \`all\` is the last year.`,
          '`timezone` cuts the days where you are, such as `Europe/Berlin`: each runs from midnight to midnight there, so a day of the summer time change has 23 or 25 hours. Without it the days are in UTC, and the answer names the zone it used in `timezone`.',
          `\`grain\` is \`minute\`, \`hour\` or \`day\`, and \`day\` when you give none. A series holds ${DASHBOARD_STATISTICS_POINTS_MAX} points at most, so \`minute\` takes a period of one day and \`hour\` one of ${DASHBOARD_STATISTICS_HOUR_DAYS_MAX} days at most.`,
          '`sender`, `recipient` and `tag` narrow every figure. A tag is its name, such as `campaign`, or its name and value, such as `campaign:welcome`, and several tags separated by commas, up to 10, keep the emails that carry every one. The suppression list is not kept by them, so it is empty while one is given.',
          'Each recipient is counted once, by where it stands now. A point of the series counts the emails accepted in it and what has become of their recipients since.',
          'Test emails never reach the platform, so none of them is in these figures.',
          '`connected` is `false` while sending is not connected, and on a server of your own whose workspaces share one platform workspace. Every figure is zero then.',
          'When the platform cannot be reached the answer is `platform_unreachable`, and when it refuses, `statistics_refused` with its reason.',
        ),
      ],
    },
  ],
}

export const DOCS_PAGE_RECEIVING: DocsPage = {
  slug: 'receiving',
  title: 'Receiving email',
  lede: 'Mail sent to an address on one of your domains is kept, and your code can be told the moment it arrives.',
  sections: [
    {
      id: 'dashboard',
      title: 'In the dashboard',
      blocks: [
        docsText(
          'Mail that arrives is listed in the dashboard too. Choose a step to see its screen.',
        ),
        docsWalkthrough(
          'Read received mail in the dashboard',
          FEATURE_TONES.BLUE,
          {
            id: 'open',
            title: 'Open Received',
            text: 'Open Emails in the sidebar. In the filter beside the search, choose Received.',
            scene: DOCS_SCENES.EMAILS,
            mark: DOCS_SCENE_MARKS.EMAIL_KIND,
          },
          {
            id: 'list',
            title: 'Find the message',
            text: 'Mail to any address on your domains is listed here, newest first. Search by sender or subject, then press a row to open it.',
            scene: DOCS_SCENES.RECEIVED,
            mark: DOCS_SCENE_MARKS.RECEIVED_LIST,
          },
          {
            id: 'read',
            title: 'Read it',
            text: 'The page shows who sent it, the address it was sent to and what it says.',
            scene: DOCS_SCENES.RECEIVED_EMAIL,
            mark: DOCS_SCENE_MARKS.RECEIVED_FACTS,
          },
          {
            id: 'files',
            title: 'Download a file',
            text: 'Attachments lists each file with its size and whether it is stored. Press Download beside a stored file.',
            scene: DOCS_SCENES.RECEIVED_EMAIL,
            mark: DOCS_SCENE_MARKS.RECEIVED_FILES,
          },
          {
            id: 'delete',
            title: 'Delete it',
            text: 'Press the bin beside a file to delete that file. To delete the email with its files, choose Delete email behind the three dots at the top of its page or of its row in Received, or press it at the foot of the page. Both ask first.',
            scene: DOCS_SCENES.RECEIVED_EMAIL,
            mark: DOCS_SCENE_MARKS.RECEIVED_DELETE,
          },
        ),
      ],
    },
    {
      id: 'how',
      title: 'How mail arrives',
      blocks: [
        docsText(
          'Once the DNS records of a domain are published, mail to any address on it is taken by the sending platform and handed to the API. The API keeps it as a received email of the workspace that has the domain.',
        ),
        docsText(
          'A received email has the sender, the address it was sent to, the subject, the text and the HTML, whether it was judged to be spam, and its files. A very long text or HTML is cut, and `truncated` says so.',
        ),
        docsText(
          'Its text and HTML count toward the storage of your plan, as its files do. Once the storage is full, a new email is still kept with its sender, the address, the subject and the list of its files, but not its text and HTML: both are `null`, and `bodyReason` says why. Mail is never turned away, and nothing already kept is deleted.',
        ),
      ],
    },
    {
      id: 'read',
      title: 'Read received mail',
      blocks: [
        docsText('List what arrived, newest first, for every domain or for one.'),
        docsExample('inbound.list'),
        docsText('Then read one in full.'),
        docsExample('inbound.get'),
        docsAnswer('inbound.get'),
        docsText(
          'Both need the scope `emails:read`, which a `sending` key does not have. A test key is refused. <refInbound>The reference</refInbound> lists every field.',
        ),
      ],
    },
    {
      id: 'files',
      title: 'Download its files',
      blocks: [
        docsText(
          `The files of a received email are kept with it: up to ${DASHBOARD_INBOUND_FILES_MAX} files and ${DASHBOARD_INBOUND_FILE_MAX_MEGABYTES} MB for one message. Each entry of \`files\` has an \`id\`, a \`state\` and, when it is not kept, a \`reason\` in words.`,
        ),
        docsList(
          '`stored`: the file is kept and can be downloaded.',
          `\`pending\`: it is still being copied. A first try is made while the email is taken in, for files of up to ${DASHBOARD_INBOUND_FIRST_MEGABYTES} MB together, so a small file is usually stored by the time your endpoint hears of the email. The rest follows within minutes.`,
          `\`too_large\`: it is over ${DASHBOARD_INBOUND_FILE_MAX_MEGABYTES} MB, or takes the files of its message past that. It is listed with its name and size.`,
          '`not_kept`: it could not be copied in time, the storage of the plan was full, file storage is not connected on this server, or the email arrived before files were kept.',
          '`removed`: it was deleted. It stays in the list, so the email still says what arrived.',
        ),
        docsText(
          'Settings, Usage shows the storage of your plan.',
        ),
        docsText('Ask for the files of one email. Each stored file comes with a link.'),
        docsExample('inbound.attachments'),
        docsAnswer('inbound.attachments'),
        docsList(
          `\`downloadUrl\` answers the file itself and needs no key, so your code can hand it on. It works for ${DASHBOARD_INBOUND_DOWNLOAD_MINUTES} minutes, until \`expiresAt\`. Ask again for a new one.`,
          'A file is answered as a download, whatever its type. A `pending` file has no link yet: ask again a moment later.',
        ),
        docsText('Or ask for one file by its id.'),
        docsExample('inbound.attachment'),
      ],
    },
    {
      id: 'pictures',
      title: 'Pictures inside the message',
      blocks: [
        docsText(
          'The HTML of a message can show one of its own files in place, naming it as `cid:` and the content id of the file. When it does, the content ids are read from the message itself: each file has its `contentId` and its `disposition`, `inline` for a picture to show and `attachment` for a file to download.',
        ),
        docsList(
          '`inlineUrl` answers a stored PNG, JPEG, GIF or WebP file as an image to show, for as long as `downloadUrl` works. Any other file has none.',
          'To draw the message, put the `inlineUrl` of each file in place of `cid:` and its `contentId`.',
          'The page of a received email in the dashboard does that, inside its locked frame, which loads those links and nothing else.',
        ),
      ],
    },
    {
      id: 'delete',
      title: 'Delete a file or the email',
      blocks: [
        docsText(
          'Nothing deletes received mail by itself. Delete files of an email by their ids, and keep the email:',
        ),
        docsExample('inbound.update'),
        docsText('Or delete the email with every file it kept:'),
        docsExample('inbound.remove'),
        docsList(
          'Both need the scope `emails:write`, which a key with full access has. A test key and a sending key cannot.',
          'A deleted file is gone for good, and the storage it took is free again. Its entry stays, with the state `removed`. A deleted email frees the storage of its text and HTML too.',
          'A deleted email still counts toward the received emails of its month.',
        ),
      ],
    },
    {
      id: 'event',
      title: 'Be told when mail arrives',
      blocks: [
        docsText(
          'Add a <webhooks>webhook</webhooks> for the event `email.received`. Its `data.id` is the id of the received email, so one request reads the rest, and `data.attachments` names each file with its id, type and size. To answer in the same thread, send with `emails.send` and give the `messageId` of the received email in `headers`, as `In-Reply-To` and as `References`. An <automations>automation</automations> that starts on `email.received` does that by itself.',
        ),
        docsCode(
          DOCS_JSON,
          DOCS_INDEX.events.find((event) => event.type === 'email.received')?.payload ?? '',
        ),
      ],
    },
  ],
}

export const DOCS_PAGE_DOMAINS: DocsPage = {
  slug: 'domains',
  title: 'Domains',
  lede: 'A domain is where your mail comes from. It can send once its DNS records are published and checked.',
  sections: [
    {
      id: 'dashboard',
      title: 'In the dashboard',
      blocks: [
        docsText('Four steps add a domain without code. Choose a step to see its screen.'),
        docsWalkthrough(
          'Add a domain in the dashboard',
          FEATURE_TONES.BLUE,
          {
            id: 'open',
            title: 'Open Domains',
            text: 'Open Domains in the sidebar, then press Add domain or `N`.',
            scene: DOCS_SCENES.DOMAINS,
            mark: DOCS_SCENE_MARKS.ADD_DOMAIN,
          },
          {
            id: 'name',
            title: 'Name the domain',
            text: 'Type the domain, such as `mail.example.com`, choose a region and press Enter. A subdomain keeps the reputation of your sending apart from your main domain.',
            scene: DOCS_SCENES.DOMAIN_ADD,
            mark: DOCS_SCENE_MARKS.CREATE_SUBMIT,
          },
          {
            id: 'publish',
            title: 'Publish the records',
            text: 'Open the new domain from the list to see its DNS records. Add each one at your DNS provider with its type, host and value. The copy button beside a value takes all of it.',
            scene: DOCS_SCENES.DOMAIN_PENDING,
            mark: DOCS_SCENE_MARKS.DNS_RECORDS,
          },
          {
            id: 'verify',
            title: 'Verify it',
            text: 'Once the records are published, press Check again. DNS can take a while to spread. When every record is found, the domain is Verified and can send.',
            scene: DOCS_SCENES.DOMAIN_VERIFIED,
            mark: DOCS_SCENE_MARKS.CHECK_DOMAIN,
          },
        ),
      ],
    },
    {
      id: 'add',
      title: 'Add a domain',
      blocks: [
        docsText(
          'Give the name of the domain. A subdomain such as `mail.example.com` keeps the reputation of your sending apart from your main domain. `region` is `us-east-1`, `eu-west-1` or `ap-northeast-1`, and `us-east-1` without it. It is kept on the domain, and `domains.list` can filter by it.',
        ),
        docsExample('domains.create'),
        docsText('The answer holds the records to publish.'),
        docsAnswer('domains.create'),
        docsNote(
          'The record values in this example are placeholders. Publish the values in your own answer.',
        ),
      ],
    },
    {
      id: 'verify',
      title: 'Publish the records and verify',
      blocks: [
        docsSteps(
          'Add each record at your DNS provider, with the type, host and value from the answer.',
          'Ask for the records to be checked. DNS can take a while to spread, so a first check may still find nothing.',
          'When every record is found, the domain is `verified` and can send.',
        ),
        docsExample('domains.verify'),
        docsList(
          '`pending`: not every record has been found yet.',
          '`verified`: every record is in place.',
          '`failed`: the platform checked the domain and refused it. The newest entry of `events` says why. A record has a `status` of its own: `verified` once it is found, `pending` until then.',
        ),
        docsText(
          'The domain is also checked again by itself when the platform reports a change, and `events` keeps the history.',
        ),
        docsText(
          'To delete a domain, call `domains.remove`, or choose Delete domain behind the three dots at the top of its page or of its row in Domains. Sending from it stops at once, and the emails it sent stay in the list.',
        ),
      ],
    },
    {
      id: 'dns-connection',
      title: 'Publish through a DNS connection',
      blocks: [
        docsText(
          'A DNS connection lets the sending platform write the records of a domain into its zone at Cloudflare, so nobody copies them by hand. `domains.connect` answers the page where you sign in to Cloudflare and allow the sending platform. Cloudflare then sends you back to the dashboard, which finishes the connection for the workspace you are signed in to, so open that page as an owner or admin of the workspace: a link opened by anybody else connects nothing, and one left unfinished is dropped after 15 minutes. Where the sending platform cannot finish a connection started here, `domains.connect` answers `dns_connect_unavailable` and `connectable` in the answer of `domains.connections` is `false`.',
        ),
        docsText(
          '`domains.dns` says whether a connection can write the zone of a domain: `resolved` when one can, `ambiguous` when several can and one is named with `connectionId`, `none` when none can, and `unusable` when the one that could has to be allowed again. `domains.publish` then writes the records into the zone and checks the domain again.',
        ),
        docsExample('domains.publish'),
        docsAnswer('domains.publish'),
        docsList(
          '`written`: the records it wrote. One with `merged: true` was added to a record that was there, as an SPF include is.',
          '`kept`: how many records were already right and were left as they were.',
          '`conflicts` with `replaceable: true` and the outcome `needs_choice`: a record of another value stands where one of ours goes. Nothing is written until you publish again with `replace: true`, and removing the connection later puts the old record back.',
          '`conflicts` with `replaceable: false`: what the platform could not write, such as a locked record or the MX records of Cloudflare Email Routing. Change those at Cloudflare and publish again.',
          '`failures`: records the DNS provider refused. Publish again, or add them by hand.',
          '`left`: records of an earlier publish that were left in the zone, each with why.',
        ),
        docsText(
          'In the dashboard, a domain whose zone a connection can write has Publish the records above its records, and DNS connections behind the three dots on Domains lists, adds and removes connections. `domains.disconnect` removes one: the records it wrote leave the zone and the records they replaced come back, so a domain that needs them stops verifying.',
        ),
        docsNote(
          'A server that shares one platform workspace between all its workspaces (`PLATFORM_TENANCY=shared`) has no DNS connections, since one would reach the DNS of every workspace. There the methods that change DNS answer `dns_off`, the ones that read it answer `connected: false`, and the records are published by hand.',
        ),
      ],
    },
    {
      id: 'tracking',
      title: 'Open and click tracking',
      blocks: [
        docsText(
          'Tracking is set per domain for emails and automations, and a new domain has open tracking on and click tracking off. With `openTracking` on, opens are counted and the event `email.opened` is sent. With `clickTracking` on, links are counted and `email.clicked` is sent. A broadcast has the same two switches of its own, both on unless you switch them off.',
        ),
        docsExample('domains.update'),
        docsWalkthrough(
          'Turn tracking on in the dashboard',
          FEATURE_TONES.BLUE,
          {
            id: 'opens',
            title: 'Count opens',
            text: 'Open the domain and its Settings tab. Open tracking adds a one pixel image to every HTML message.',
            scene: DOCS_SCENES.DOMAIN_TRACKING,
            mark: DOCS_SCENE_MARKS.OPEN_TRACKING,
          },
          {
            id: 'clicks',
            title: 'Count clicks',
            text: 'Click tracking rewrites links, so a click is counted before it lands.',
            scene: DOCS_SCENES.DOMAIN_TRACKING,
            mark: DOCS_SCENE_MARKS.CLICK_TRACKING,
          },
        ),
      ],
    },
    {
      id: 'limits',
      title: 'Limits and errors',
      blocks: [
        docsList(
          'A plan allows a number of domains. One more is refused with `domain_limit`. <limits>Limits</limits> has the numbers.',
          '`domain_invalid`: the name is not a domain, for example one with a protocol or a path.',
          '`domain_taken`: the workspace already has that domain.',
          '`domain_refused`: the platform would not take the domain, for example because another account holds it.',
          '`domain_no_provider`: sending is not connected on this server, so there are no records to check.',
          '`dns_off`: DNS connections are not available here, so the records are published by hand.',
          '`dns_no_zone`: no DNS connection can write the zone of the domain.',
          '`dns_zone_choice`: more than one connection can write it. Name one in `connectionId`.',
          '`dns_refused`: Cloudflare or the sending platform refused. The message says why.',
          '`dns_connect_unavailable`: this server cannot finish a connection started here. Add the records by hand.',
        ),
      ],
    },
  ],
}

export const DOCS_PAGE_TEMPLATES: DocsPage = {
  slug: 'templates',
  title: 'Templates',
  lede: 'A template is an email you keep and reuse. It has variables, and it is sent in the version you published.',
  sections: [
    {
      id: 'dashboard',
      title: 'In the dashboard',
      blocks: [
        docsText('Three steps make a template without code. Choose a step to see its screen.'),
        docsWalkthrough(
          'Make a template in the dashboard',
          FEATURE_TONES.AMBER,
          {
            id: 'open',
            title: 'Open Templates',
            text: 'Open Templates in the sidebar, then press New template or `N`. Name it, and start blank or from a ready-made design.',
            scene: DOCS_SCENES.TEMPLATES,
            mark: DOCS_SCENE_MARKS.NEW_TEMPLATE,
          },
          {
            id: 'test',
            title: 'Send a test',
            text: 'The template opens in its editor, and what you change is saved as you go. Press Send test to mail it to yourself as it is saved now, with "[Test]" before the subject.',
            scene: DOCS_SCENES.TEMPLATE_STUDIO,
            mark: DOCS_SCENE_MARKS.TEST_TEMPLATE,
          },
          {
            id: 'publish',
            title: 'Publish it',
            text: 'Press Publish. A draft cannot be sent, and emails use the published version until you publish again.',
            scene: DOCS_SCENES.TEMPLATE_STUDIO,
            mark: DOCS_SCENE_MARKS.PUBLISH_TEMPLATE,
          },
        ),
      ],
    },
    {
      id: 'write',
      title: 'Write a template',
      blocks: [
        docsText(
          'A template has a name, a subject and HTML, and can have a plain text version for mail apps that show no HTML. `{{NAME}}` marks a variable in any of the three. A name is letters, digits and `_`, and does not start with a digit.',
        ),
        docsExample('templates.create'),
        docsText(
          'The answer lists the variables that were found, and an `alias`: a short name of your own to send with in place of the id. Without one it is made from the name.',
        ),
        docsAnswer('templates.create'),
      ],
    },
    {
      id: 'design',
      title: 'Build it from blocks',
      blocks: [
        docsText(
          'A template does not have to be written as HTML. Give `design` in place of `html`, and the HTML and the plain text are made from it, with markup that mail apps accept. A design has a `body` of blocks, a `style` for the whole message and a `preview`, the line shown beside the subject. The blocks are React Email components, and a component of your own can be rendered with React Email and sent as `html`.',
        ),
        docsText(
          `A design also takes \`dark\`, the colours for a reader in dark mode, and \`css\` of your own, which reaches a block by its \`className\`. A block takes \`dark\` too, and \`phone\`, its style on a screen up to ${DASHBOARD_DESIGN_PHONE_BREAKPOINT} pixels wide.`,
        ),
        docsCode(DOCS_TS, DOCS_INDEX.snippets.templateDesign),
        docsList(
          '`Section`, `Row`, `Column` and `Container` hold other blocks in `children`. A `Row` takes `Column` blocks only, and a `Column` sits in a `Row` only.',
          '`Text`, `Heading`, `Button`, `Link`, `Markdown`, `CodeBlock` and `CodeInline` hold `text`. `Img` shows a picture and `Hr` draws a line.',
          `\`Html\` holds markup of your own in \`text\`, up to ${DASHBOARD_DESIGN_HTML_MAX.toLocaleString('en')} characters. It goes into the email as you wrote it.`,
          '`style` takes CSS by property name, such as `fontSize` or `backgroundColor`. Only properties that work in mail are taken.',
          'A variable can stand anywhere in `text`. In `href` and `src` it has to be the whole value, and what fills it has to be a full address: anything else is sent as `#`.',
          'Every block gets an `id`. You can set your own to find a block again.',
        ),
        docsText(
          '`html` and `text` belong to the design from then on. Sending one of them to a template built from blocks is refused with `template_designed`. Send `design` again to change it, or `design: null` to turn it into a template written as HTML, which keeps the HTML it has.',
        ),
        docsText(
          'To change a part of a design, send what to change in place of the whole design. `templates.edit` takes a list of operations and runs them in order on the design that is saved. Each one names a block by its `id`.',
        ),
        docsExample('templates.edit'),
        docsList(
          '`insert` adds `block` under `parent`, or at the top level without one, at `index` or at the end.',
          '`update` changes the fields in `set`, and merges `style`, `phone` and `dark` into those of the block. `null` takes a field or a property off.',
          '`move` puts a block under `parent` at `index`. `remove` takes one out with everything inside it, and `duplicate` copies one right after itself with new ids.',
          '`page` changes the `style`, the `dark` colours, the `preview`, the `fonts` or the `css` of the whole message.',
        ),
        docsText(
          `One request takes up to ${DASHBOARD_DESIGN_OPERATIONS_MAX} operations. The design has to hold after each one, by the rules a whole design follows. When one is refused nothing is saved, and the message names it by its place in the list, such as \`operations.2.id\`. The answer is the template, with the HTML and the plain text made again.`,
        ),
        docsText(
          'A design can load web fonts, and every one of them comes from us: a font we host, a file you upload, or a file at an address of yours, which is copied like an image before mail links it. List it in `fonts`: its `family`, the address of the file in `url`, its `format` and a `fallback`, the fonts to use where yours does not load. A block or the page uses the font by naming its family in `fontFamily`.',
        ),
        docsList(
          `We host ${DASHBOARD_HOSTED_FONTS.map((font) => font.family).join(', ')}, each one variable \`woff2\` file under \`/fonts/\` on the address of the dashboard, such as \`https://${PRODUCT_APP_HOST}/fonts/${DASHBOARD_HOSTED_FONTS[0]?.file ?? ''}\`. A server of your own serves the same files at its own address.`,
          '`url` is a full `https` address. Upload a font file to get one of ours, or give your own. A variable is not taken there.',
          '`format` is `woff2`, `woff`, `truetype` or `opentype`.',
          `\`weight\` and \`style\` say what the file holds: a weight from 100 to 900 in hundreds, \`normal\` or \`bold\`, or for a variable file the lightest and the heaviest it draws, such as \`${DASHBOARD_HOSTED_FONT_WEIGHTS}\`, and \`normal\` or \`italic\`. List a family once for each file, up to ${DASHBOARD_DESIGN_FONTS_MAX} fonts in a design.`,
          'Many mail apps load no web fonts. They show the fallback, so pick one that sits close to your font.',
        ),
        docsText(
          'To see what a design makes without saving anything, render it. A variable you give a value is filled in, and the rest stay as written. The design in this example lists a font, so the answer has its `@font-face` rule in the head and the fallback after the family.',
        ),
        docsExample('templates.render'),
        docsAnswer('templates.render'),
      ],
    },
    {
      id: 'starters',
      title: 'Start from a ready-made template',
      blocks: [
        docsText(
          'You do not have to begin with an empty page. There are ready-made templates, called starters, for the mail most products send: sign-in codes, receipts, shipping notices, invitations, reminders and more. Each one is built from blocks. List them, by `category` or with a text in `q`.',
        ),
        docsExample('templates.starters'),
        docsText(
          'In the list a starter has an `id`, what it is for, the `subject` it starts with and the `styles` it can be drawn in.',
        ),
        docsText(
          'A style is a look: the same words and the same blocks, in other colours and type. To see a starter before you use it, ask for it in a style. The answer has its `variables`, its `design`, its `defaults` and the `html` and `text` it makes with the defaults filled in. A variable with a `default` is filled with it until a send gives a value of its own. One whose `default` is `null` has to come with every send. Nothing is saved.',
        ),
        docsExample('templates.starter'),
        docsList(...DOCS_STARTER_STYLES),
        docsText(
          'Every style has colours for dark mode as well. A reader whose mail app is set to dark gets a dark page and card with light text, while a button in a colour of its own and a picture stay as they are. The style `dark` looks the same either way. A template or a broadcast made from a starter before December 11, 2026 keeps the design it was made with, which has no dark colours.',
        ),
        docsText(
          'To make a template from one, give its id as `starter` when you create the template, and a `style` when you do not want its default one.',
        ),
        docsCode(DOCS_TS, DOCS_INDEX.snippets.templateStarter),
        docsText(
          'The template gets the blocks of the starter, its subject and the defaults of its variables. From there it is a template built from blocks like any other: change it with `templates.update` or `templates.edit`, then publish it. A `subject` or `defaults` of your own take the place of the ones of the starter.',
        ),
        docsList(
          '`starter` stands in place of `design`, `html` and `text`. Sending one of them with it is refused, and the message names `starter`.',
          '`style` goes with `starter` only, and an id or a style that does not exist is refused the same way, by name.',
          'A starter written for a mailing list ends with an unsubscribe link whose address is `{{unsubscribe_url}}`. That is the name a broadcast fills in for each contact, and so does an email sent with a `topicId`. Sent without a topic, it needs a value.',
          'A <broadcasts>broadcast</broadcasts> can start from a starter too, with the same `starter` and `style`.',
        ),
      ],
    },
    {
      id: 'images',
      title: 'Images and fonts are copied',
      blocks: [
        docsText(
          'An email links its images and fonts by address, and a file stops showing once that address moves or goes away, while the site that serves it sees everyone who opens your email. So a copy is kept of every image and font of a template, a broadcast or the email of an automation, and the email that goes out links only the copy. The editor shows the copies too. What you saved keeps the address you gave.',
        ),
        docsList(
          `A copy is made of a PNG, JPEG, GIF or WebP image, or a WOFF2, WOFF, TrueType or OpenType font, of up to ${DASHBOARD_IMAGE_MAX_MEGABYTES} MB at a public \`https\` address: the \`src\` of an \`Img\` block or an \`<img>\` tag, a \`background\` attribute, the background image of a block, an image named in CSS, in a \`style\` attribute, a \`<style>\` element, custom code or the \`css\` of a design, and the \`url\` of a font in the \`fonts\` of a design or an \`@font-face\` rule. A \`data:\` address, a variable and an address that is not public are left as they are, and an SVG is not copied, because most mail apps do not show it: it ends \`failed\`, and emails leave it out.`,
          `Saving fetches nothing. A new address is noted as \`pending\`, up to ${DASHBOARD_IMAGES_PER_SAVE} for one save, and copied within about a minute. An email sent before that copies it on its way out.`,
          `A copy that cannot be made is tried ${DASHBOARD_IMAGE_ATTEMPTS_MAX} times. After that the file is \`failed\`, with the \`reason\` in words, and emails leave it out: an image loses its address, so a mail app shows its \`alt\` text, and a font gives way to its fallback.`,
          'A copy counts toward the storage of your plan. Once the storage is full a file fails at once, and `images.upload` is refused with `storage_full`.',
          'HTML a program sends itself with `emails.send` is not searched for images: an address in it is linked as it is, unless the workspace already holds a copy of it, which is linked instead, or tried and could not copy it, which is left out.',
        ),
        docsText(
          'To have the copy at once, add the image yourself. The answer has the address of the copy in `url`. The same address a second time answers with the copy that is there, and an image that failed is tried again.',
        ),
        docsExample('images.add'),
        docsAnswer('images.add'),
        docsText(
          'The list shows what was copied and what was not, images and fonts alike. `status` and `kind` narrow it.',
        ),
        docsExample('images.list'),
        docsText(
          'Deleting an image deletes its copy, so emails that were already sent stop showing it. An image that a template, a broadcast or an automation still uses is copied again the next time that one is saved.',
        ),
        docsExample('images.remove'),
        docsText(
          `An image or a font from your computer can be uploaded instead, in the same formats and up to the same size: send its name and the file in Base64. The answer has the address to write in your email, or in the \`url\` of a font, in \`url\`. The editor in the dashboard does more before it uploads an image: it turns an SVG into a PNG, makes a picture over ${DASHBOARD_IMAGE_MAX_MEGABYTES} MB smaller, and takes files dropped on its Images dialog.`,
        ),
        docsExample('images.upload'),
        docsNote(
          'Every workspace copies its images and fonts: since 2026-12-12 there is no switch to turn it off. `hostImages` on `workspace.update` is kept for programs written before then, and it changes nothing.',
        ),
      ],
    },
    {
      id: 'defaults',
      title: 'Give it a sender and defaults',
      blocks: [
        docsText(
          'A template can hold what its emails have in common, so a send does not have to repeat it.',
        ),
        docsList(
          '`from`: the sender of an email built from it, when the send names none.',
          '`replyTo`: the address replies go to, when the send names none. Empty leaves it to the default of the workspace.',
          '`defaults`: a value for a variable, by name, used when a send gives none for it.',
          '`text`: the plain text version. A send that gives its own `text` replaces it.',
        ),
        docsExample('templates.update'),
        docsText(
          'They are part of the version: a change to one is sent after you publish again, like a change to the HTML.',
        ),
      ],
    },
    {
      id: 'test',
      title: 'Send a test',
      blocks: [
        docsText(
          'A test sends the template as it is saved now, published or not, with "[Test]" before the subject. A variable takes the value you give, then its default, and stays in the message as `{{NAME}}` when it has neither. It needs a sender, given with the test or saved on the template, a subject and a message, and it is a real email that counts as one.',
        ),
        docsExample('templates.test'),
        docsText('To start a new template from an old one, copy it. The copy is a draft with a free alias.'),
        docsExample('templates.duplicate'),
      ],
    },
    {
      id: 'publish',
      title: 'Publish it',
      blocks: [
        docsText(
          'A new template is a `draft` and cannot be sent. Publishing makes the version you saved the one that is sent.',
        ),
        docsExample('templates.publish'),
        docsText(
          'You can keep editing after that. Emails use the published version until you publish again, and `changed` is `true` while the saved version is newer than the published one.',
        ),
      ],
    },
    {
      id: 'versions',
      title: 'Versions',
      blocks: [
        docsText(
          'Every publish that changes something is kept as a version, numbered from 1, and `version` on the template says how many there were. The last 50 are kept. Publishing what is already published makes no new version.',
        ),
        docsExample('templates.versions'),
        docsText(
          '`live` marks the version emails are built from now. One version comes back with everything it holds: the subject, the HTML, the plain text, the sender, the reply address and the defaults.',
        ),
        docsExample('templates.version'),
        docsText(
          'Restoring a version copies it into the version you edit. What is sent stays as it is until you publish again, so you can look at it, change it or send a test first.',
        ),
        docsExample('templates.restore'),
        docsWalkthrough(
          'Go back to a version in the dashboard',
          FEATURE_TONES.AMBER,
          {
            id: 'pick',
            title: 'Pick a version',
            text: 'In the editor, open the three dots and choose Version history. Pick a version to see what it held.',
            scene: DOCS_SCENES.TEMPLATE_VERSIONS,
            mark: DOCS_SCENE_MARKS.TEMPLATE_VERSIONS,
          },
          {
            id: 'restore',
            title: 'Restore it',
            text: 'Restore this version copies it into the editor. What is sent stays as it is until you publish again.',
            scene: DOCS_SCENES.TEMPLATE_VERSIONS,
            mark: DOCS_SCENE_MARKS.RESTORE_TEMPLATE_VERSION,
          },
        ),
      ],
    },
    {
      id: 'send',
      title: 'Send with it',
      blocks: [
        docsText(
          'Name the template by id or alias when you send, with a value for each variable. <sending>Sending email</sending> shows the request.',
        ),
        docsList(
          '`template_missing`: there is no published template with that id or alias.',
          '`template_variable_missing`: a variable has no value and no default. The message names it.',
          '`email_no_sender`: neither the send nor the template names a sender.',
          '`alias_taken`: the workspace already has a template with that alias.',
          '`template_designed`: `html` or `text` was sent to a template built from blocks.',
          '`template_written`: `templates.edit` was sent to a template written as HTML. Give it a `design` with `templates.update` first.',
        ),
      ],
    },
  ],
}

export const DOCS_PAGE_BROADCASTS: DocsPage = {
  slug: 'broadcasts',
  title: 'Broadcasts and audiences',
  lede: 'A broadcast is one email for a whole audience. Each person gets their own copy, with their name, what you know about them and their own unsubscribe link.',
  sections: [
    {
      id: 'dashboard',
      title: 'In the dashboard',
      blocks: [
        docsText('Five steps send a broadcast without code. Choose a step to see its screen.'),
        docsWalkthrough(
          'Send a broadcast in the dashboard',
          FEATURE_TONES.GREEN,
          {
            id: 'audience',
            title: 'Make an audience',
            text: 'Open Audiences in the sidebar, then press New audience or `N` and name it.',
            scene: DOCS_SCENES.AUDIENCES,
            mark: DOCS_SCENE_MARKS.NEW_AUDIENCE,
          },
          {
            id: 'contacts',
            title: 'Add contacts',
            text: 'Open the audience and press Add contact or `N`. To bring many people at once, import a CSV file from the menu beside the button.',
            scene: DOCS_SCENES.AUDIENCE,
            mark: DOCS_SCENE_MARKS.ADD_CONTACT,
          },
          {
            id: 'draft',
            title: 'Start a broadcast',
            text: 'Open Broadcasts and press New broadcast or `N`. Name it, choose the audience, start blank or from a ready-made design, and press Enter.',
            scene: DOCS_SCENES.BROADCAST_NEW,
            mark: DOCS_SCENE_MARKS.NEW_BROADCAST,
          },
          {
            id: 'test',
            title: 'Try it first',
            text: 'Write the message in the editor. Send test mails the draft to addresses you give, with "[Test]" before the subject.',
            scene: DOCS_SCENES.BROADCAST_STUDIO,
            mark: DOCS_SCENE_MARKS.TEST_BROADCAST,
          },
          {
            id: 'send',
            title: 'Send it',
            text: 'Press Send now, or Schedule to pick a time. It goes to everyone who is subscribed at that moment.',
            scene: DOCS_SCENES.BROADCAST_STUDIO,
            mark: DOCS_SCENE_MARKS.SEND_BROADCAST,
          },
        ),
      ],
    },
    {
      id: 'audience',
      title: 'Make an audience',
      blocks: [
        docsText(
          `An audience is a group of contacts. A broadcast goes to one audience, and a contact can be in up to ${DASHBOARD_CONTACT_AUDIENCES_MAX}.`,
        ),
        docsExample('audiences.create'),
      ],
    },
    {
      id: 'contacts',
      title: 'Add contacts',
      blocks: [
        docsText(
          'A contact is a person of the workspace: an address, with a first and last name when you know them. The workspace holds an address once, so a second contact with it is refused with `contact_taken`. Name the audiences to put a new contact in with `audienceIds`.',
        ),
        docsExample('contacts.create'),
        docsText(
          'Someone who is a contact already joins another audience with one call, by id or by address. Taking them out of an audience leaves them a contact.',
        ),
        docsExample('audiences.join'),
        docsText(
          'A contact is `subscribed` or `unsubscribed`, in every audience at once. Only subscribed contacts get a broadcast. A plan allows a number of contacts, counted once each however many audiences they are in, and one more is refused with `contact_limit`.',
        ),
        docsExample('contacts.get'),
      ],
    },
    {
      id: 'properties',
      title: 'What you know about a contact',
      blocks: [
        docsText(
          'A contact holds `properties`: values of your own by name, such as a plan. Give a property a type (`string`, `number` or `boolean`) and a fallback and it is checked from then on: a value of another type is refused, and `{{plan}}` in a broadcast or in the email of an <automations>automation</automations> is filled with the value of each contact, or with the fallback for a contact who has none.',
        ),
        docsExample('contactProperties.create'),
        docsText('A key you never defined still works: it takes any value and has no fallback.'),
        docsWalkthrough(
          'Define a property in the dashboard',
          FEATURE_TONES.GREEN,
          {
            id: 'open',
            title: 'Open the properties',
            text: 'Open Audiences, then Properties, and press New property.',
            scene: DOCS_SCENES.PROPERTIES,
            mark: DOCS_SCENE_MARKS.NEW_PROPERTY,
          },
          {
            id: 'define',
            title: 'Give it a key and a type',
            text: 'Type the key, choose a type and give a fallback for contacts that hold no value. The key and the type cannot change later.',
            scene: DOCS_SCENES.PROPERTY_NEW,
            mark: DOCS_SCENE_MARKS.CREATE_FIELDS,
          },
          {
            id: 'create',
            title: 'Create it',
            text: 'Press Enter. From then on a broadcast or an automation can fill it in for each contact.',
            scene: DOCS_SCENES.PROPERTY_NEW,
            mark: DOCS_SCENE_MARKS.CREATE_SUBMIT,
          },
        ),
      ],
    },
    {
      id: 'topics',
      title: 'Let readers choose',
      blocks: [
        docsText(
          'A topic is a kind of mail a reader can say yes or no to, such as product news. `defaultSubscription` says what holds for someone who never chose: `opt_in`, they get it, or `opt_out`, they only get it after they say yes. It cannot change later. `visibility` is `public`, shown to every reader on the unsubscribe page, or `private`, shown only to a reader who chose it.',
        ),
        docsExample('topics.create'),
        docsWalkthrough(
          'Make a topic and send on it in the dashboard',
          FEATURE_TONES.GREEN,
          {
            id: 'open',
            title: 'Open the topics',
            text: 'Open Audiences, then Topics, and press New topic.',
            scene: DOCS_SCENES.TOPICS,
            mark: DOCS_SCENE_MARKS.NEW_TOPIC,
          },
          {
            id: 'name',
            title: 'Name it',
            text: 'Give it a name readers will know, say what it is about, and choose who gets it before they choose.',
            scene: DOCS_SCENES.TOPIC_NEW,
            mark: DOCS_SCENE_MARKS.CREATE_FIELDS,
          },
          {
            id: 'create',
            title: 'Create it',
            text: 'Press Enter. A broadcast chooses its topic in its editor, and its unsubscribe link then takes a reader out of that topic only.',
            scene: DOCS_SCENES.TOPIC_NEW,
            mark: DOCS_SCENE_MARKS.CREATE_SUBMIT,
          },
          {
            id: 'email',
            title: 'Send an email on it',
            get text() {
              return `In ${DASHBOARD_EMAIL_SEND_TITLE()}, open More options and choose the topic. The email goes only to the people who get it.`
            },
            scene: DOCS_SCENES.EMAIL_SEND_TOPIC,
            mark: DOCS_SCENE_MARKS.EMAIL_TOPIC,
          },
          {
            id: 'sent',
            title: 'See it on the email',
            text: 'The page of the email names its topic. When somebody it was for does not get the topic, its first event says who was left out.',
            scene: DOCS_SCENES.EMAIL_TOPIC,
            mark: DOCS_SCENE_MARKS.EMAIL_FACTS,
          },
          {
            id: 'automation',
            title: 'Use it in an automation',
            text: 'Choose it on the email step of an automation. A person who does not get the topic is skipped at that step, and the run goes on.',
            scene: DOCS_SCENES.AUTOMATION_EMAIL_STEP,
            mark: DOCS_SCENE_MARKS.STEP_TOPIC,
          },
        ),
        docsText(
          'Give a broadcast a `topicId` and it only reaches the subscribed contacts of its audience who get that topic. Its unsubscribe link then takes a reader out of the topic and not out of everything, and the page behind the link lists the topics with a tick each. What one contact chose is `topics` on the contact.',
        ),
        docsExample('contacts.update'),
        docsText(
          'A topic is not for broadcasts alone. <sending>One email</sending> takes `topicId` as well, and so does the email step of an <automations>automation</automations>. Each writes only to the people who get the topic.',
        ),
        docsText(
          'A topic cannot be deleted while something still sends on it: a broadcast that has not been sent yet, an email that waits for its time, or a step of an automation, in the copy you edit or in the published one. The answer is `topic_in_use`.',
        ),
      ],
    },
    {
      id: 'write',
      title: 'Write the broadcast',
      blocks: [
        docsText(
          'A broadcast starts as a draft: a name, an audience, a sender, a subject and a body, and a reply address when replies should not go to the sender. A broadcast with no reply address of its own gets the default of the workspace. Nothing is sent until you send it.',
        ),
        docsExample('broadcasts.create'),
        docsText('These variables are filled in for each contact.'),
        docsTable(
          'The variables of a broadcast',
          ['Variable', 'Filled with'],
          [
            ['`{{first_name}}`', 'The first name of the contact.'],
            ['`{{last_name}}`', 'The last name of the contact.'],
            ['`{{email}}`', 'The address of the contact.'],
            ['`{{unsubscribe_url}}`', 'The unsubscribe link of this contact.'],
            ['`{{plan}}`', 'A property of the contact, or its fallback.'],
          ],
        ),
        docsText(
          'What a contact wrote is escaped before it goes into the HTML. When the body has no `{{unsubscribe_url}}`, an unsubscribe link is added at the end. Every copy also carries `List-Unsubscribe` and `List-Unsubscribe-Post`, so a mail app can unsubscribe the reader in one click.',
        ),
        docsText(
          'A broadcast counts the opens and the clicks of its messages unless you switch them off: `openTracking` and `clickTracking` on `broadcasts.create` and `broadcasts.update`, or the two switches in its editor. It does not follow the switches of its domain, a test of it follows its own, and its page says what it counts.',
        ),
        docsText(
          'A draft or a scheduled broadcast can still be changed. To stop a scheduled one, delete it with `broadcasts.remove`.',
        ),
        docsExample('broadcasts.update'),
      ],
    },
    {
      id: 'design',
      title: 'Build it from blocks',
      blocks: [
        docsText(
          'A broadcast does not have to be written as HTML. Give `design` in place of `html` and `text`, and both are made from it, with markup that mail apps accept. It is the design a template takes: a `body` of blocks, a `style` and `dark` colours for the whole message, its `css`, a `preview` and the `fonts` it loads. <templates>Templates</templates> shows one and lists the blocks.',
        ),
        docsList(
          'The variables of a broadcast stand anywhere in the `text` of a block. In `href` and `src` a variable has to be the whole value.',
          'For an unsubscribe link of your own, give a `Link` or a `Button` the `href` `{{unsubscribe_url}}`. Without one, a link is added at the end of the message.',
          '`html` and `text` belong to the design from then on. Sending one of them to a broadcast built from blocks is refused with `broadcast_designed`. Send `design` again to change it, or `design: null` to turn it into a broadcast written as HTML, which keeps the HTML and the plain text it has.',
          'A design with no blocks is not sent: `broadcasts.send` answers `email_no_body`.',
        ),
        docsText(
          'To change a part of the design, send what to change in place of the whole design. `broadcasts.edit` takes the operations of `templates.edit`, which <templates>Templates</templates> lists, and runs them in order on the design that is saved. Each one names a block by its `id`.',
        ),
        docsExample('broadcasts.edit'),
        docsList(
          'The answer is the broadcast, with the HTML and the plain text made again. Its audience, its recipients and its schedule stay as they are, so a scheduled broadcast goes out at its time with the changed design.',
          'When one operation is refused nothing is saved, and the message names it by its place in the list, such as `operations.1.id`.',
          '`broadcast_written`: the broadcast is written as HTML. Give it a `design` with `broadcasts.update` first.',
          '`broadcast_sent`: it is sending or was sent, so its design cannot change any more.',
        ),
      ],
    },
    {
      id: 'starters',
      title: 'Start from a ready-made design',
      blocks: [
        docsText(
          'A broadcast can begin with one of the ready-made templates that <templates>Templates</templates> lists and shows. Give its id as `starter`, and a `style` when you do not want its default look.',
        ),
        docsCode(DOCS_TS, DOCS_INDEX.snippets.broadcastStarter),
        docsText(
          'The broadcast gets the blocks of the starter, with their colours for dark mode, and its subject unless you give one of your own. A broadcast holds no defaults, so what the starter leaves open is written out when the broadcast is made.',
        ),
        docsList(
          'A variable with a default becomes that default, in the blocks and in the subject.',
          'A variable with no default becomes its label, such as "Your name", for you to replace. A link or a picture with no default gets an example address to replace.',
          'The names a broadcast fills for each contact stay variables: `{{first_name}}`, `{{last_name}}`, `{{email}}`, `{{unsubscribe_url}}` and the keys of your contact properties.',
          '`starter` stands in place of `design`, `html` and `text`, and `style` goes with `starter` only. A request that breaks either rule, or names an id or a style that does not exist, is refused by the name of the field.',
        ),
        docsText(
          'From there it is a broadcast built from blocks like any other: change it in the editor, send a new `design`, or change single blocks with `broadcasts.edit`.',
        ),
      ],
    },
    {
      id: 'test',
      title: 'Try it first',
      blocks: [
        docsText(
          'A test sends the draft to addresses you give, with "[Test]" before the subject, and leaves the broadcast as it is. It is one email to every address you give, filled in for the first: with the name and unsubscribe link of that contact when it is one of the audience, and with the names empty when it is not. The draft needs a sender, a subject and a message.',
        ),
        docsExample('broadcasts.test'),
        docsText(
          'A copy of a broadcast is a new draft with the same audience, sender, subject and message. It works on one that was already sent, which is how you send it again.',
        ),
        docsExample('broadcasts.duplicate'),
      ],
    },
    {
      id: 'send',
      title: 'Send it',
      blocks: [
        docsText(
          'Send the broadcast now, or give `scheduledAt` to start at a later time. It goes to everyone who is subscribed at that moment.',
        ),
        docsExample('broadcasts.send'),
        docsList(
          'A large broadcast goes out in parts. Its status is `sending` until the last part is out, then `sent`.',
          '`recipients` is how many contacts are subscribed to its audience until it sends, and then how many copies were handed over. `delivered` is how many copies were delivered, and `failed` how many the platform refused.',
          '`email_no_subject` and `email_no_body`: the broadcast has no subject yet, or no message.',
          '`broadcast_empty`: nobody is subscribed to the audience.',
          '`broadcast_past`: `scheduledAt` is not in the future.',
          '`email_limit`: on a plan that stops at its limit, the audience is larger than what it has left this month. A broadcast that runs out while it sends waits until there is room again.',
          '`broadcast_sent`: it has already been sent, so it cannot be sent or changed again.',
        ),
      ],
    },
    {
      id: 'unsubscribe',
      title: 'Unsubscribing',
      blocks: [
        docsText(
          'The unsubscribe link opens a page of yours on the API, where the reader confirms. The contact then becomes `unsubscribed` and gets no more broadcasts.',
        ),
        docsText('Choose a step to see what the reader sees.'),
        docsWalkthrough(
          'What a reader sees after the unsubscribe link',
          FEATURE_TONES.GREEN,
          {
            id: 'ask',
            title: 'The page asks first',
            text: `The link opens a page that asks before anything changes, because mail scanners open every link in a message. ${DASHBOARD_UNSUBSCRIBE_LABEL} confirms.`,
            scene: DOCS_SCENES.UNSUBSCRIBE_ASK,
            mark: DOCS_SCENE_MARKS.UNSUBSCRIBE_CONFIRM,
          },
          {
            id: 'done',
            title: 'The reader is out',
            text: 'The contact is unsubscribed and gets no more broadcasts. The page shows the title and the message the workspace set under Settings, Unsubscribe page.',
            scene: DOCS_SCENES.UNSUBSCRIBE_DONE,
            mark: DOCS_SCENE_MARKS.UNSUBSCRIBE_DONE,
          },
          {
            id: 'reason',
            title: 'The page asks why',
            text: `The reader may pick a reason. ${DASHBOARD_UNSUBSCRIBE_REASON_SEND} keeps it on the contact as \`unsubscribeReason\`: ${DOCS_UNSUBSCRIBE_REASONS}. A reader who answers nothing, and one who leaves from a mail app or through the API, has \`null\`.`,
            scene: DOCS_SCENES.UNSUBSCRIBE_DONE,
            mark: DOCS_SCENE_MARKS.UNSUBSCRIBE_REASON,
          },
          {
            id: 'again',
            title: 'And lets the reader come back',
            text: `${DASHBOARD_UNSUBSCRIBE_PAGE.button} subscribes the contact again: an automation that starts on \`contact.subscribed\` runs, and webhooks get \`contact.updated\`. Their topics stay as they were, the reason is cleared, and the page offers ${DASHBOARD_UNSUBSCRIBE_LABEL} once more.`,
            scene: DOCS_SCENES.UNSUBSCRIBE_DONE,
            mark: DOCS_SCENE_MARKS.UNSUBSCRIBE_AGAIN,
          },
          {
            id: 'topics',
            title: 'With topics, the reader chooses',
            text: `Once the workspace has topics, the page lists them instead, each with a tick: the public ones, the one the mail was sent on and the ones the reader chose before. ${DASHBOARD_PREFERENCES_SAVE} keeps what is ticked.`,
            scene: DOCS_SCENES.UNSUBSCRIBE_TOPICS,
            mark: DOCS_SCENE_MARKS.UNSUBSCRIBE_TOPICS,
          },
          {
            id: 'all',
            title: 'Or leaves everything',
            text: `${DASHBOARD_PREFERENCES_ALL} unsubscribes the contact from every broadcast, as the page without topics does.`,
            scene: DOCS_SCENES.UNSUBSCRIBE_TOPICS,
            mark: DOCS_SCENE_MARKS.UNSUBSCRIBE_ALL,
          },
        ),
        docsText(
          'Every page behind the link shows the picture and the name of the workspace at the top while `showLogo` is on, paints its buttons in `accent`, and ends with "Sent by" and the name of the workspace. The page after unsubscribing has the `title` and the `message`, asks for a reason while `askReason` is on, and has a button with the words of `button` unless it is empty. `workspace.get` shows them as `unsubscribePage`, and `workspace.update` changes them.',
        ),
        docsExample('workspace.update'),
        docsText('To change the page, the body of that request holds every field of it:'),
        docsCode(DOCS_JSON, DOCS_UNSUBSCRIBE_PAGE_BODY),
      ],
    },
  ],
}

export const DOCS_PAGE_SUPPRESSIONS: DocsPage = {
  slug: 'suppressions',
  title: 'Suppressions',
  lede: 'The suppression list holds the addresses nothing is sent to. It protects the people on it, and your reputation as a sender.',
  sections: [
    {
      id: 'dashboard',
      title: 'In the dashboard',
      blocks: [
        docsText('Three steps manage the list without code. Choose a step to see its screen.'),
        docsWalkthrough(
          'Suppress an address in the dashboard',
          FEATURE_TONES.GREEN,
          {
            id: 'open',
            title: 'Open Suppressed',
            text: 'Open Emails in the sidebar and choose Suppressed in the filter beside the search. Then press Suppress address or `N`.',
            scene: DOCS_SCENES.SUPPRESSED,
            mark: DOCS_SCENE_MARKS.SUPPRESS_ADDRESS,
          },
          {
            id: 'add',
            title: 'Name the address',
            text: 'Type the address and press Enter. Nothing is sent to it from then on.',
            scene: DOCS_SCENES.SUPPRESSION_ADD,
            mark: DOCS_SCENE_MARKS.CREATE_SUBMIT,
          },
          {
            id: 'remove',
            title: 'Send to it again',
            text: 'Open the menu at the end of the row and choose Remove. An address that complained has no menu, because it stays on the list.',
            scene: DOCS_SCENES.SUPPRESSED_ADDED,
            mark: DOCS_SCENE_MARKS.SUPPRESSED_LIST,
          },
        ),
      ],
    },
    {
      id: 'reasons',
      title: 'Why an address is on it',
      blocks: [
        docsList(
          '`bounce`: mail to the address was refused for good.',
          '`complaint`: the person marked your mail as spam.',
          '`manual`: you put the address there.',
        ),
        docsText(
          'The list belongs to the workspace and is kept by the sending platform. On a server of your own whose workspaces share one platform key, they share one list. An email to an address on it is not sent: it ends `failed`.',
        ),
        docsExample('suppressions.list'),
        docsAnswer('suppressions.list'),
        docsText(
          'This list is read in pages with a cursor: send the `next` of one page as `cursor` to get the page after it. `connected` is `false` when sending is not connected on this server, and the list is then empty.',
        ),
      ],
    },
    {
      id: 'add',
      title: 'Stop sending to an address',
      blocks: [docsExample('suppressions.create')],
    },
    {
      id: 'remove',
      title: 'Send to an address again',
      blocks: [
        docsText(
          'Take the entry off the list by its id. An address that complained stays: its entry has `removable` set to `false`.',
        ),
        docsExample('suppressions.remove'),
      ],
    },
  ],
}

export const DOCS_PAGE_WEBHOOKS: DocsPage = {
  slug: 'webhooks',
  title: 'Webhooks',
  lede: 'A webhook is an address of yours that gets a signed request when something happens to an email, a contact, a topic, a domain, the suppression list or a run.',
  sections: [
    {
      id: 'dashboard',
      title: 'In the dashboard',
      blocks: [
        docsText('Four steps add an endpoint without code. Choose a step to see its screen.'),
        docsWalkthrough(
          'Add a webhook in the dashboard',
          FEATURE_TONES.BLUE,
          {
            id: 'open',
            title: 'Open Webhooks',
            text: 'Open Webhooks in the sidebar, then press Add webhook or `N`.',
            scene: DOCS_SCENES.WEBHOOKS,
            mark: DOCS_SCENE_MARKS.ADD_WEBHOOK,
          },
          {
            id: 'endpoint',
            title: 'Name the endpoint',
            text: 'Give the public `https://` address that takes the POST and choose the events it gets. Then press Enter.',
            scene: DOCS_SCENES.WEBHOOK_ADD,
            mark: DOCS_SCENE_MARKS.CREATE_SUBMIT,
          },
          {
            id: 'secret',
            title: 'Copy the signing secret',
            text: 'The secret that signs every request to this endpoint is shown this once. Store it where your endpoint reads it.',
            scene: DOCS_SCENES.WEBHOOK_SECRET,
            mark: DOCS_SCENE_MARKS.COPY_SECRET,
          },
          {
            id: 'deliveries',
            title: 'Watch the deliveries',
            text: 'Open the menu at the end of the row. Send test event posts one signed sample, and See deliveries lists each delivery with the status your endpoint answered. Redeliver, in the menu of a delivery, posts it again now.',
            scene: DOCS_SCENES.WEBHOOK_DELIVERIES,
            mark: DOCS_SCENE_MARKS.WEBHOOK_DELIVERIES,
          },
        ),
      ],
    },
    {
      id: 'add',
      title: 'Add an endpoint',
      blocks: [
        docsText(
          'Give a public `https://` address that takes a POST, and the events you want. Without `events` the endpoint gets every event. `format` is `native`, which this page describes, or `resend`, the headers, the signature and the body an endpoint built for Resend reads: <resend>Coming from Resend</resend> has more. An IP address, `localhost` and private names are refused with `webhook_url`.',
        ),
        docsText(
          `One event goes to at most ${DASHBOARD_WEBHOOK_TOLD_MAX} endpoints: the newest that asked for it.`,
        ),
        docsExample('webhooks.create'),
        docsText(
          'The answer holds the `secret` that signs every request to this endpoint. It is shown this once, so store it now.',
        ),
        docsAnswer('webhooks.create'),
      ],
    },
    {
      id: 'request',
      title: 'What your endpoint gets',
      blocks: [
        docsText('Each event is one POST with a JSON body and these headers.'),
        docsCode(DOCS_HTTP, DOCS_DELIVERY_HEADERS),
        docsList(
          `\`${DASHBOARD_WEBHOOK_SIGNATURE_HEADER}\`: the time and the signature of the request.`,
          `\`${DASHBOARD_WEBHOOK_EVENT_HEADER}\`: the type of the event.`,
          `\`${DASHBOARD_WEBHOOK_DELIVERY_HEADER}\`: the id of this delivery. It is the same on every retry, so use it to ignore a repeat.`,
        ),
        docsText(
          'The body has the id of the event, its `type`, when it happened, and `data`. For an email event `data` holds the id of the email, its sender, recipients, subject and tags, a `detail`, when it was made, its `templateId` and `broadcastId`, and its `mode`. `email.received` holds the received email instead. For a contact, a topic or a domain event it is the contact, the topic or the domain as `contacts.get`, `topics.get` and `domains.get` answer it, and for a suppression event the entry as `suppressions.list` answers it.',
        ),
        docsCode(DOCS_JSON, JSON.stringify(JSON.parse(DOCS_INDEX.delivery.body), null, 2)),
      ],
    },
    {
      id: 'verify',
      title: 'Check the signature',
      blocks: [
        docsText(
          'Anyone can post to a public address, so check that a request is yours before you trust it. The SDK does it in one call, on the raw body exactly as it arrived.',
        ),
        docsCode(DOCS_TS, DOCS_INDEX.snippets.webhookHandler),
        docsText(
          '`verifyWebhook` returns the event, or throws with the code `invalid_signature`. It also refuses a request older than five minutes, so a captured request cannot be replayed later. `toleranceSeconds` changes that window.',
        ),
        docsText('Without the SDK, check it by hand.'),
        docsSteps(
          `Read \`t\` and \`v1\` from the header, which looks like \`t=1795771800,v1=5bc6d3d5...\`.`,
          'Join `t`, a dot and the raw body: `1795771800.{"id":"evt_10",...}`.',
          'Compute the HMAC-SHA256 of that text with your secret as the key, as lowercase hex.',
          'Compare it with `v1` in constant time, and refuse the request when `t` is more than five minutes away from now.',
        ),
        docsNote(
          `The example request above is real. Signed with the secret \`${DOCS_INDEX.delivery.secret}\`, its body gives exactly the signature shown, so you can test your own check against it.`,
        ),
      ],
    },
    {
      id: 'retries',
      title: 'Answers and retries',
      blocks: [
        docsText(
          `Answer with any \`2xx\` status within ${DOCS_HOOK_TIMEOUT_SECONDS} seconds. Anything else counts as a failure, and so does a redirect: it is not followed.`,
        ),
        docsText(
          `A failed delivery is tried again after ${DOCS_RETRY_WAITS}. After ${DOCS_RETRY_TRIES} tries it is marked \`failed\` and left alone.`,
        ),
        docsText(
          'Every delivery is kept forever, with its state, the status your endpoint answered with, and what went wrong.',
        ),
        docsExample('webhooks.deliveries'),
        docsText(
          'Once a failing endpoint is fixed, you need not wait for the next retry: redeliver the delivery. It posts the same event with the same id now, under a new signature, and counts as one more try. A redelivery that fails is tried again later while the delivery has tries left.',
        ),
        docsExample('webhooks.redeliver'),
      ],
    },
    {
      id: 'test',
      title: 'Try it out',
      blocks: [
        docsText(
          'Post one signed sample event to an endpoint, and get back what the endpoint answered. The sample is the first event the endpoint asked for. For an email event its data is a short sample email, marked as a test.',
        ),
        docsExample('webhooks.test'),
        docsText(
          'To stop an endpoint without losing it, set its `status` to `disabled`. Nothing is kept for it while it is off, and its deliveries waiting for a retry are marked `failed`.',
        ),
        docsExample('webhooks.update'),
      ],
    },
    {
      id: 'people',
      title: 'Contacts and topics',
      blocks: [
        docsText(
          'Seven events follow the people of a workspace and what they choose. Ask for them by name, or make an endpoint without `events` to get every one.',
        ),
        docsList(
          '`contact.created`: a contact is added, by a method, the Resend API of this service, an automation step that adds a person to an audience, or the import of a CSV file in the dashboard, which adds each row on its own.',
          '`contact.updated`: the names, the status, the properties, the unsubscribe reason or the audiences of a contact change. Unsubscribing and subscribing again count, from the API, the page a reader opens or the one-click request of a mail app.',
          '`contact.deleted`: a contact is deleted. `data` is the contact as it last was.',
          '`contact.topics.updated`: what a contact chose for one or more topics changes. `data.topics` holds only those topics, each with its new `subscription`. A choice that is cleared shows the default of the topic.',
          '`topic.created`, `topic.updated` and `topic.deleted`: the topic itself changes.',
          'A write that changes nothing tells nothing, and one that changes both a contact and its topics tells both events.',
          'The import from Resend and deleting an audience change many contacts at once and tell nothing for them.',
          'An endpoint you made before these events existed keeps its list. Add them with `webhooks.update`, or with Change events in the dashboard.',
          "An endpoint in the `resend` format gets them in Resend's own shape: `{ id, audience_id, segment_ids, created_at, updated_at, email, first_name, last_name, unsubscribed }` for a contact, `{ email, topics }` for its choices, and `{ id, name, description, default_subscription, deleted, created_at, updated_at }` for a topic.",
        ),
      ],
    },
    {
      id: 'domains',
      title: 'Domains and the suppression list',
      blocks: [
        docsText(
          'Five more events follow your domains and the addresses nothing is sent to, under the names Resend uses.',
        ),
        docsList(
          '`domain.created` and `domain.deleted`: a domain is added or removed.',
          '`domain.updated`: its status, its records or its tracking change, whether you checked it or the platform did. A check that finds nothing new tells nothing.',
          '`suppression.added`: an address is put on the suppression list, by you or after a bounce or a complaint. The platform keeps the list and says so a moment later.',
          '`suppression.removed`: you take an address off the list, with `suppressions.remove` or in the dashboard. An address that complained cannot be taken off.',
          "In the `resend` format a domain is `{ id, name, status, created_at, region, capabilities, records }`, each record `{ record, name, type, ttl, status, value, priority }`, and an entry of the list `{ id, email, origin, source_id, created_at }`, where `origin` is `bounce`, `complaint` or `manual` and `source_id` is always `null`.",
          "Resend also has `inbox.*` events, for its shared inbox. There is no shared inbox here, so they are not sent.",
        ),
      ],
    },
    {
      id: 'events',
      title: 'Every event',
      blocks: [docsView(DOCS_VIEWS.EVENTS)],
    },
  ],
}

