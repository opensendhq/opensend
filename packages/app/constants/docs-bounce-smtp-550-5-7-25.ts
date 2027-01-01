import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import {
  DOCS_BASH,
  DOCS_TEXT,
  docsCode,
  docsSteps,
  docsTable,
  docsText,
} from '@/constants/docs'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsBounceGuide } from '@/constants/docs-bounces'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_BOUNCE_SMTP_550_5_7_25: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-550-5-7-25'],
  {
    message: `550 5.7.25 This message was blocked because the sending IP address doesn't
have a PTR record, or the forwarding DNS entry doesn't reference the sending
IP address. Gmail requires that sending IP addresses have a PTR record.`,
    means: [
      docsText(
        'DNS usually leads from a name to an address. A PTR record leads back, from the address to a name. Gmail looks it up for every server that hands it mail. There has to be a name, and that name has to lead to the same address again. One of the two is missing for yours.',
      ),
    ],
    cause: [
      docsText(
        'Take the IP address from the report, or the public address of your server, and ask both questions yourself:',
      ),
      docsCode(
        DOCS_BASH,
        `dig +short -x 192.0.2.10
dig +short A mail.example.com`,
      ),
      docsTable(
        'What the two answers tell you',
        ['What you see', 'What is wrong'],
        [
          ['The first command answers nothing', 'There is no PTR record. Have one set.'],
          [
            'It answers a name, but the second command gives another address or none',
            'The name does not lead back. Correct its A record.',
          ],
          [
            'It answers a name like `static-10.example.net`',
            'Your provider gave the address a name of its own. Gmail asks only that it leads back, but IONOS refuses names of this kind.',
          ],
          ['Both are right', 'Your server used another address, most often its IPv6 address.'],
        ],
      ),
    ],
    fixes: [
      {
        id: 'set',
        title: 'Set the PTR record',
        blocks: [
          docsSteps(
            'Choose the name your mail server goes by, such as `mail.example.com`.',
            'Point that name to the IP address with an A record, in the DNS of your domain.',
            'Set the PTR record where you rent the server. Hosting companies call it reverse DNS or rDNS, and it is in their panel or a question for their support.',
            'Ask both questions again. When the answers fit together, send a test to a Gmail address.',
          ),
          docsText(
            'A PTR record in the DNS of your own domain does nothing, because the address belongs to whoever gave it to you. For a line at home that is your internet provider, and the way out is to send through its SMTP server or through an email service. If you already use such a service, the address is theirs: send them the full report.',
          ),
        ],
      },
      {
        id: 'ipv6',
        title: 'If the address in the report has colons',
        blocks: [
          docsText(
            'That is IPv6. A server with both kinds of address can use either of them to reach Gmail, and the second one is easily forgotten. It needs the same two records, a PTR record and, for the way back, an AAAA record.',
          ),
          docsText(
            'If you do not need IPv6 for mail, Postfix can do without it. Put this line into `main.cf`, then stop and start Postfix. A reload is not enough.',
          ),
          docsCode(DOCS_TEXT, 'inet_protocols = ipv4'),
        ],
      },
    ],
    again:
      'Only once the record is there and has had time to spread. If your reply starts with `451` or `421`, Gmail slows the mail down for the same reason, and your server goes on trying while you set the record.',
    alike: [
      ['`451 4.7.23`', 'The same finding at Gmail, as a temporary refusal.'],
      [
        '`450 4.7.1 Client host rejected: cannot find your reverse hostname`',
        'The same at a server that runs Postfix.',
      ],
      ['`554 PTR lookup failure`', 'The same at Xfinity, the mail service of Comcast.'],
      [
        '`554 Bad DNS PTR resource record`',
        'The same at IONOS, also for a name that looks like a home connection.',
      ],
      [
        '`554 5.7.1 ... blocked using`',
        'The address has a name but stands on a <smtp554571Blocked>block list</smtp554571Blocked>.',
      ],
    ],
    decoder:
      'Each server words this in its own way. Paste yours into the <toolBounceDecoder>decoder</toolBounceDecoder> if it is not in the table.',
    sources: [
      BOUNCE_SOURCES.GOOGLE_LIST,
      BOUNCE_SOURCES.GOOGLE_GUIDELINES,
      BOUNCE_SOURCES.GOOGLE_NOT_AUTHORIZED,
      BOUNCE_SOURCES.POSTFIX_PARAMETERS,
      BOUNCE_SOURCES.POSTFIX_CHECKS,
      BOUNCE_SOURCES.XFINITY,
      BOUNCE_SOURCES.IONOS,
    ],
  },
)
