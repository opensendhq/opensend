import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import { DOCS_BASH, docsCode, docsList, docsSteps, docsTable, docsText } from '@/constants/docs'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsBounceGuide } from '@/constants/docs-bounces'
import type { DocsPage } from '@/types/interfaces/docs'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'

export const DOCS_PAGE_BOUNCE_SMTP_550_5_1_1: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-550-5-1-1'],
  {
    message: `550 5.1.1 The email account that you tried to reach does not exist.

550 5.1.1 <ada@example.com>: Recipient address rejected: User unknown in
virtual mailbox table`,
    means: [
      docsText(
        'The first line is how Gmail says it, the second how a server with Postfix does. Both have checked the part before the @ against their mailboxes and found nothing. The domain is in order, or nobody would have answered.',
      ),
    ],
    cause: [
      docsText('The numbers around 5.1.1 tell you which part of the address is the trouble:'),
      docsTable(
        'Codes for a wrong address',
        ['Code', 'What is wrong'],
        [
          ['5.1.1', 'The name before the @: a typo, or a mailbox that was deleted.'],
          ['5.1.2', 'The domain after the @: it was not found. Look for gmial.com and the like.'],
          ['5.1.3', 'The form: a space, a quotation mark, a dot at the end, a missing @.'],
          [
            '5.2.1',
            'Nothing in the address. At Gmail the account is inactive, or it gets too much email at the moment.',
          ],
          ['5.1.10 with `nullMX`', 'The domain says in its DNS that it takes no mail at all.'],
        ],
      ),
      docsText('To see whether a domain takes mail, ask for its MX record:'),
      docsCode(DOCS_BASH, 'dig +short MX example.com'),
      docsText(
        'A server name in the answer is what you want to see. The answer `0 .` means that nobody there has a mailbox. No answer at all often means that the domain is misspelled.',
      ),
    ],
    fixes: [
      {
        id: 'one',
        title: 'One email to one person',
        blocks: [
          docsSteps(
            'Read the address in the report letter by letter. That is the one your server really used.',
            'Look for swapped letters and for a wrong ending, such as .con for .com.',
            'Write a new message and type the address in full, without the suggestion of your mail program.',
            'If that fails too, ask the person. Maybe they left the company or closed the account.',
          ),
          docsText(
            'You never wrote to this address? Then somebody put your address on their spam, and the report went to you. If your Sent folder holds nothing you do not know, you can ignore it.',
          ),
        ],
      },
      {
        id: 'list',
        title: 'Many of them after a campaign',
        blocks: [
          docsList(
            'Take every address with a 5.1.x code off the list after the first report. Yahoo asks senders to have a rule for that, and a high share of unknown addresses can get your server refused there.',
            'Check where the addresses came from. A list that somebody typed in, bought or left alone for years has the most dead ones.',
            'Let people confirm their address by a click before you add it. That catches typos at the door.',
          ),
          docsText(
            `${PRODUCT_NAME} keeps dead addresses on a <suppressions>suppression list</suppressions> and sends nothing more to them.`,
          ),
        ],
      },
    ],
    again:
      'No. An address that does not exist today will not exist in an hour, and repeated tries make you look like somebody who is guessing addresses.',
    alike: [
      [
        '`550 5.1.10`',
        'Microsoft 365, <smtp5505110>after it looked in the directory</smtp5505110>.',
      ],
      ['`550 5.4.1`', 'Microsoft 365, <smtp550541>before it accepted the email</smtp550541>.'],
      ['`552 5.2.2`', 'The mailbox exists, but <smtp552522>it is full</smtp552522>.'],
      ['`450 4.1.2`', 'The domain could not be found just now. Your server tries again.'],
      [
        '`554 delivery error: dd`',
        'How Yahoo says that somebody has no account there.',
      ],
    ],
    decoder:
      'Checking a whole folder of reports? The <toolBounceDecoder>decoder</toolBounceDecoder> tells you quickly which ones are about the address.',
    sources: [
      BOUNCE_SOURCES.GOOGLE_LIST,
      BOUNCE_SOURCES.GOOGLE_BOUNCED,
      BOUNCE_SOURCES.MICROSOFT_5_1_1,
      BOUNCE_SOURCES.YAHOO_LIST,
      BOUNCE_SOURCES.POSTFIX_CHECKS,
      BOUNCE_SOURCES.RFC_7505,
      BOUNCE_SOURCES.RFC_5321_MX,
    ],
  },
)
