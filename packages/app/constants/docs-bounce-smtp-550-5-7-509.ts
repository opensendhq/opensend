import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import { DOCS_BASH, docsCode, docsList, docsSteps, docsText } from '@/constants/docs'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsBounceGuide } from '@/constants/docs-bounces'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_BOUNCE_SMTP_550_5_7_509: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-550-5-7-509'],
  {
    message: `550 5.7.509 Access denied, sending domain example.com does not pass DMARC
verification and has a DMARC policy of reject.`,
    means: [
      docsText(
        'DMARC wants SPF or DKIM to pass for the domain people see in the From line. For this email neither did. The owner of that domain has published `p=reject`, a request to turn such mail away, and Microsoft 365 followed it. So the block comes from the domain of the sender and not from the person you wrote to.',
      ),
    ],
    cause: [
      docsText('Look at the policy first. The answer shows who asked for the refusal:'),
      docsCode(DOCS_BASH, 'dig +short TXT _dmarc.example.com'),
      docsText('Then ask whose domain stands in From, and how the email was sent.'),
      docsList(
        'Your domain, sent by a newsletter tool, a shop, an invoicing program or your website: that service does not sign with your domain yet.',
        'Your domain, and the email was forwarded or went through a mailing list: something on that way broke the check.',
        'The domain of somebody else, such as the visitor of a contact form: it can never pass from your server. Write from your own address and put the visitor into Reply-To.',
        'Your domain, but you sent nothing: somebody misused your address, and the policy did what it is for. You can delete the report.',
      ),
    ],
    fixes: [
      {
        id: 'sign',
        title: 'Let every service sign for you',
        blocks: [
          docsSteps(
            'Find the service. The Received lines in the returned message name the server it came from, and your DMARC reports list everybody who sends for your domain. The <toolDmarcReportViewer>DMARC report viewer</toolDmarcReportViewer> reads those files.',
            'Turn on DKIM for your domain in that service and publish the record it shows.',
            'Send a test and open the header of the email that arrives. You want `dkim=pass` with your own domain behind `header.d=`.',
            'Go on with the next service on the list.',
          ),
          docsText(
            'SPF can satisfy DMARC too, but it fails once the email is forwarded. RFC 9989 therefore tells everybody with `p=reject` not to rely on SPF alone.',
          ),
        ],
      },
      {
        id: 'policy',
        title: 'If important mail is being refused today',
        blocks: [
          docsText(
            'Change `p=reject` to `p=none` until every service signs. That no longer asks anybody to refuse your mail, and the reports keep coming. Receivers may go by the old record until its TTL has run out.',
          ),
          docsText(
            'Before you go back, read what the standard says. A domain on which people write ordinary email and post to mailing lists should not publish `p=reject`. Whoever wants it anyway should first spend at least a month on `p=none` and as long again on `p=quarantine`.',
          ),
        ],
      },
    ],
    again:
      'The same message fails the same check each time, so no. If it is urgent, send it from a mailbox of the domain itself, which usually signs, and repair the other service afterwards.',
    alike: [
      ['`554 5.7.9`', 'The same refusal <smtp554579>at Yahoo and AOL</smtp554579>.'],
      [
        "`550 5.7.26 ... domain's DMARC policy`",
        'The same refusal <smtp5505726>at Gmail</smtp5505726>.',
      ],
      [
        '`550 5.7.1 Email rejected per DMARC policy for example.com`',
        'The wording that RFC 9989 gives as an example. Smaller servers use similar ones.',
      ],
      [
        '`550 5.7.515`',
        'Outlook.com asks <smtp55057515>bulk senders</smtp55057515> for SPF and DKIM and DMARC.',
      ],
    ],
    decoder:
      'If you are not sure whether your report is about DMARC, let the <toolBounceDecoder>decoder</toolBounceDecoder> read it.',
    sources: [
      BOUNCE_SOURCES.MICROSOFT_LIST,
      BOUNCE_SOURCES.RFC_9989,
      BOUNCE_SOURCES.RFC_9989_ALIGNED,
      BOUNCE_SOURCES.RFC_9989_REJECT,
    ],
  },
)
