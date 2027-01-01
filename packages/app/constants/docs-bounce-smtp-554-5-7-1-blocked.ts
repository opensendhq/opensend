import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import { DOCS_BASH, docsCode, docsList, docsSteps, docsTable, docsText } from '@/constants/docs'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsBounceGuide } from '@/constants/docs-bounces'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_BOUNCE_SMTP_554_5_7_1_BLOCKED: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-554-5-7-1-blocked'],
  {
    message: `554 5.7.1 Service unavailable; Client host [192.0.2.10] blocked using
zen.spamhaus.org; https://check.spamhaus.org/query/ip/192.0.2.10`,
    means: [
      docsText(
        'Nobody has read your email. The server looked at the IP address that called, asked the list behind the words "blocked using", and refused the email. The name zen.spamhaus.org joins several lists in one, and one of them has nothing to do with spam from you.',
      ),
    ],
    cause: [
      docsText(
        'Type the address from the brackets into the <spamhausCheck>checker of Spamhaus</spamhausCheck>. It names the list and the reason. You can ask by DNS too, with the four numbers of the address in reverse order:',
      ),
      docsCode(DOCS_BASH, 'dig +short 10.2.0.192.zen.spamhaus.org'),
      docsTable(
        'What the answer means',
        ['Answer', 'List', 'What it says about you'],
        [
          [
            '`127.0.0.10`, `127.0.0.11`',
            'PBL',
            'Nothing bad. Connections at home and in offices are not meant to deliver email by themselves.',
          ],
          [
            '`127.0.0.3`',
            'CSS',
            'Email from this address looks like spam: a neglected mailing list, a badly set up server, or a mailbox or website that was broken into.',
          ],
          ['`127.0.0.4`', 'XBL', 'A device behind this address is infected or taken over.'],
          [
            '`127.0.0.2`, `127.0.0.9`',
            'SBL',
            'Spamhaus holds the address, or the whole range around it, for a source of spam.',
          ],
          [
            '`127.255.255.254`, `127.255.255.255`',
            'None',
            'Nothing about you. The question came through a public DNS server, or too many came from there.',
          ],
        ],
      ),
    ],
    fixes: [
      {
        id: 'pbl',
        title: 'PBL: use the outgoing server',
        blocks: [
          docsText(
            'Set your mail program to the outgoing server of your provider, with your user name and password, on port 587 or 465. Your email then leaves from that server and no longer from your own address. Only somebody who runs a real mail server should ask for a removal: the address has to be static and carry the name of the server, and the request has to come from an address at your own domain, not from a free mailbox. It takes about 15 minutes to work.',
          ),
        ],
      },
      {
        id: 'css-xbl',
        title: 'CSS and XBL: find the cause',
        blocks: [
          docsSteps(
            'Look in the mail log for the account or the script that sends the most.',
            'Change its password, update the website behind it and scan the computers in the same network.',
            'Ask for the removal in the checker. An entry on the CSS also ends by itself, normally three days after the last spam.',
          ),
          docsText('If you ask before the cause is gone, the address is back on the list quickly.'),
        ],
      },
      {
        id: 'sbl',
        title: 'SBL, or an address you share',
        blocks: [
          docsList(
            'For the SBL, Spamhaus takes requests from the internet provider only. Write to its abuse desk and say what was wrong and how you solved it.',
            'If a sending service or a hosting company owns the address, give them the report. They have to act.',
            'Never pay for it. Spamhaus takes no money for a removal and calls every such offer a scam.',
          ),
        ],
      },
      {
        id: 'their-side',
        title: 'If you are not listed at all',
        blocks: [
          docsText(
            'Some mail servers ask through a public DNS server, take the error that comes back for a yes and refuse everybody. Call the recipient and have their administrator look for the answer 127.255.255.254.',
          ),
        ],
      },
    ],
    again:
      'Not while the address is on the list, and every server that asks the same list will say the same. Look it up once more, and send one test when it is gone.',
    alike: [
      [
        '`554-IP address is block listed.`',
        'GMX and WEB.DE, with a link to a page about your case. The server hangs up before you say anything.',
      ],
      [
        '`554 IP=192.0.2.10 - A problem occurred.`',
        'T-Online. Often an address that has not sent email before. Write to tosa@rx.t-online.de.',
      ],
      ['`BL000001`', 'Xfinity, because of Spamhaus. Other digits stand for other lists.'],
      [
        '`550 5.7.606`, `(S3150)`',
        'The lists of <smtp55057606>Microsoft 365</smtp55057606> and <smtp550S3140>Outlook.com</smtp550S3140>.',
      ],
      [
        '`554 5.7.1 Relay access denied`',
        'The same number, but about <smtp554571Relay>where the email should go</smtp554571Relay>.',
      ],
    ],
    decoder:
      'The <toolBounceDecoder>decoder</toolBounceDecoder> tells you which list your report names.',
    sources: [
      BOUNCE_SOURCES.SPAMHAUS_CODES,
      BOUNCE_SOURCES.SPAMHAUS_MIRRORS,
      BOUNCE_SOURCES.SPAMHAUS_PBL,
      BOUNCE_SOURCES.SPAMHAUS_CSS,
      BOUNCE_SOURCES.SPAMHAUS_XBL,
      BOUNCE_SOURCES.SPAMHAUS_SBL,
      BOUNCE_SOURCES.POSTFIX_PARAMETERS,
      BOUNCE_SOURCES.GMX,
      BOUNCE_SOURCES.T_ONLINE,
      BOUNCE_SOURCES.XFINITY,
    ],
    links: { spamhausCheck: 'https://check.spamhaus.org/' },
  },
)
