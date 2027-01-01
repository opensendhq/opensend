import { docsList, docsSteps, docsTable, docsText } from '@/constants/docs'
import { DOCS_MOVE_HEADS } from '@/constants/docs-move-heads'
import {
  DOCS_MOVE_ATTACHMENTS,
  DOCS_MOVE_BARE_ADDRESSES,
  DOCS_MOVE_BATCH,
  DOCS_MOVE_CANCEL,
  DOCS_MOVE_DMARC,
  DOCS_MOVE_DRAFTS,
  DOCS_MOVE_ESCAPED,
  DOCS_MOVE_FROM,
  DOCS_MOVE_HEADERS,
  DOCS_MOVE_IMAGES,
  DOCS_MOVE_INLINE,
  DOCS_MOVE_LANGUAGES,
  DOCS_MOVE_LOGIC,
  DOCS_MOVE_MX,
  DOCS_MOVE_RECEIVED,
  DOCS_MOVE_RECIPIENTS,
  DOCS_MOVE_REPLY_TO,
  DOCS_MOVE_SCHEDULED,
  DOCS_MOVE_SERVER,
  DOCS_MOVE_SLOTS,
  DOCS_MOVE_TAGS,
  DOCS_MOVE_TEST_KEY,
  DOCS_MOVE_TRACKING,
  DOCS_MOVE_VARIABLES,
  docsMoveCall,
  docsMoveData,
  docsMoveDomain,
  docsMoveEvents,
  docsMoveFields,
  docsMoveFile,
  docsMoveOrder,
  docsMoveRun,
  docsMoveSources,
  docsMoveWebhooks,
} from '@/constants/docs-moves'
import type { DocsPage } from '@/types/interfaces/docs'
import { DASHBOARD_WEBHOOK_DELIVERY_HEADER } from '@repo/api/constants/dashboard-webhooks'

export const DOCS_SENDGRID: string = 'SendGrid'

export const DOCS_SENDGRID_LINKS: Record<string, string> = {
  sgSend: 'https://www.twilio.com/docs/sendgrid/api-reference/mail-send/mail-send',
  sgCancel:
    'https://www.twilio.com/docs/sendgrid/for-developers/sending-email/stopping-a-scheduled-send',
  sgHandlebars:
    'https://www.twilio.com/docs/sendgrid/for-developers/sending-email/using-handlebars',
  sgSuppressions: 'https://www.twilio.com/docs/sendgrid/ui/sending-email/index-suppressions',
  sgContacts:
    'https://www.twilio.com/docs/sendgrid/ui/managing-contacts/create-and-manage-contacts',
  sgEvents: 'https://www.twilio.com/docs/sendgrid/for-developers/tracking-events/event',
  sgSigned:
    'https://www.twilio.com/docs/sendgrid/for-developers/tracking-events/getting-started-event-webhook-security-features',
  sgParse:
    'https://www.twilio.com/docs/sendgrid/for-developers/parsing-email/setting-up-the-inbound-parse-webhook',
  sgDomain:
    'https://www.twilio.com/docs/sendgrid/ui/account-and-settings/how-to-set-up-domain-authentication',
  sgEnd:
    'https://support.sendgrid.com/hc/en-us/articles/4408348952859-Canceling-or-Downgrading-Your-Twilio-SendGrid-Paid-Plan-Subscription',
}

