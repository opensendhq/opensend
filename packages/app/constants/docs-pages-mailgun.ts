import { DOCS_BASH, docsCode, docsList, docsTable, docsText } from '@/constants/docs'
import { DOCS_MOVE_HEADS } from '@/constants/docs-move-heads'
import {
  DOCS_MOVE_ATTACHMENTS,
  DOCS_MOVE_BARE_ADDRESSES,
  DOCS_MOVE_BATCH,
  DOCS_MOVE_CANCEL,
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
  DOCS_MOVE_SLOTS,
  DOCS_MOVE_SPF,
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

export const DOCS_MAILGUN: string = 'Mailgun'

export const DOCS_MAILGUN_LINKS: Record<string, string> = {
  mgSend:
    'https://documentation.mailgun.com/docs/mailgun/api-reference/send/mailgun/messages/post-v3--domain-name--messages',
  mgBatch:
    'https://documentation.mailgun.com/docs/mailgun/user-manual/sending-messages/batch-sending',
  mgSuppressions:
    'https://documentation.mailgun.com/docs/mailgun/api-reference/send/mailgun/unsubscribe/get-v3--domainid--unsubscribes',
  mgLists:
    'https://documentation.mailgun.com/docs/mailgun/api-reference/send/mailgun/mailing-lists/get-lists-string:list_address-members',
  mgTemplates:
    'https://documentation.mailgun.com/docs/mailgun/api-reference/send/mailgun/domain-templates/get-v3--domain-name--templates--template-name-',
  mgWebhooks: 'https://documentation.mailgun.com/docs/mailgun/user-manual/webhooks/webhook-payloads',
}

export const DOCS_PAGE_MAILGUN: DocsPage = {
  ...DOCS_MOVE_HEADS.MAILGUN,
  links: DOCS_MAILGUN_LINKS,
  sections: [
    {
      id: 'moves',
      title: 'What moves, and how',
      blocks: [
        docsTable(
          'What you have at Mailgun, what it becomes here and how it gets here',
          ['At Mailgun', 'Here', 'How'],
          [
            ['`POST /v3/<domain>/messages`', '`emails.send`', 'One call to change'],
            [
              'Bounces, complaints, unsubscribes',
              'The <suppressions>suppression list</suppressions>',
              '`mailgun-suppressions.mjs`',
            ],
            [
              'Unsubscribes from one tag',
              '<broadcasts>Topics</broadcasts>, with who left each',
              'The same script',
            ],
            [
              'Mailing lists and their members',
              'Audiences, contacts and properties',
              '`mailgun-lists.mjs`',
            ],
            [
              'Templates',
              '<templates>Templates</templates>, as drafts',
              '`mailgun-templates.mjs`',
            ],
            ['Webhooks', 'A <webhooks>webhook endpoint</webhooks>', 'A new address'],
            ['Routes', '<receiving>Received emails</receiving>', 'The `MX` record'],
          ],
        ),
      ],
    },
    {
      id: 'send',
      title: 'Send the same email',
      blocks: [
        ...docsMoveCall(DOCS_MAILGUN, 'mailgun-before'),
        docsText(DOCS_MOVE_LANGUAGES),
        docsMoveFields(
          DOCS_MAILGUN,
          'a message',
          ['`from`', DOCS_MOVE_FROM],
          ['`to`, `cc`, `bcc`', DOCS_MOVE_RECIPIENTS],
          ['One recipient of `recipient-variables`', DOCS_MOVE_BATCH],
          ['`h:Reply-To`', DOCS_MOVE_REPLY_TO],
          ['`subject`, `html`, `text`', 'The same names'],
          ['`attachment`', DOCS_MOVE_ATTACHMENTS],
          ['`inline`', DOCS_MOVE_INLINE],
          ['`h:X-My-Header`', DOCS_MOVE_HEADERS],
          ['`o:tag`, `v:order`', DOCS_MOVE_TAGS],
          ['`template`', '`template.id`, the id or the alias'],
          ['`t:variables`', DOCS_MOVE_VARIABLES],
          ['`o:deliverytime`', DOCS_MOVE_SCHEDULED],
          ['`DELETE /v3/<domain>/envelopes`', DOCS_MOVE_CANCEL],
          ['`o:tracking`, `o:tracking-opens`, `o:tracking-clicks`', DOCS_MOVE_TRACKING],
          ['`o:testmode`', DOCS_MOVE_TEST_KEY],
        ),
        docsList(
          DOCS_MOVE_BARE_ADDRESSES,
          'Mailgun takes a form, and this API takes JSON. A file goes in as Base64 text, or as an address it is fetched from.',
          'The domain is in the path of the call at Mailgun. Here it is what follows the `@` in `from`, and one call serves every domain.',
          'The key is no longer the password of the user `api`: it goes in the header `Authorization: Bearer`.',
          'The `id` in the answer is an id of this API, such as `em_4c1d7be29f03`, and no Message-ID in angle brackets.',
          'At Mailgun only everything that waits for a domain can be cancelled. Here one email can.',
        ),
      ],
    },
    docsMoveData(
      DOCS_MAILGUN,
      ['MAILGUN_API_KEY=...', 'MAILGUN_DOMAIN=mail.example.com'],
      'Suppressions and templates belong to a domain at Mailgun, so run those two scripts once for each, with its name in `MAILGUN_DOMAIN`.',
      'A domain in the EU has another address: write `api.eu.mailgun.net` in the scripts in place of `api.mailgun.net`.',
    ),
    {
      id: 'suppressions',
      title: 'Bring the suppressions first',
      blocks: [
        docsText(
          'Bounces and complaints go on the <suppressions>suppression list</suppressions>, and nothing is sent to those addresses any more. An unsubscribe says what it is for: `*` is the whole domain, and anything else is a tag. Whoever left one tag becomes a contact who said no to a <broadcasts>topic</broadcasts> with the name of that tag.',
        ),
        docsMoveFile('mailgun-suppressions.mjs'),
        docsMoveRun('mailgun-suppressions.mjs'),
        docsText(
          'The list here is one for the whole workspace, not one for each domain. If a domain only sends one kind of mail, such as product news, give it a name. Whoever left that domain then says no to that topic, and still gets a receipt from another one:',
        ),
        docsCode(
          DOCS_BASH,
          "MAILGUN_DOMAIN=news.example.com node mailgun-suppressions.mjs 'Product news'",
        ),
        docsList(
          'Give the id of the topic as `topicId` when you send that mail. Whoever left is then skipped.',
          'Soft bounces, such as a full mailbox, are not on the list at Mailgun and stay behind.',
        ),
      ],
    },
    {
      id: 'lists',
      title: 'Turn mailing lists into audiences',
      blocks: [
        docsText(
          'Each list becomes an audience with its name, and each member who is subscribed a contact in it. The `vars` of a member become properties: text, numbers, and yes or no.',
        ),
        docsMoveFile('mailgun-lists.mjs'),
        docsMoveRun('mailgun-lists.mjs'),
        docsList(
          'Members who unsubscribed from a list are left out. A contact here is in an audience or not.',
          'The first word of `name` becomes `firstName`, and the rest `lastName`.',
          'At Mailgun one message to the address of a list reaches every member. Here a <broadcasts>broadcast</broadcasts> to the audience does, and `%recipient.name%` is written `{{first_name}}`.',
        ),
      ],
    },
    {
      id: 'templates',
      title: 'Bring the templates',
      blocks: [
        docsText('The script takes the active version of every template of the domain.'),
        docsMoveFile('mailgun-templates.mjs'),
        docsMoveRun('mailgun-templates.mjs'),
        docsText(DOCS_MOVE_DRAFTS),
        docsList(
          DOCS_MOVE_SLOTS,
          DOCS_MOVE_LOGIC,
          DOCS_MOVE_ESCAPED,
          DOCS_MOVE_MISSING_VALUE,
          'The subject comes along when the template has one in its headers. Otherwise it is empty: write it in the draft, or give `subject` with each email.',
          'Write `{{unsubscribe_url}}` in place of `%unsubscribe_url%`.',
          DOCS_MOVE_IMAGES,
          'For the templates of the account, put `https://api.mailgun.net/v4/templates` in `home`.',
        ),
      ],
    },
    docsMoveWebhooks(
      DOCS_MAILGUN,
      docsMoveEvents(
        DOCS_MAILGUN,
        ['`accepted`', '`email.sent`', 'The email left for the receiving server'],
        ['`delivered`', '`email.delivered`', '`detail` is what the server answered'],
        ['`failed`, `severity` is `temporary`', '`email.delayed`', 'It is tried again'],
        ['`failed`, `severity` is `permanent`', '`email.bounced`', '`detail` is the reason'],
        [
          '`failed`, `reason` starts with `suppress-`',
          '`email.failed`',
          'Nothing was sent, because the address is suppressed',
        ],
        ['`opened`', '`email.opened`', 'With open tracking on for the domain'],
        ['`clicked`', '`email.clicked`', 'With click tracking on. `detail` is the link'],
        ['`complained`', '`email.complained`', 'The address goes on the suppression list'],
        [
          '`unsubscribed`',
          '`contact.updated`, `contact.topics.updated`',
          'From all marketing, or from one topic',
        ],
      ),
      'Mailgun puts the event under `event-data`, beside `signature`. Here `type` names it and `data` holds the rest.',
      '`message.headers.message-id` becomes `data.emailId`, the id `emails.send` answered.',
      'Tags and `user-variables` are both in `data.tags`.',
      'Mailgun has one signing key for the whole account and signs a time and a token. Here each endpoint has a secret of its own, and the signature covers the body.',
    ),
    {
      id: 'receiving',
      title: 'Move the routes',
      blocks: [
        docsText('A route at Mailgun matches a message and posts it, stores it or forwards it.'),
        docsText(DOCS_MOVE_RECEIVED),
        docsList(
          'What a filter such as `match_recipient` chose, your endpoint now chooses from the address the mail was sent to.',
          'Mail is kept until you delete it. At Mailgun a stored message is kept for some days.',
          'No rule forwards mail to another mailbox by itself. Send it on with `emails.send`, or with `threads.forward`, which takes the files along, when the address is one of your <inboxes>inboxes</inboxes>.',
          `${DOCS_MOVE_MX} Mailgun has two, \`mxa.mailgun.org\` and \`mxb.mailgun.org\`.`,
        ),
      ],
    },
    docsMoveDomain(
      DOCS_MAILGUN,
      docsList(
        'Those of Mailgun are a `TXT` with `include:mailgun.org`, its DKIM key as a `TXT` or as two `CNAME` records at `pdk1._domainkey` and `pdk2._domainkey`, two `MX` records, and a `CNAME` at `email` for opens and clicks.',
        DOCS_MOVE_SPF,
        'Links in mail Mailgun sent, the unsubscribe link among them, lead to that `email` host on your domain. Leave its record in place for as long as they matter.',
      ),
    ),
    {
      id: 'missing',
      title: 'What has no counterpart here',
      blocks: [
        docsList(
          'Validating addresses, inbox placement tests, send time optimisation and delivery by time zone.',
          'IP pools and warming up an address. A <selfHosting>server of your own</selfHosting> can send from its own address.',
          'Subaccounts. Make a workspace for each customer or brand, with its own domains, people, keys and plan.',
          'A list as an address its members can write to.',
          'SMTP on our cloud. Mail goes over the API, and <selfHostingSmtp>a server of your own</selfHostingSmtp> takes SMTP too.',
          DOCS_MOVE_SERVER,
          'The history. Logs and statistics stay at Mailgun.',
        ),
      ],
    },
    docsMoveOrder(
      'Add each domain here and publish its records.',
      'For each domain, run `mailgun-suppressions.mjs` and `mailgun-templates.mjs`. Then run `mailgun-lists.mjs` once.',
      'Look through the drafts and publish them.',
      'Try your code with a test key, then switch one kind of mail and watch it for a day or two.',
      'Switch the rest, and run the suppressions and the lists again for whoever left or joined in between.',
      'Move the `MX` records if you receive mail.',
      'Close the account when nothing is sent from there any more.',
    ),
    docsMoveSources(
      DOCS_MAILGUN,
      '<mgSend>Send an email</mgSend>: the fields of a message.',
      '<mgBatch>Batch sending</mgBatch>: recipient variables.',
      '<mgSuppressions>Unsubscribes</mgSuppressions>: tags, and what `*` is.',
      '<mgLists>Members of a mailing list</mgLists>.',
      '<mgTemplates>Read a template</mgTemplates>.',
      '<mgWebhooks>Webhook payloads</mgWebhooks>.',
    ),
  ],
}
