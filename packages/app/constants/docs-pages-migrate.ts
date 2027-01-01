import { DOCS_BASH, docsCode, docsList, docsSteps, docsTable, docsText } from '@/constants/docs'
import { DOCS_HEADS } from '@/constants/docs-heads'
import {
  DOCS_MOVE_AGAIN,
  DOCS_MOVE_AUTOMATIONS,
  DOCS_MOVE_BARE_ADDRESSES,
  DOCS_MOVE_DMARC,
  DOCS_MOVE_FILE_RUN,
  DOCS_MOVE_LEFT_OUT,
  DOCS_MOVE_PACE,
  DOCS_MOVE_SERVER,
  DOCS_MOVE_SHARED_FILE,
  docsMoveFile,
  docsMoveInstall,
} from '@/constants/docs-moves'
import { DOCS_CLI_BIN } from '@/constants/docs-snippets'
import type { DocsPage } from '@/types/interfaces/docs'
import { DASHBOARD_TOPICS_MAX } from '@repo/api/constants/dashboard-people'

export const DOCS_PAGE_MIGRATE: DocsPage = {
  ...DOCS_HEADS.MIGRATE,
  sections: [
    {
      id: 'guides',
      title: 'Is there a guide for yours?',
      blocks: [
        docsText('These know the calls, the lists and the records of the service you leave:'),
        docsList(
          '<resend>Resend</resend>: its SDKs, its keys and its webhooks go on working, and one request brings the account over.',
          '<sendgrid>SendGrid</sendgrid>: suppressions, unsubscribe groups and dynamic templates.',
          '<mailgun>Mailgun</mailgun>: the suppressions of each domain, mailing lists and templates.',
          '<postmark>Postmark</postmark>: the suppressions of every message stream, and templates with their layouts.',
          '<mailchimp>Mailchimp</mailchimp>: an audience with its tags, and Mailchimp Transactional.',
          '<customerIo>Customer.io</customerIo>: people with their topics, transactional messages, and identify and track.',
        ),
        docsText('For any other service, this page is enough.'),
      ],
    },
    {
      id: 'bring',
      title: 'What to bring',
      blocks: [
        docsTable(
          'What a move brings, and how',
          ['What you have there', 'What it becomes here', 'How'],
          [
            [
              'Addresses that bounced, complained or must get nothing',
              'The <suppressions>suppression list</suppressions>',
              'The script for a CSV file, below',
            ],
            [
              'People and lists',
              'Contacts in <broadcasts>audiences</broadcasts>',
              'Import CSV, in the dashboard',
            ],
            [
              'Kinds of mail a reader can leave',
              `<broadcasts>Topics</broadcasts>, up to ${DASHBOARD_TOPICS_MAX}`,
              '`topics.create`, then what each contact chose',
            ],
            [
              'Templates',
              '<templates>Templates</templates>, with `{{name}}` for a value',
              'Paste the HTML in the editor, or `templates.create`',
            ],
            ['Drip campaigns', '<automations>Automations</automations>', 'Built again'],
            [
              'An address your team answers, such as `support@`',
              'An <inboxes>inbox</inboxes>',
              'At the same address, with your mailbox forwarded to it, or on a subdomain',
            ],
            ['Webhooks', 'An <webhooks>endpoint</webhooks> with a secret of its own', 'Added again'],
            ['Opens, clicks and history', 'Nothing', 'It stays where it was sent from'],
          ],
        ),
        docsText(
          'The suppression list comes first and matters most. An address that bounced for good bounces again, and somebody who marked your mail as spam does it again. Both hurt the domain you are moving.',
        ),
        docsText(DOCS_MOVE_SERVER),
      ],
    },
    {
      id: 'left',
      title: 'Who said no, and to what',
      blocks: [
        docsText(
          'Services keep two different answers under names that look alike. Keep them apart when you bring them over.',
        ),
        docsList(
          'Somebody who wants no mail from you at all goes on the suppression list. Nothing is sent to them any more, not even a password reset.',
          'Somebody who left your newsletter still needs a receipt. Make them a contact with `status` set to `unsubscribed`, which stops broadcasts and mail on a topic, or say no to one topic for them with `opt_out`.',
          'Somebody whose mailbox was full, or whose server said to try later, said nothing. Leave them off both.',
        ),
        docsText(
          'One contact that keeps getting everything but the weekly news, with the id of your topic in place of `top_01`:',
        ),
        docsCode(
          DOCS_BASH,
          `${DOCS_CLI_BIN} contacts create --email ada@example.com --topics '{"top_01":"opt_out"}'`,
        ),
      ],
    },
    {
      id: 'file',
      title: 'Suppress the addresses in a file',
      blocks: [
        docsText(
          'Most services let you download bounces, complaints and unsubscribes as a CSV file. Two small files put the addresses of any such file on the list here. They need Node.js 20.3 or later and a live key of this workspace with full access.',
        ),
        docsMoveInstall(),
        docsText(
          'Save the first as `move.mjs`. The guide of each provider uses the same file, for people and templates too.',
        ),
        docsMoveFile(DOCS_MOVE_SHARED_FILE),
        docsText(
          'Save the second beside it. It reads one column, `email` unless you name another, and says which columns it found when that one is not there.',
        ),
        docsMoveFile('suppressions-csv.mjs'),
        docsCode(DOCS_BASH, DOCS_MOVE_FILE_RUN),
        docsList(DOCS_MOVE_AGAIN, DOCS_MOVE_LEFT_OUT, DOCS_MOVE_PACE),
      ],
    },
    {
      id: 'people',
      title: 'Import people from a file',
      blocks: [
        docsSteps(
          'Make the properties you want to keep under Contacts, Properties, such as `plan`. A column of the file with the name of a property fills it.',
          'Open an audience, press the three dots and choose Import CSV.',
          'Pick the file and check what was read from it: the addresses, the names and the properties. Nothing is added until you start.',
        ),
        docsText(
          'Everybody in the file is added as subscribed. Take out who unsubscribed first, or import them and unsubscribe them after with `contacts.update`, by address.',
        ),
        docsText(DOCS_MOVE_AUTOMATIONS),
      ],
    },
    {
      id: 'call',
      title: 'Change the call',
      blocks: [
        docsText(
          'An email is one JSON object with `from`, `to`, `subject` and `html`. <sending>Sending email</sending> has every field, and <quickstarts>Quickstarts</quickstarts> has a page for each language and framework. Three things differ from most services:',
        ),
        docsList(
          DOCS_MOVE_BARE_ADDRESSES,
          '`tags` are names with a value, such as `{ "kind": "receipt" }`. A plain label becomes the value of a name you choose.',
          'A template is sent by its id or its alias, and an email without a value for one of its variables is refused, unless the variable has a default.',
        ),
      ],
    },
    {
      id: 'switch',
      title: 'Switch without a gap',
      blocks: [
        docsSteps(
          'Add the domain under <dashboardDomains>Domains</dashboardDomains> and publish its records beside the ones you have. Mail goes on leaving from the old service.',
          'Bring the suppression list, then the people, then the templates.',
          'Send with a test key. <sandbox>Test emails</sandbox> are simulated, so every program can be tried without writing to anybody.',
          'Move one kind of mail first, such as receipts, and watch what bounces for a day or two.',
          'Move the rest, then bring the suppressions once more for whoever left in between.',
          'Move received mail last: a host has one place its mail goes to, so the `MX` record decides.',
          'Close the old account when the last of its mail is old. Links in that mail, the unsubscribe link among them, lead to the old service.',
        ),
        docsText(DOCS_MOVE_DMARC),
      ],
    },
  ],
}