export const DOCS_PAGE_SENDGRID: DocsPage = {
  ...DOCS_MOVE_HEADS.SENDGRID,
  links: DOCS_SENDGRID_LINKS,
  sections: [
    {
      id: 'moves',
      title: 'What moves, and how',
      blocks: [
        docsTable(
          'What you have at SendGrid, what it becomes here and how it gets here',
          ['At SendGrid', 'Here', 'How'],
          [
            ['`POST /v3/mail/send`', '`emails.send`', 'One call to change'],
            [
              'Bounces, invalid emails, spam reports, global unsubscribes',
              'The <suppressions>suppression list</suppressions>',
              '`sendgrid-suppressions.mjs`',
            ],
            [
              'Unsubscribe groups',
              '<broadcasts>Topics</broadcasts>, with who left each',
              '`sendgrid-groups.mjs`',
            ],
            [
              'Dynamic templates',
              '<templates>Templates</templates>, as drafts',
              '`sendgrid-templates.mjs`',
            ],
            [
              'Contacts, lists and custom fields',
              'Contacts, audiences and properties',
              'A CSV file you export and import',
            ],
            ['Single Sends', '<broadcasts>Broadcasts</broadcasts>', 'Written again'],
            ['Automations', '<automations>Automations</automations>', 'Built again'],
            ['Event Webhook', 'A <webhooks>webhook endpoint</webhooks>', 'A new address'],
            ['Inbound Parse', '<receiving>Received emails</receiving>', 'The `MX` record'],
          ],
        ),
      ],
    },
    {
      id: 'send',
      title: 'Send the same email',
      blocks: [
        ...docsMoveCall(DOCS_SENDGRID, 'sendgrid-before'),
        docsText(DOCS_MOVE_LANGUAGES),
        docsMoveFields(
          DOCS_SENDGRID,
          'mail/send',
          ['One object of `personalizations`', DOCS_MOVE_BATCH],
          ['`personalizations[].to`, `cc`, `bcc`', DOCS_MOVE_RECIPIENTS],
          ['`from`', DOCS_MOVE_FROM],
          ['`reply_to`, `reply_to_list`', DOCS_MOVE_REPLY_TO],
          ['`content` of `text/html` and `text/plain`', '`html` and `text`'],
          ['`attachments`: `content`, `filename`, `type`', DOCS_MOVE_ATTACHMENTS],
          ['`content_id` with `disposition: inline`', DOCS_MOVE_INLINE],
          ['`headers`', DOCS_MOVE_HEADERS],
          ['`categories`, `custom_args`', DOCS_MOVE_TAGS],
          ['`template_id`', '`template.id`, the id or the alias'],
          ['`dynamic_template_data`', DOCS_MOVE_VARIABLES],
          ['`send_at`', DOCS_MOVE_SCHEDULED],
          ['`batch_id` and `scheduled_sends`', DOCS_MOVE_CANCEL],
          ['`asm.group_id`', '`topicId`, the topic the group became'],
          ['`tracking_settings`', DOCS_MOVE_TRACKING],
          ['`mail_settings.sandbox_mode`', DOCS_MOVE_TEST_KEY],
        ),
        docsList(
          DOCS_MOVE_BARE_ADDRESSES,
          'SendGrid answers `202` without a body, and the id is in the `X-Message-ID` header. Here the answer is the email, with its `id` and its `status`.',
          'An error is one object, `error`, with a `code` to branch on, where SendGrid has a list, `errors`. <errors>Errors</errors> has every code.',
          'A key goes in the same header, `Authorization: Bearer`.',
        ),
      ],
    },
    docsMoveData(
      DOCS_SENDGRID,
      ['SENDGRID_API_KEY=...'],
      'An account that sends from the EU has another address: write `api.eu.sendgrid.com` in the scripts in place of `api.sendgrid.com`.',
    ),
    {
      id: 'suppressions',
      title: 'Bring the suppressions first',
      blocks: [
        docsText(
          'Bounces, invalid emails, spam reports and global unsubscribes are the addresses SendGrid sends nothing to. They go on the <suppressions>suppression list</suppressions>, and nothing is sent to them here either.',
        ),
        docsMoveFile('sendgrid-suppressions.mjs'),
        docsMoveRun('sendgrid-suppressions.mjs'),
        docsList(
          'Blocks stay behind. They are messages a server refused because of the sender or the content, and SendGrid goes on sending to those addresses too.',
          'SendGrid can be set to purge old bounces. What it purged is not in the list, so such an address may bounce once more, and is then on the list here.',
        ),
      ],
    },
    {
      id: 'groups',
      title: 'Turn unsubscribe groups into topics',
      blocks: [
        docsText(
          'Somebody who left a group still gets your other mail. A group becomes a <broadcasts>topic</broadcasts> with its name and description, and whoever left it a contact who said no to that topic.',
        ),
        docsMoveFile('sendgrid-groups.mjs'),
        docsMoveRun('sendgrid-groups.mjs'),
        docsList(
          'Give the id of the topic as `topicId` where you gave `asm.group_id`. Whoever left is then skipped.',
          'A topic is `opt_in`: people get it until they say no, as with a group.',
          'The page a reader opens to choose is made from your public topics, so there is no preferences page to build.',
        ),
      ],
    },
    {
      id: 'contacts',
      title: 'Bring contacts and lists',
      blocks: [
        docsText('SendGrid has no call that lists every contact, so this part goes through a file.'),
        docsSteps(
          'At SendGrid open Marketing, Contacts, and choose Export in the menu of a list. The file can be downloaded for 12 hours.',
          'Here, make a property for each custom field you want to keep, under Contacts, Properties. A column of the file with the name of a property fills it.',
          'Make an audience for the list, open it, press the three dots and choose Import CSV. It shows what it found in the file before anything is added.',
        ),
        docsList(
          '`email`, `first_name` and `last_name` are read as they are.',
          'SendGrid keeps suppressions apart from contacts, so the file may hold people who unsubscribed. After the first script they are on the suppression list, and nothing reaches them.',
          'Somebody who left a group is a contact already. The import puts them in the audience and leaves what they chose alone.',
        ),
      ],
    },
    {
      id: 'templates',
      title: 'Bring the templates',
      blocks: [
        docsText(
          'The script takes the active version of every dynamic template: its subject, its HTML and its plain text.',
        ),
        docsMoveFile('sendgrid-templates.mjs'),
        docsMoveRun('sendgrid-templates.mjs'),
        docsText(DOCS_MOVE_DRAFTS),
        docsList(
          DOCS_MOVE_SLOTS,
          '`{{insert name "default=Customer"}}` becomes `{{name}}` with the default `Customer`.',
          DOCS_MOVE_LOGIC,
          `${DOCS_MOVE_ESCAPED} \`{{{raw}}}\` becomes \`{{raw}}\`, and is printed for a look.`,
          'SendGrid leaves a missing value empty. Here the email is refused with `template_variable_missing`, so give the variable a default where it may be missing, an empty one too.',
          'Write `{{unsubscribe_url}}` where the draft has `{{unsubscribe}}` or `{{unsubscribe_preferences}}`.',
          DOCS_MOVE_IMAGES,
          'Legacy templates, whose id does not start with `d-`, and the designs of Marketing Campaigns are not read. Paste their HTML into a new template.',
        ),
      ],
    },
    docsMoveWebhooks(
      DOCS_SENDGRID,
      docsMoveEvents(
        DOCS_SENDGRID,
        ['`processed`', '`email.sent`', 'The email left for the receiving server'],
        ['`delivered`', '`email.delivered`', '`detail` is what the server answered'],
        ['`deferred`', '`email.delayed`', 'It is tried again'],
        ['`bounce`', '`email.bounced`', '`detail` is the reason'],
        ['`dropped`', '`email.failed`', '`detail` says why, such as a suppressed address'],
        ['`open`', '`email.opened`', 'With open tracking on for the domain'],
        ['`click`', '`email.clicked`', 'With click tracking on. `detail` is the link'],
        ['`spamreport`', '`email.complained`', 'The address goes on the suppression list'],
        ['`unsubscribe`', '`contact.updated`', '`data.status` is `unsubscribed`'],
        [
          '`group_unsubscribe`, `group_resubscribe`',
          '`contact.topics.updated`',
          '`data.topics` has the new choice',
        ],
      ),
      'SendGrid posts a list of events. Here a request carries one, as an object with `id`, `type`, `createdAt` and `data`.',
      `\`sg_message_id\` becomes \`data.emailId\`, the id \`emails.send\` answered. \`sg_event_id\` becomes the \`${DASHBOARD_WEBHOOK_DELIVERY_HEADER}\` header.`,
      'Custom arguments are keys of the event at SendGrid. Here the tags of the email are in `data.tags`.',
      'SendGrid signs with a key pair and gives you the public half. Here an endpoint has one secret.',
    ),
    {
      id: 'receiving',
      title: 'Move received mail',
      blocks: [
        docsText(
          'Inbound Parse posts each message to you as a form, with its files in it, and keeps nothing.',
        ),
        docsText(DOCS_MOVE_RECEIVED),
        docsText(`${DOCS_MOVE_MX} It names \`mx.sendgrid.net\` today.`),
      ],
    },
    docsMoveDomain(
      DOCS_SENDGRID,
      docsText(
        'Those of SendGrid are the `CNAME` records at `em1234`, `s1._domainkey` and `s2._domainkey`, unless you chose other names, and two more if you branded your links. SendGrid does not say what a branded link in an old email does once its record is gone, so leave those two in place for as long as old mail matters.',
      ),
      docsText(DOCS_MOVE_DMARC),
    ),
    {
      id: 'missing',
      title: 'What has no counterpart here',
      blocks: [
        docsList(
          'Subusers. Make a workspace for each customer or brand, with its own domains, people, keys and plan.',
          'IP pools and dedicated addresses. A <selfHosting>server of your own</selfHosting> can send from its own address.',
          'SMTP on our cloud. Mail goes over the API, and <selfHostingSmtp>a server of your own</selfHostingSmtp> takes SMTP too.',
          DOCS_MOVE_SERVER,
          'A/B tests of a Single Send, signup forms, address validation, inbox previews and the engagement score.',
          'The history. Opens, clicks and statistics stay at SendGrid.',
        ),
      ],
    },
    docsMoveOrder(
      'Add the domain here and publish its records.',
      'Run `sendgrid-suppressions.mjs`, then `sendgrid-groups.mjs`, then `sendgrid-templates.mjs`.',
      'Import the contacts, look through the drafts and publish them.',
      'Try your code with a test key, then switch one kind of mail and watch it for a day or two.',
      'Switch the rest, and run the first two scripts again for whoever left in between.',
      'Move the `MX` record if you receive mail.',
      'Export what you still want before the plan ends. A paid plan runs to the end of its month, and the data of Marketing Campaigns cannot be reached after that, not over the API either.',
    ),
    docsMoveSources(
      DOCS_SENDGRID,
      '<sgSend>Mail Send</sgSend>: the fields of an email and its limits.',
      '<sgCancel>Canceling a scheduled send</sgCancel>.',
      '<sgHandlebars>Using Handlebars</sgHandlebars>: what a dynamic template may hold.',
      '<sgSuppressions>Suppressions</sgSuppressions>: which lists hold mail back.',
      '<sgContacts>Create and manage contacts</sgContacts>: the export.',
      '<sgEvents>Event Webhook reference</sgEvents>, and <sgSigned>how it is signed</sgSigned>.',
      '<sgParse>Inbound Parse</sgParse>.',
      '<sgDomain>Domain authentication</sgDomain>.',
      '<sgEnd>Canceling a paid plan</sgEnd>.',
    ),
  ],
}
