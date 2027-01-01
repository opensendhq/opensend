import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import { DOCS_BASH, docsCode, docsList, docsSteps, docsText } from '@/constants/docs'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsBounceGuide } from '@/constants/docs-bounces'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_BOUNCE_SMTP_550_4_4_7: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-550-4-4-7'],
  {
    message: '#550 4.4.7 QUEUE.Expired; message expired ##',
    means: [
      docsText(
        'This is a strange pair of numbers: 4.4.7 is a temporary problem, and the 550 in front says that Microsoft 365 is now done waiting. It tried for 24 hours. Nobody refused your email, it was never handed over. Either the other server was off, or it asked to come back later each time.',
      ),
    ],
    cause: [
      docsText('First: do emails to other domains arrive? If so, look at this one domain.'),
      docsCode(DOCS_BASH, 'dig +short MX example.com'),
      docsList(
        'No answer: the domain has lost its MX record, or the domain itself has run out.',
        'A server name you would not expect, such as that of an old provider: the record was not changed after a move.',
        'A name that looks right: the server behind it is off, overloaded or turns Microsoft away. The report often quotes its last answer under "Diagnostic information for administrators".',
      ),
      docsText(
        'If mail to every domain expires, the fault is on your side: a connector, your own domain or your DNS.',
      ),
    ],
    fixes: [
      {
        id: 'their-side',
        title: 'The fault is on their side',
        blocks: [
          docsSteps(
            'Reach the person another way. They may not know that they have had no mail since yesterday.',
            'Pass on the code, the name of their mail server and the last answer from the report.',
            'Ask them to have the MX record and the server checked. A strict spam filter that blocks everything from Microsoft causes this too.',
          ),
        ],
      },
      {
        id: 'your-side',
        title: 'The fault is on yours',
        blocks: [
          docsList(
            'Run the Outbound SMTP Email test in the <connectivity>Microsoft Remote Connectivity Analyzer</connectivity>.',
            'Check that your own domain is paid for and active. An expired one stops your mail as well.',
            'Look at your SPF record. It has to name every service and server that sends for your domain.',
            'If the recipient is on your own Exchange server in the company, its IP address or the firewall may have changed. Run the Hybrid Configuration Wizard again.',
          ),
        ],
      },
      {
        id: 'ambiguous',
        title: 'Two entries with the same address',
        blocks: [
          docsText(
            'If the report says `AmbiguousRecipientTransientException`, the email never left your organization. Two entries in your directory have the same address, for example a mailbox and a contact. Remove the address from one of them.',
          ),
        ],
      },
    ],
    again:
      'Yes, and this is one of the few errors where that is the right thing to do. Microsoft 365 no longer tries by itself, so send it again once the other side is back. Other mail servers give up later: the standard speaks of four to five days.',
    alike: [
      [
        '`4.4.316 Connection refused`',
        'The other server is there but takes no connection. Almost always its own problem, says Microsoft.',
      ],
      ['`5.4.300 Message expired`', 'Another number for the same thing.'],
      [
        '`451 4.7.1`',
        'The other server asked you to come back: <smtp451471>greylisting</smtp451471>.',
      ],
      [
        '`554 5.4.14`',
        'The email moved, but <smtp5545414>in a circle</smtp5545414>.',
      ],
    ],
    decoder:
      'The last answer of the other server tells the most. The <toolBounceDecoder>decoder</toolBounceDecoder> looks for it in the report.',
    sources: [
      BOUNCE_SOURCES.MICROSOFT_4_4_7,
      BOUNCE_SOURCES.MICROSOFT_LIST,
      BOUNCE_SOURCES.RFC_5321_RETRIES,
      BOUNCE_SOURCES.RFC_5321_MX,
    ],
    links: { connectivity: 'https://testconnectivity.microsoft.com/' },
  },
)
