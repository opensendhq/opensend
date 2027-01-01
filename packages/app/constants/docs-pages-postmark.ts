import { docsList, docsTable, docsText } from '@/constants/docs'
import { DOCS_MOVE_HEADS } from '@/constants/docs-move-heads'
import {
  DOCS_MOVE_ATTACHMENTS,
  DOCS_MOVE_BARE_ADDRESSES,
  DOCS_MOVE_DMARC,
  DOCS_MOVE_DRAFTS,
  DOCS_MOVE_ESCAPED,
  DOCS_MOVE_HEADERS,
  DOCS_MOVE_IMAGES,
  DOCS_MOVE_LANGUAGES,
  DOCS_MOVE_LOGIC,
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
import { DASHBOARD_BATCH_MAX } from '@repo/api/constants/dashboard-emails'

export const DOCS_POSTMARK: string = 'Postmark'

export const DOCS_POSTMARK_LINKS: Record<string, string> = {
  pmSend: 'https://postmarkapp.com/developer/api/email-api',
  pmStreams: 'https://postmarkapp.com/developer/api/message-streams-api',
  pmSuppressions: 'https://postmarkapp.com/developer/api/suppressions-api',
  pmSyntax: 'https://postmarkapp.com/support/article/1077-template-syntax',
  pmLayouts: 'https://postmarkapp.com/support/article/1172-using-postmark-layouts',
  pmWebhooks: 'https://postmarkapp.com/developer/webhooks/webhooks-overview',
  pmInbound: 'https://postmarkapp.com/developer/user-guide/inbound/parse-an-email',
  pmDomain: 'https://postmarkapp.com/support/article/how-do-i-verify-a-domain',
  pmLinks: 'https://postmarkapp.com/developer/user-guide/tracking-links',
  pmEnd: 'https://postmarkapp.com/support/article/1010-how-can-i-cancel-my-account',
}

export const DOCS_PAGE_POSTMARK: DocsPage = {
  ...DOCS_MOVE_HEADS.POSTMARK,
  links: DOCS_POSTMARK_LINKS,
  sections: [
    {
      id: 'moves',
      title: 'What moves, and how',
      blocks: [
        docsTable(
          'What you have at Postmark, what it becomes here and how it gets here',
          ['At Postmark', 'Here', 'How'],
          [
            ['`POST /email`', '`emails.send`', 'One call to change'],
            ['A server', 'A workspace, or one for several servers', 'Made once'],
            [
              'Hard bounces, spam complaints, suppressed addresses',
              'The <suppressions>suppression list</suppressions>',
              '`postmark-suppressions.mjs`',
            ],
            [
              'Broadcast streams',
              '<broadcasts>Topics</broadcasts>, with who left each',
              'The same script',
            ],
            [
              'Templates and layouts',
              '<templates>Templates</templates>, as drafts',
              '`postmark-templates.mjs`',
            ],
            ['Webhooks', 'A <webhooks>webhook endpoint</webhooks>', 'A new address'],
            ['The inbound stream', '<receiving>Received emails</receiving>', 'The `MX` record'],
          ],
        ),
        docsText(
          'Postmark keeps no list of people: those are in your own database. Add them here when you want to send a <broadcasts>broadcast</broadcasts>, with `contacts.create` or from a CSV file.',
        ),
      ],
    },
    {
      id: 'send',
      title: 'Send the same email',
      blocks: [
        ...docsMoveCall(DOCS_POSTMARK, 'postmark-before'),
        docsText(DOCS_MOVE_LANGUAGES),
        docsMoveFields(
          DOCS_POSTMARK,
          'an email',
          ['`From`', '`from`, the same text'],
          ['`To`, `Cc`, `Bcc`, with commas', `${DOCS_MOVE_RECIPIENTS}. Several go in a list`],
          ['`ReplyTo`', DOCS_MOVE_REPLY_TO],
          ['`Subject`, `HtmlBody`, `TextBody`', '`subject`, `html`, `text`'],
          ['`Tag`, `Metadata`', DOCS_MOVE_TAGS],
          ['`Headers`, a list of `Name` and `Value`', DOCS_MOVE_HEADERS],
          ['`Attachments`: `Name`, `Content`, `ContentType`', DOCS_MOVE_ATTACHMENTS],
          ['`ContentID`, such as `cid:logo.png`', '`contentId`, without the `cid:` in front'],
          ['`TemplateId`, `TemplateAlias`', '`template.id`, the id or the alias'],
          ['`TemplateModel`', DOCS_MOVE_VARIABLES],
          ['`MessageStream`, a transactional one', 'Nothing to give'],
          ['`MessageStream`, a broadcast one', '`topicId`, the topic the stream became'],
          ['`TrackOpens`, `TrackLinks`', DOCS_MOVE_TRACKING],
          ['The token `POSTMARK_API_TEST`', DOCS_MOVE_TEST_KEY],
          ['Not at Postmark', DOCS_MOVE_SCHEDULED],
        ),
        docsList(
          DOCS_MOVE_BARE_ADDRESSES,
          `A batch at Postmark takes 500 messages. Here \`emails.batch\` takes ${DASHBOARD_BATCH_MAX}, so split a larger one.`,
          'The bulk call, one content for many people, is a <broadcasts>broadcast</broadcasts> here.',
          'The token of a server goes in `X-Postmark-Server-Token`. A key here goes in `Authorization: Bearer`.',
          'An error is an `error` with a `code` in words, such as `domain_not_verified`, where Postmark has a number in `ErrorCode`. <errors>Errors</errors> has every code.',
          'Give an `idempotencyKey` and a repeated request sends nothing twice. Postmark has no such key.',
        ),
      ],
    },
    docsMoveData(
      DOCS_POSTMARK,
      ['POSTMARK_SERVER_TOKEN=...'],
      'A token belongs to one server at Postmark, so run both scripts once for each server you move.',
    ),
    {
      id: 'suppressions',
      title: 'Bring the suppressions of every stream',
      blocks: [
        docsText(
          'Postmark keeps one list of suppressed addresses for each message stream. The script reads them all and puts each address where it belongs.',
        ),
        docsMoveFile('postmark-suppressions.mjs'),
        docsMoveRun('postmark-suppressions.mjs'),
        docsList(
          'A hard bounce or a spam complaint in any stream goes on the <suppressions>suppression list</suppressions>, and nothing is sent to that address any more.',
          'So does whoever unsubscribed from a transactional stream, or was suppressed there by hand.',
          'A broadcast stream becomes a <broadcasts>topic</broadcasts> with its name. Whoever unsubscribed from it becomes a contact who said no to that topic, and still gets a receipt.',
          'Soft bounces are not suppressed at Postmark, and stay behind.',
        ),
      ],
    },
    {
      id: 'templates',
      title: 'Bring templates with their layouts',
      blocks: [
        docsText(
          'There are no layouts here. The script puts the body of each template into its layout, so one draft holds the whole email.',
        ),
        docsMoveFile('postmark-templates.mjs'),
        docsMoveRun('postmark-templates.mjs'),
        docsText(DOCS_MOVE_DRAFTS),
        docsList(
          DOCS_MOVE_SLOTS,
          `${DOCS_MOVE_LOGIC} The sections of Mustachio, such as \`{{#each items}}\` and \`{{^ coupon}}\`, are among what is printed.`,
          `${DOCS_MOVE_ESCAPED} \`{{{raw}}}\` becomes \`{{raw}}\`, and is printed for a look.`,
          'Postmark skips what has no value. Here the email is refused with `template_variable_missing`, so give the variable a default where it may be missing, an empty one too.',
          'Postmark writes the rules of a `<style>` block onto the elements when it sends. Here the HTML goes out as it is, and some mail apps leave such a block out. Run a template that needs it through an inliner once.',
          'Write `{{unsubscribe_url}}` in place of `{{{ pm:unsubscribe }}}`. Nothing is added to an email that has neither.',
          DOCS_MOVE_IMAGES,
        ),
      ],
    },
    docsMoveWebhooks(
      DOCS_POSTMARK,
      docsMoveEvents(
        DOCS_POSTMARK,
        ['`Delivery`', '`email.delivered`', '`detail` is what the server answered'],
        ['`Bounce`', '`email.bounced`', '`detail` is the reason. A refusal for now is `email.delayed`'],
        ['`SpamComplaint`', '`email.complained`', 'The address goes on the suppression list'],
        ['`Open`', '`email.opened`', 'With open tracking on for the domain'],
        ['`Click`', '`email.clicked`', 'With click tracking on. `detail` is the link'],
        [
          '`SubscriptionChange`, transactional',
          '`suppression.added`, `suppression.removed`',
          '`data` is the entry',
        ],
        [
          '`SubscriptionChange`, broadcast',
          '`contact.topics.updated`',
          '`data.topics` has the new choice',
        ],
        ['The inbound webhook', '`email.received`', '`data` is the received email'],
      ),
      '`RecordType` becomes `type`, and the rest is in `data`.',
      '`MessageID` becomes `data.emailId`, the id `emails.send` answered. The recipients are always in `data.to`.',
      '`Tag` and `Metadata` are both in `data.tags`.',
      'Postmark does not sign its requests, so an endpoint there has a password in its address. Here the signature takes its place.',
    ),
    {
      id: 'receiving',
      title: 'Move received mail',
      blocks: [
        docsText(
          'An inbound stream posts the whole message to you, with every file in it as Base64.',
        ),
        docsText(DOCS_MOVE_RECEIVED),
        docsList(
          'Every address on the domain is taken, so there is no hash to give out. What follows a `+` is part of the address the mail was sent to: read it there.',
          'The text is the whole message. There is no `StrippedTextReply`.',
          `${DOCS_MOVE_MX} Postmark's is \`inbound.postmarkapp.com\`.`,
        ),
      ],
    },
    docsMoveDomain(
      DOCS_POSTMARK,
      docsList(
        'Those of Postmark are a `TXT` whose host ends in `pm._domainkey`, and a `CNAME` at `pm-bounces` or `pm_bounces` that points to `pm.mtasv.net`. An older domain may still have `include:spf.mtasv.net` in a `TXT`.',
        DOCS_MOVE_SPF,
        DOCS_MOVE_DMARC,
        'Tracked links in mail you sent go on working, whatever becomes of the account: Postmark says each one holds the address it leads to.',
      ),
    ),
    {
      id: 'missing',
      title: 'What has no counterpart here',
      blocks: [
        docsList(
          'Broadcast mail on other addresses than receipts. Give it a domain of its own, such as `news.example.com`, to keep the two reputations apart.',
          'Dedicated addresses. A <selfHosting>server of your own</selfHosting> can send from its own address.',
          'Pushing templates from one server to another, and a list of network addresses that may use a token.',
          'DMARC reports. The <toolDmarcReportViewer>DMARC report viewer</toolDmarcReportViewer> reads the files you get, one at a time or many together.',
          'SMTP on our cloud. Mail goes over the API, and <smtp>a server of your own</smtp> takes SMTP too.',
          DOCS_MOVE_SERVER,
          'The history. Messages and statistics stay at Postmark.',
        ),
      ],
    },
    docsMoveOrder(
      'Add the domain here and publish its records.',
      'Run `postmark-suppressions.mjs`, then `postmark-templates.mjs`, once for each server.',
      'Look through the drafts and publish them.',
      'Try your code with a test key, then switch one kind of mail and watch it for a day or two.',
      'Switch the rest, and run the suppressions again for whoever left in between.',
      'Move the `MX` record if you receive mail.',
      'Take out what you want to keep before you close the account. Closing it removes every message and record at once.',
    ),
    docsMoveSources(
      DOCS_POSTMARK,
      '<pmSend>Email API</pmSend>: the fields of an email.',
      '<pmStreams>Message streams</pmStreams>, and <pmSuppressions>their suppressions</pmSuppressions>.',
      '<pmSyntax>Template syntax</pmSyntax> and <pmLayouts>layouts</pmLayouts>.',
      '<pmWebhooks>Webhooks</pmWebhooks>.',
      '<pmInbound>Parse an email</pmInbound>.',
      '<pmDomain>Verify a domain</pmDomain>.',
      '<pmLinks>Tracking links</pmLinks>.',
      '<pmEnd>Cancel an account</pmEnd>.',
    ),
  ],
}
