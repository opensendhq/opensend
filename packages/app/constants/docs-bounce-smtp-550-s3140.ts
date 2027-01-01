import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import { docsList, docsSteps, docsTable, docsText } from '@/constants/docs'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsBounceGuide } from '@/constants/docs-bounces'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_BOUNCE_SMTP_550_S3140: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-550-s3140'],
  {
    message: `550 5.7.1 Unfortunately, messages from [192.0.2.10] weren't sent. Please
contact your Internet service provider since part of their network is on our
block list (S3150). You can also refer your provider to
http://mail.live.com/mail/troubleshooting.aspx#errors.`,
    means: [
      docsText(
        'The free mailboxes of Microsoft, at outlook.com, hotmail.com, live.com and msn.com, have a block list of their own. The sentence speaks of a part of your network, but that can be your one address alone. Hosting company Hetzner describes S3150 as a limit on a single address, and S3140 as the older block that could take in a whole range.',
      ),
    ],
    cause: [
      docsText('Outlook.com uses short codes. Yours tells you what to do:'),
      docsTable(
        'The letter codes of Outlook.com',
        ['Code', 'What Microsoft holds against you', 'What helps'],
        [
          ['`S3150`', 'The IP address sent more than it may', 'A pause of some days, or a request'],
          ['`S3140`', 'The address or its range is blocked', 'A request'],
          [
            '`SC-001`, `OU-002`',
            'The content looks like spam, or the address or domain has a bad name',
            'Cleaner mail, then a request',
          ],
          ['`SC-002`', 'Somebody tried out which addresses exist', 'Find the program that does it'],
          ['`SC-003`', 'The server passes on mail for anybody', 'Close the open relay or proxy'],
          ['`SC-004`', 'Users marked your mail as junk', 'Take those people off the list'],
          ['`DY-001`', 'The address is a dynamic one', 'Send through the server of your provider'],
          ['`DY-002`', 'The server is probably infected', 'Clean it first'],
          [
            '`OU-001`',
            'The address is on a Spamhaus list',
            '<smtp554571Blocked>Get off that list</smtp554571Blocked>',
          ],
          [
            '`421 RP-001` to `RP-003`',
            'Too much mail or too many connections for your reputation',
            'Your server tries again by itself',
          ],
        ],
      ),
    ],
    fixes: [
      {
        id: 'before',
        title: 'Before you ask',
        blocks: [
          docsList(
            'Look the IP address up at Spamhaus. Hetzner has seen that whatever is listed there is blocked at Microsoft as well.',
            'Check its <smtp5505725>reverse DNS</smtp5505725>. Outlook.com requires a valid PTR record.',
            'Make sure that no account and no website on the server sends spam.',
          ),
        ],
      },
      {
        id: 'ask',
        title: 'Ask for the removal',
        blocks: [
          docsSteps(
            'Open the <olcsupport>form for senders</olcsupport>. You need a Microsoft account, which is free.',
            'Give the IP address and the full text of the error.',
            'Wait for the first reply, usually a few hours. It comes from a machine and often says "Nothing was detected to prevent your mail from reaching Outlook.com customers" or "Not qualified for mitigation".',
            'Answer it. Write that your mail is still refused and add a fresh error. A person looks at the case then.',
          ),
          docsText(
            'If you got the address only recently, say so. Microsoft may ask your hosting company to confirm the date. SNDS and JMRP, two free programs for senders, show how Microsoft sees your address. They take nothing off the list.',
          ),
        ],
      },
    ],
    again:
      'With S3150, a pause works better than another try: Hetzner says that the limit goes away after a few days without mail to these domains. S3140 stays until somebody lifts it. Outlook.com also asks you never to repeat a message that got a code from 500 to 599.',
    alike: [
      [
        '`550 5.7.606`',
        'The <smtp55057606>list of Microsoft 365</smtp55057606>, which covers companies and has another form.',
      ],
      [
        '`550 5.7.515`',
        'Outlook.com misses <smtp55057515>SPF, DKIM or DMARC</smtp55057515> on bulk mail.',
      ],
      [
        '`550 5.7.1 RESOLVER.RST.AuthRequired`',
        'One recipient <smtp550571Microsoft>takes no mail from outside</smtp550571Microsoft>.',
      ],
      ['`550 5.5.0 ... mailbox unavailable`', 'Nobody has this address at Outlook.com.'],
    ],
    decoder:
      'The short code hides at the end of a long line. The <toolBounceDecoder>decoder</toolBounceDecoder> knows all of them.',
    sources: [
      BOUNCE_SOURCES.HETZNER,
      BOUNCE_SOURCES.OUTLOOK_TROUBLESHOOTING,
      BOUNCE_SOURCES.OUTLOOK_POLICIES,
      BOUNCE_SOURCES.OUTLOOK_BLOCK_REPORT,
    ],
    links: { olcsupport: 'https://olcsupport.office.com/' },
  },
)
