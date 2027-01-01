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
import { PRODUCT_NAME } from '@repo/api/constants/product-config'

export const DOCS_PAGE_BOUNCE_SMTP_550_5_7_26: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-550-5-7-26'],
  {
    message: `550-5.7.26 Your email has been blocked because the sender is unauthenticated.
550-5.7.26 Gmail requires all senders to authenticate with either SPF or DKIM.
550-5.7.26
550-5.7.26  Authentication results:
550-5.7.26  DKIM = did not pass
550-5.7.26  SPF [example.com] with ip: [192.0.2.10] = did not pass`,
    means: [
      docsText(
        'Gmail asks two questions about every email. SPF: is the server that sent it on the list your domain publishes? DKIM: does the message carry a valid signature of your domain? One yes is enough for somebody who sends little. Here both answers were no, and the last line names the domain and the IP address that were checked.',
      ),
    ],
    cause: [
      docsText('Gmail uses this number for three findings. Read the sentence after the code.'),
      docsTable(
        'The three texts of 550 5.7.26',
        ['The text says', 'What is wrong', 'What to do'],
        [
          [
            '`the sender is unauthenticated`',
            'Neither SPF nor DKIM passed.',
            'Turn on DKIM first, then correct SPF.',
          ],
          [
            '`has an SPF record with a hard fail policy (-all)`',
            'Your own SPF record tells everybody to refuse this server.',
            'Add the server to the record.',
          ],
          [
            "`is not accepted due to domain's DMARC policy`",
            'The domain in the From address asks for such mail to be refused.',
            'Sign with DKIM for exactly that domain.',
          ],
        ],
      ),
      docsText(
        'Then ask the DNS what Gmail sees. Put in your domain and the name of your DKIM key, which your sending service shows beside the record:',
      ),
      docsCode(
        DOCS_BASH,
        `dig +short TXT example.com
dig +short TXT key1._domainkey.example.com
dig +short TXT _dmarc.example.com`,
      ),
      docsText(
        'The first answer should hold one line, and only one, that starts with `v=spf1`. With two of them SPF fails for every server. If the second command answers nothing, the key is not published.',
      ),
    ],
    fixes: [
      {
        id: 'dkim',
        title: 'Turn on DKIM',
        blocks: [
          docsText(
            'Start here. A signature stays on the email when somebody forwards it, while SPF often fails then.',
          ),
          docsSteps(
            'Find out what sent the email: your mailbox provider, the server of your website, a newsletter service or an app.',
            'Open its settings, look for DKIM or domain authentication, and start it for the domain in your From address.',
            'Add the record it shows at the company that runs your DNS. The <dns>DNS guides</dns> say what to type at each.',
            'Wait until the service calls the domain verified, then send one email to a Gmail address of your own.',
          ),
          docsText(
            `Gmail takes keys of 1024 bits or more and recommends 2048. If you send with ${PRODUCT_NAME}, the page of your <domains>domain</domains> lists the records and shows which of them were found.`,
          ),
        ],
      },
      {
        id: 'spf',
        title: 'Correct the SPF record',
        blocks: [
          docsSteps(
            'Look up what your sending service wants in the record. It is usually an `include:` with its name. For a server of your own it is `ip4:` and the address from the error.',
            'Write it into the record you have, before the `all` at the end. Do not add a second record.',
            'Take out services you no longer use. The record may cause ten lookups at most, and each `include:` costs at least one.',
          ),
          docsCode(DOCS_TEXT, 'v=spf1 include:spf.example.net ip4:192.0.2.10 ~all'),
        ],
      },
      {
        id: 'address',
        title: 'If the From address is not yours',
        blocks: [
          docsText(
            'No record of yours helps when the From address ends in `gmail.com` or in the domain of a customer. Contact forms that write in the name of the visitor run into this. Send from an address on your own domain and put the visitor into Reply-To. In a mail program, set the outgoing server to the one that belongs to the address.',
          ),
        ],
      },
    ],
    again:
      'Not until a record has changed. DNS servers also remember for a while that a record was missing, commonly for one to three hours, so a new one is not seen at once. If your reply starts with `421`, Gmail only slows you down, and your server tries again by itself.',
    alike: [
      ['`421 4.7.26`', 'The same finding in its mild form: the mail is slowed down, not refused.'],
      [
        '`550 5.7.27`, `550 5.7.30`',
        'SPF or DKIM is missing from <smtp5505727>bulk mail</smtp5505727>, where Gmail wants both.',
      ],
      [
        '`550 5.7.1`',
        'Gmail refused the <smtp550571Gmail>content or the sender</smtp550571Gmail>, not the authentication.',
      ],
      ['`550 5.7.509`', 'Microsoft 365 refuses for the same reason, <smtp55057509>DMARC</smtp55057509>.'],
      ['`550 5.7.23`', 'SPF did not pass at another mail server. Add your sending server to the record as above.'],
    ],
    decoder:
      'If the report is long, paste all of it into the <toolBounceDecoder>bounce message decoder</toolBounceDecoder>, which finds the sentence that counts.',
    sources: [
      BOUNCE_SOURCES.GOOGLE_LIST,
      BOUNCE_SOURCES.GOOGLE_GUIDELINES,
      BOUNCE_SOURCES.GOOGLE_DMARC,
      BOUNCE_SOURCES.GOOGLE_FORWARDING,
      BOUNCE_SOURCES.MICROSOFT_5_7_23,
      BOUNCE_SOURCES.FORTINET_5_7_26,
      BOUNCE_SOURCES.RFC_7208_ONE,
      BOUNCE_SOURCES.RFC_7208_LIMIT,
      BOUNCE_SOURCES.RFC_9989_ALIGNED,
      BOUNCE_SOURCES.RFC_2308,
    ],
  },
)
