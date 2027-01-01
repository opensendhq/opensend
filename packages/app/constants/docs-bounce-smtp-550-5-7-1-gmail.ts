import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import { docsList, docsSteps, docsTable, docsText } from '@/constants/docs'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsBounceGuide } from '@/constants/docs-bounces'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_BOUNCE_SMTP_550_5_7_1_GMAIL: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-550-5-7-1-gmail'],
  {
    message: `550 5.7.1 This message is likely unsolicited email. To reduce the amount
of spam sent to Gmail, this message has been blocked. For more information,
go to Why has Gmail blocked my messages?`,
    means: [
      docsText(
        'With this text, Gmail looked at the message and at the past of its sender, and blocked it before it could reach even the spam folder. It is a judgement and not a fault in your DNS: people report it for mail whose SPF, DKIM and DMARC all pass.',
      ),
    ],
    cause: [
      docsText('The other texts under the same number have other causes. Find yours here:'),
      docsTable(
        'The texts of 550 5.7.1 at Gmail',
        ['The text says', 'What to do'],
        [
          ['`likely unsolicited email`', 'Find out whether the content or the sender is the reason.'],
          [
            '`very low reputation of the sending IP address` or `domain`',
            'Repair the reputation. The words of the message matter less.',
          ],
          [
            '`Messages missing a valid Message-ID: header`, `not RFC 5322 compliant`, `multiple addresses in the From: header`',
            'Correct the program that builds the message.',
          ],
          [
            '`not authorized to send email directly to our servers`',
            'You send from a line at home. Use the SMTP server of your internet provider or an email service.',
          ],
          [
            '`has a policy that prohibits the email that you sent`',
            'Ask the administrator of the domain, yours or theirs. It is a rule somebody made.',
          ],
          [
            '`does not meet IPv6 sending guidelines`',
            'Give the IPv6 address of your server a <smtp5505725>name in reverse DNS</smtp5505725>.',
          ],
          [
            '`Invalid credentials for relay`',
            'Register your server in the <smtp554571Relay>SMTP relay of Google Workspace</smtp554571Relay>.',
          ],
        ],
      ),
    ],
    fixes: [
      {
        id: 'content',
        title: 'Content or sender: test it',
        blocks: [
          docsText(
            'Send a message with one plain line and no link, from the same address and through the same server. Google suggests such a blank test itself.',
          ),
          docsList(
            'It arrives: the content is the reason. Put the text back first, then the links, then the files, and see which step is refused. Gmail also counts where your links lead, so a link to a domain with a bad name is enough.',
            'It is refused as well: the sender is the reason. Go on with the reputation.',
          ),
        ],
      },
      {
        id: 'reputation',
        title: 'Repair the reputation',
        blocks: [
          docsSteps(
            'Add your domain to the Postmaster Tools of Google and look at the spam rate. Google wants it below 0.10% and never at 0.30% or more.',
            'Write only to people who signed up, and let go of those who have stopped opening your mail.',
            'Ask your sending service whether you share the IP address. The mail of everybody on it counts for its reputation.',
            'Begin again with little mail to your most active readers, and raise the amount slowly.',
          ),
          docsText(
            'Google puts nobody on an allow list. A bulk sender can ask for help once every requirement is met and the spam rate has stayed below 0.3% for seven days in a row.',
          ),
        ],
      },
      {
        id: 'headers',
        title: 'Correct the header',
        blocks: [
          docsText(
            'From, To, Subject and Date may each stand there once. From holds one address, and every message has its own Message-ID. Mail libraries write all of this by themselves, so look for code that adds one of these fields a second time.',
          ),
        ],
      },
    ],
    again:
      'The same message gets the same answer. Change something, send it to a Gmail address of your own, and write to the rest once that arrives. A better spam rate does not show at once. Google says that this can take time.',
    alike: [
      [
        '`421 4.7.0` with the same words',
        'The same doubt, but Gmail only <smtp4214728>slows you down</smtp4214728>.',
      ],
      ['`550 5.7.26`', 'Neither SPF nor DKIM passed: <smtp5505726>the sender is unauthenticated</smtp5505726>.'],
      [
        '`550 5.7.1 RESOLVER.RST.AuthRequired`',
        'Not Gmail but Microsoft 365, where the <smtp550571Microsoft>recipient takes no mail from outside</smtp550571Microsoft>.',
      ],
      ['`554 5.7.1 ... blocked using`', 'A <smtp554571Blocked>block list</smtp554571Blocked> that the text names.'],
      ['`552 5.7.0`', 'Gmail does not take the kind of file you attached.'],
    ],
    decoder:
      'The report can hold several codes. The <toolBounceDecoder>decoder</toolBounceDecoder> tells you which sentence of it belongs to Gmail.',
    sources: [
      BOUNCE_SOURCES.GOOGLE_LIST,
      BOUNCE_SOURCES.GOOGLE_BLOCKS,
      BOUNCE_SOURCES.GOOGLE_GUIDELINES,
      BOUNCE_SOURCES.GOOGLE_FAQ,
      BOUNCE_SOURCES.GOOGLE_NOT_AUTHORIZED,
      BOUNCE_SOURCES.GOOGLE_BLOCKED_FILES,
      BOUNCE_SOURCES.MICROSOFT_GMAIL_REPORT,
      BOUNCE_SOURCES.RFC_5322,
    ],
  },
)
