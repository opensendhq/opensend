import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import { DOCS_TEXT, docsCode, docsTable, docsText } from '@/constants/docs'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsBounceGuide } from '@/constants/docs-bounces'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_BOUNCE_SMTP_550_5_7_27: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-550-5-7-27'],
  {
    message: `550 5.7.27 This message was blocked because it didn't pass SPF
authentication. Gmail requires bulk email senders to authenticate their email
with SPF.

Authentication results: SPF with 192.0.2.10 = did not pass`,
    means: [
      docsText(
        'Gmail has stricter rules for whoever sends close to 5,000 emails or more to personal Gmail addresses within 24 hours. One such day is enough, subdomains count together with the main domain, and the status never ends. SPF and DKIM then both have to pass. Since November 2025 Gmail refuses more of the mail that breaks these rules.',
      ),
    ],
    cause: [
      docsText('The last part of the number names the requirement:'),
      docsTable(
        'The codes of the Gmail rules for bulk senders',
        ['Code', 'What is missing', 'Where to look'],
        [
          ['`5.7.27`', 'SPF did not pass', '`dig +short TXT` and the domain of the return path'],
          [
            '`5.7.30`',
            'The DKIM signature is missing or wrong',
            '`dig +short TXT key1._domainkey.example.com`, with the name of your key',
          ],
          [
            '`5.7.40`',
            'No DMARC record, or one without a policy',
            '`dig +short TXT _dmarc.example.com`',
          ],
          [
            '`5.7.32`',
            'SPF or DKIM passed, but for another domain than the one in From',
            'The DKIM setting of your sending service',
          ],
          ['`5.7.29`', 'The connection was not encrypted', 'The TLS setting of your mail server'],
          ['`5.7.25`', 'The IP address has no name', '<smtp5505725>Reverse DNS</smtp5505725>'],
        ],
      ),
      docsText(
        'The same numbers that start with a 4, such as `421 4.7.27`, mean that Gmail only slows the mail down. In its FAQ, Google gives the missing DMARC record the number 4.7.31 instead.',
      ),
    ],
    fixes: [
      {
        id: 'spf',
        title: 'SPF: 5.7.27',
        blocks: [
          docsText(
            'SPF is checked for the return path, the hidden address that bounces go to. Many services use a domain of their own there. Look for a setting called custom return path or custom MAIL FROM, and publish the record it asks for. If the return path is already on your domain, add the service to the SPF record of that domain.',
          ),
        ],
      },
      {
        id: 'dkim',
        title: 'DKIM: 5.7.30 and 5.7.32',
        blocks: [
          docsText(
            'Let the service sign with your own domain. That settles 5.7.32 too, because then the domain that passes is the one people see in From. If you do sign and it still fails, something changes the message on its way, such as a gateway that adds a footer. Sign after that step, or switch it off for outgoing mail.',
          ),
        ],
      },
      {
        id: 'dmarc',
        title: 'DMARC: 5.7.40',
        blocks: [
          docsText('A record that only watches is enough for Gmail:'),
          docsCode(
            DOCS_TEXT,
            '_dmarc.example.com   TXT   v=DMARC1; p=none; rua=mailto:dmarc@example.com',
          ),
          docsText(
            'It asks for reports, which list every service that sends for your domain. The <toolDmarcReportViewer>DMARC report viewer</toolDmarcReportViewer> makes them readable. Where to type the record is in the <dns>DNS guides</dns>.',
          ),
        ],
      },
      {
        id: 'tls',
        title: 'Encryption: 5.7.29',
        blocks: [
          docsText(
            'If an email service sends for you, this is its job: send it the report. On a server of your own with Postfix, `smtp_tls_security_level = may` in `main.cf` uses TLS whenever the other side offers it.',
          ),
        ],
      },
    ],
    again:
      'For a `550`, only after the correction. Send one email to a Gmail address of your own first. The compliance page in the Postmaster Tools of Google shows which requirements your domain meets.',
    alike: [
      [
        '`550 5.7.26`',
        'Neither SPF nor DKIM passed. That <smtp5505726>rule is for everybody</smtp5505726>, not only for bulk senders.',
      ],
      ['`550 5.7.515`', 'The same kind of rule <smtp55057515>at Outlook.com</smtp55057515>.'],
      [
        '`550 5.7.30 Basic authentication is not supported`',
        'The same number at Microsoft, where it is about <smtp535578>signing in</smtp535578>.',
      ],
      ['`504 5.7.40`', 'A program tried a kind of sign-in that Google does not know.'],
      ['`550 5.7.24`', 'The SPF record has entries that Gmail finds suspicious.'],
    ],
    decoder:
      'One report can name more than one of these numbers. The <toolBounceDecoder>decoder</toolBounceDecoder> lists each of them with its meaning.',
    sources: [
      BOUNCE_SOURCES.GOOGLE_LIST,
      BOUNCE_SOURCES.GOOGLE_FAQ,
      BOUNCE_SOURCES.GOOGLE_GUIDELINES,
      BOUNCE_SOURCES.GOOGLE_FORWARDING,
      BOUNCE_SOURCES.RFC_9989,
      BOUNCE_SOURCES.RFC_9989_ALIGNED,
      BOUNCE_SOURCES.MICROSOFT_BASIC_AUTH,
      BOUNCE_SOURCES.POSTFIX_PARAMETERS,
    ],
  },
)
