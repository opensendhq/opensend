import { docsList, docsTable, docsText } from '@/constants/docs'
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
  DOCS_MOVE_MISSING_VALUE,
  DOCS_MOVE_MX,
  DOCS_MOVE_RECEIVED,
  DOCS_MOVE_RECIPIENTS,
  DOCS_MOVE_REPLY_TO,
  DOCS_MOVE_SCHEDULED,
  DOCS_MOVE_SERVER,
  DOCS_MOVE_TAGS,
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
import { DASHBOARD_CONTACT_AUDIENCES_MAX } from '@repo/api/constants/dashboard-people'

export const DOCS_MAILCHIMP: string = 'Mailchimp'

export const DOCS_MAILCHIMP_TRANSACTIONAL: string = 'Mailchimp Transactional'

export const DOCS_MAILCHIMP_LINKS: Record<string, string> = {
  mcSend: 'https://mailchimp.com/developer/transactional/api/messages/send',
  mcRejects: 'https://mailchimp.com/developer/transactional/api/rejects/list',
  mcReputation: 'https://mailchimp.com/developer/transactional/docs/reputation-rejections',
  mcTemplates: 'https://mailchimp.com/developer/transactional/docs/templates-dynamic-content',
  mcWebhooks: 'https://mailchimp.com/developer/transactional/docs/webhooks',
  mcDelivery: 'https://mailchimp.com/developer/transactional/docs/authentication-delivery',
  mcMembers: 'https://mailchimp.com/developer/marketing/api/lists/members/list-members',
  mcContacts: 'https://mailchimp.com/help/about-your-contacts/',
  mcTags: 'https://mailchimp.com/help/all-the-merge-tags-cheat-sheet/',
  mcContent: 'https://mailchimp.com/developer/marketing/api/campaigns/get-content',
  mcExport: 'https://mailchimp.com/help/export-back-up-data/',
  mcTerms: 'https://mailchimp.com/legal/additional-terms/',
  mcEnd: 'https://mailchimp.com/help/close-an-account/',
}

