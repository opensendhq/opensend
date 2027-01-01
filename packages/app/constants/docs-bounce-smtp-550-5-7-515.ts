import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import { DOCS_TEXT, docsCode, docsSteps, docsTable, docsText } from '@/constants/docs'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsBounceGuide } from '@/constants/docs-bounces'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_BOUNCE_SMTP_550_5_7_515: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-550-5-7-515'],
  {
    message: `550 5.7.515 Access denied, sending domain example.com does not meet the
required authentication level.`,
    means: [
      docsText(
        'Since 5 May 2025 Microsoft asks more of domains that send over 5,000 emails a day to its free mailboxes: outlook.com, hotmail.com, live.com and msn.com. SPF has to pass, DKIM has to pass, and the domain needs a DMARC record. One of the three was not in order. Companies that have their mail at Microsoft 365 are not meant here.',
      ),
    ],
    cause: [
      docsText(
        'People who got this error quote a list in the report that says Pass or Fail for SPF, DKIM and DMARC. Start with the one that failed.',
      ),
      docsTable(
        'What each failed check means',
        ['It failed', 'What to look at'],
        [
          [
            'SPF',
            'The record of the domain in the return path does not list the server. This alone is enough for a refusal, even when DKIM and DMARC pass.',
          ],
          ['DKIM', 'The message is not signed, or its key is not in your DNS.'],
          [
            'DMARC',
            'There is no record at `_dmarc`, or neither SPF nor DKIM passed for the domain in the From address.',
          ],
          [
            'All three',
            'You send through a service that does not know your domain yet, or from a server nobody listed.',
          ],
        ],
      ),
    ],
    fixes: [
      {
        id: 'records',
        title: 'Put the three records in order',
        blocks: [
          docsSteps(
            'Open the domain settings of the service that sends for you and start DKIM for your domain.',
            'If it offers a return path on your domain, turn that on too. SPF then passes for your own name.',
            'Publish every record it lists. The <dns>DNS guides</dns> show how to type them at your DNS provider.',
            'Add a DMARC record if you have none. This one asks nobody to refuse anything:',
          ),
          docsCode(DOCS_TEXT, '_dmarc.example.com   TXT   v=DMARC1; p=none'),
          docsText(
            'The <toolDnsRecordHelper>DNS record helper</toolDnsRecordHelper> writes the values the way your provider wants them.',
          ),
        ],
      },
      {
        id: 'align',
        title: 'Match them to the From address',
        blocks: [
          docsText(
            'DMARC passes only if SPF or DKIM passed for the domain people see in From, or for one under the same main domain. Microsoft asks for one of the two to match and would like both. Look for a signature that says `d=` with the domain of your sending service: it is valid, but it does not count for you.',
          ),
          docsText(
            'Check every service that sends with your domain, not only the newsletter. Shops, invoicing and support tools count towards the same 5,000.',
          ),
        ],
      },
    ],
    again:
      'Not before the records are right. Outlook.com asks senders not to repeat a message that got a code from 500 to 599. Send a test to an Outlook.com address of your own, read the results in its header, then go on with the list. Telling people to add you to their safe senders does not get around this check.',
    alike: [
      [
        '`550 5.7.509`',
        'The domain publishes `p=reject` itself, and the email <smtp55057509>failed DMARC</smtp55057509>.',
      ],
      [
        '`550 5.7.27`, `550 5.7.30`, `550 5.7.40`',
        'The <smtp5505727>rules of Gmail</smtp5505727> for bulk senders, one code for each record.',
      ],
      [
        '`550 SC-001`, `(S3150)`',
        'Outlook.com objects to your <smtp550S3140>IP address or the content</smtp550S3140>.',
      ],
      [
        '`550 5.7.1 ... Delivery not authorized`',
        'A recipient at Microsoft 365 who <smtp550571Microsoft>may not be written to</smtp550571Microsoft>.',
      ],
    ],
    decoder:
      'Got a report with more than this one line? The <toolBounceDecoder>decoder</toolBounceDecoder> sorts it for you.',
    sources: [
      BOUNCE_SOURCES.OUTLOOK_5_7_515,
      BOUNCE_SOURCES.OUTLOOK_POLICIES,
      BOUNCE_SOURCES.OUTLOOK_BULK,
      BOUNCE_SOURCES.OUTLOOK_5_7_515_REPORT,
      BOUNCE_SOURCES.RFC_9989_ALIGNED,
    ],
  },
)