export const DOCS_PAGE_MAILCHIMP: DocsPage = {
  ...DOCS_MOVE_HEADS.MAILCHIMP,
  links: DOCS_MAILCHIMP_LINKS,
  sections: [
    {
      id: 'moves',
      title: 'What moves, and how',
      blocks: [
        docsText(
          'Mailchimp is two products with a key each: Mailchimp for newsletters, and Mailchimp Transactional, once called Mandrill, for mail a program sends. Take the parts you use. Both become one workspace here.',
        ),
        docsTable(
          'What you have at Mailchimp, what it becomes here and how it gets here',
          ['At Mailchimp', 'Here', 'How'],
          [
            [
              'An audience, its fields and its tags',
              'Contacts with properties, in audiences',
              '`mailchimp-audience.mjs`',
            ],
            [
              'Campaigns',
              '<broadcasts>Broadcasts</broadcasts>',
              'Written again, or the HTML pasted in',
            ],
            ['Automation flows', '<automations>Automations</automations>', 'Built again'],
            ['Transactional: `messages/send`', '`emails.send`', 'One call to change'],
            [
              'Transactional: the denylist',
              'The <suppressions>suppression list</suppressions>',
              '`mailchimp-rejects.mjs`',
            ],
            [
              'Transactional: templates',
              '<templates>Templates</templates>, as drafts',
              '`mailchimp-templates.mjs`',
            ],
            [
              'Transactional: webhooks and inbound',
              '<webhooks>Webhooks</webhooks> and <receiving>received emails</receiving>',
              'A new address, and the `MX` record',
            ],
          ],
        ),
      ],
    },
    {
      id: 'send',
      title: 'Send the same email',
      blocks: [
        ...docsMoveCall(DOCS_MAILCHIMP_TRANSACTIONAL, 'mailchimp-before'),
        docsText(DOCS_MOVE_LANGUAGES),
        docsMoveFields(
          DOCS_MAILCHIMP_TRANSACTIONAL,
          'messages/send',
          ['`from_email`, `from_name`', DOCS_MOVE_FROM],
          ['`to`, each with a `type`', DOCS_MOVE_RECIPIENTS],
          ['`Reply-To` in `headers`', DOCS_MOVE_REPLY_TO],
          ['Other `headers`', DOCS_MOVE_HEADERS],
          ['`subject`, `html`, `text`', 'The same names'],
          ['`attachments`: `name`, `type`, `content`', DOCS_MOVE_ATTACHMENTS],
          ['`images`', DOCS_MOVE_INLINE],
          ['`tags`, `metadata`', DOCS_MOVE_TAGS],
          ['`template_name` of `send-template`', '`template.id`, the id or the alias'],
          ['`global_merge_vars`', DOCS_MOVE_VARIABLES],
          ['One recipient of `merge_vars`', DOCS_MOVE_BATCH],
          ['`send_at`', DOCS_MOVE_SCHEDULED],
          ['`messages/cancel-scheduled`, `messages/reschedule`', DOCS_MOVE_CANCEL],
          ['`track_opens`, `track_clicks`', DOCS_MOVE_TRACKING],
          ['`subaccount`', 'A workspace with a key of its own'],
        ),
        docsList(
          DOCS_MOVE_BARE_ADDRESSES,
          'Everybody in `to` sees the other addresses. Where `preserve_recipients` was off, send each person an email of their own with `emails.batch`.',
          'The key moves out of the body and into the header `Authorization: Bearer`.',
          'The answer is one email with an `id` and a `status`, where Transactional answers a list with one entry for each recipient.',
          'The HTML goes out as you give it. There is no `inline_css`, so inline the styles before you send.',
        ),
      ],
    },
    docsMoveData(
      DOCS_MAILCHIMP,
      [
        'MAILCHIMP_API_KEY=...',
        'MAILCHIMP_AUDIENCE_ID=...',
        'MAILCHIMP_TRANSACTIONAL_KEY=...',
      ],
      'The first two names are for an audience, and the third is for Transactional. Set only what you use.',
    ),
    {
      id: 'audience',
      title: 'Bring an audience',
      blocks: [
        docsText('One run brings one audience. Set `MAILCHIMP_AUDIENCE_ID` for each you have.'),
        docsMoveFile('mailchimp-audience.mjs'),
        docsMoveRun('mailchimp-audience.mjs'),
        docsTable(
          'What becomes of each kind of contact',
          ['At Mailchimp', 'Here'],
          [
            ['Subscribed', 'A contact who is subscribed'],
            [
              'Unsubscribed',
              'A contact who is unsubscribed: no broadcasts and no mail on a topic, but receipts still arrive',
            ],
            [
              'Cleaned, which is an address that bounced',
              'An entry of the <suppressions>suppression list</suppressions>',
            ],
            [
              'Non-subscribed, pending, archived',
              'Nothing. They did not say yes to marketing, or you took them out',
            ],
          ],
        ),
        docsList(
          `The audience and every tag become an audience here, up to ${DASHBOARD_CONTACT_AUDIENCES_MAX} for one person.`,
          '`FNAME` and `LNAME` become the names. Other fields become properties when they hold text or a number, with their name in lower case. An address is left out.',
          'Groups come as ids without names, so they stay behind. Make a <broadcasts>topic</broadcasts> for each kind of mail, and give what people chose with `contacts.update`.',
          'People who unsubscribed count toward the contacts of your plan. Bring them all the same: they are who must not be written to again.',
        ),
      ],
    },
    {
      id: 'campaigns',
      title: 'Campaigns and flows',
      blocks: [
        docsText(
          'The HTML of a campaign is at `GET /3.0/campaigns/{campaign_id}/content`, and the export of the whole account holds that of every regular campaign. Paste what you want to keep into a new <broadcasts>broadcast</broadcasts> or <templates>template</templates>, and write the merge tags as variables:',
        ),
        docsTable(
          'Merge tags and what to write in a broadcast',
          ['At Mailchimp', 'Here'],
          [
            ['`*|FNAME|*`, `*|LNAME|*`', '`{{first_name}}`, `{{last_name}}`'],
            ['`*|EMAIL|*`', '`{{email}}`'],
            ['`*|UNSUB|*`', '`{{unsubscribe_url}}`'],
            ['Any other field, such as `*|PLAN|*`', 'The property, such as `{{plan}}`'],
            ['`*|IF:PLAN|*`', 'Nothing. Send two broadcasts, each to its own audience'],
          ],
        ),
        docsText(
          'Mailchimp has no export for a flow. Open it there, and build it here from the same parts: what starts it, the waits, the conditions and the emails. <automations>Automations</automations> shows how.',
        ),
      ],
    },
    {
      id: 'denylist',
      title: 'Bring the denylist of Transactional',
      blocks: [
        docsText(
          'Transactional keeps a denylist of its own, beside the audience. Hard bounces, spam complaints, unsubscribes and what you added by hand go on the <suppressions>suppression list</suppressions>.',
        ),
        docsMoveFile('mailchimp-rejects.mjs'),
        docsMoveRun('mailchimp-rejects.mjs'),
        docsList(
          'Entries that ran out come too. A hard bounce runs out after seven days there and an unsubscribe after a year, and neither is a reason to write again. An entry here does not run out.',
          'Soft bounces stay behind.',
          'An entry can be about one sender only. It becomes a <broadcasts>topic</broadcasts> with the address of that sender as its name, and a contact who said no to it. Give the topic a better name after the last run.',
          'The call answers 1,000 entries at most, and the script says so when it gets that many. Then choose Export Full Denylist at Mailchimp and give the file to the script on <migrate>Move from another service</migrate>, without its soft bounces.',
        ),
      ],
    },
    {
      id: 'templates',
      title: 'Bring the templates of Transactional',
      blocks: [
        docsText('The script takes the published version of each template, or its draft when it has none.'),
        docsMoveFile('mailchimp-templates.mjs'),
        docsMoveRun('mailchimp-templates.mjs'),
        docsText(DOCS_MOVE_DRAFTS),
        docsList(
          '`*|FNAME|*` becomes `{{FNAME}}`. Give its value under that name, in capitals too.',
          DOCS_MOVE_LOGIC,
          `${DOCS_MOVE_ESCAPED} So what you gave in \`template_content\` for an \`mc:edit\` region has no counterpart: the draft keeps the text the region has in the template.`,
          DOCS_MOVE_MISSING_VALUE,
          DOCS_MOVE_IMAGES,
          'Templates made in the builder of Mailchimp are on another list: write `mctemplates/list` in the script in place of `templates/list`.',
        ),
      ],
    },
    docsMoveWebhooks(
      DOCS_MAILCHIMP_TRANSACTIONAL,
      docsMoveEvents(
        DOCS_MAILCHIMP_TRANSACTIONAL,
        ['`send`', '`email.sent`', 'The email left for the receiving server'],
        ['`delivered`', '`email.delivered`', '`detail` is what the server answered'],
        ['`deferral`, `soft_bounce`', '`email.delayed`', 'Refused for now'],
        ['`hard_bounce`', '`email.bounced`', '`detail` is the reason'],
        ['`reject`', '`email.failed`', 'Nothing was sent. `detail` says why'],
        ['`open`', '`email.opened`', 'With open tracking on for the domain'],
        ['`click`', '`email.clicked`', 'With click tracking on. `detail` is the link'],
        ['`spam`', '`email.complained`', 'The address goes on the suppression list'],
        [
          '`unsub`',
          '`contact.updated`, `contact.topics.updated`',
          'From all marketing, or from one topic',
        ],
        ['`inbound`', '`email.received`', '`data` is the received email'],
      ),
      'Transactional posts a form with one field, `mandrill_events`, that holds a list. Here the body is JSON and holds one event.',
      '`_id` becomes `data.emailId`, the id `emails.send` answered.',
      '`msg.tags` and `msg.metadata` are both in `data.tags`.',
      'The old signature, `X-Mandrill-Signature`, covers the address of the endpoint and the fields of the form.',
    ),
    {
      id: 'receiving',
      title: 'Move received mail',
      blocks: [
        docsText(DOCS_MOVE_RECEIVED),
        docsText(`${DOCS_MOVE_MX} What a route chose there, your endpoint now chooses itself.`),
      ],
    },
    docsMoveDomain(
      DOCS_MAILCHIMP,
      docsList(
        'Those of Transactional are two `CNAME` records at `mte1._domainkey` and `mte2._domainkey`, and a `TXT` that starts with `mandrill_verify`. Those of Mailchimp are two more `CNAME` records, which its Domains page shows.',
        DOCS_MOVE_DMARC,
      ),
    ),
    {
      id: 'missing',
      title: 'What has no counterpart here',
      blocks: [
        docsList(
          'Signup forms, landing pages, surveys and websites. Your own form calls `contacts.create`.',
          'SMS, WhatsApp and posts on social networks.',
          'A/B and multivariate tests, send time optimisation and delivery by time zone.',
          'The rules engine of Transactional and its dedicated addresses. A <selfHosting>server of your own</selfHosting> can send from its own address.',
          'SMTP on our cloud. Mail goes over the API, and <selfHostingSmtp>a server of your own</selfHostingSmtp> takes SMTP too.',
          DOCS_MOVE_SERVER,
          'The history. Reports, opens and clicks stay at Mailchimp.',
        ),
      ],
    },
    docsMoveOrder(
      'Add the domain here and publish its records.',
      'Run `mailchimp-rejects.mjs`, then `mailchimp-audience.mjs`, then `mailchimp-templates.mjs`.',
      'Look through the drafts and publish them. Build your flows, and switch each on once the people are over.',
      'Try your code with a test key, then switch one kind of mail and watch it for a day or two.',
      'Send the next newsletter from here. Run the first two scripts again right before it.',
      'Leave the Mailchimp plan as it is until your code has moved. Transactional stops at once when that plan is paused, closed or lowered to Essentials or Free.',
      'Export the account before you delete it: that is final, and takes audiences, campaigns and reports with it. An unsubscribe link in an old email stops working once its audience is deleted, so wait until those emails are old.',
    ),
    docsMoveSources(
      DOCS_MAILCHIMP,
      '<mcSend>Send a message</mcSend>: the fields and limits of Transactional.',
      '<mcRejects>The denylist</mcRejects>, and <mcReputation>how long an entry lasts</mcReputation>.',
      '<mcTemplates>Templates and dynamic content</mcTemplates>.',
      '<mcWebhooks>Webhooks</mcWebhooks>, and <mcDelivery>the records of a domain</mcDelivery>.',
      '<mcMembers>The members of an audience</mcMembers>, and <mcContacts>what each status means</mcContacts>.',
      '<mcTags>Merge tags</mcTags>, and <mcContent>the HTML of a campaign</mcContent>.',
      '<mcExport>Export an account</mcExport>.',
      '<mcTerms>When Transactional ends</mcTerms>, and <mcEnd>closing an account</mcEnd>.',
    ),
  ],
}
