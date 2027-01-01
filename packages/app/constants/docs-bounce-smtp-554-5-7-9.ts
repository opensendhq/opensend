import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import { DOCS_TEXT, docsCode, docsList, docsSteps, docsText } from '@/constants/docs'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsBounceGuide } from '@/constants/docs-bounces'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_BOUNCE_SMTP_554_5_7_9: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-554-5-7-9'],
  {
    message: '554 5.7.9 Message not accepted for policy reasons',
    means: [
      docsText(
        'The "policy" is not a house rule of Yahoo. It is the line `p=reject` that the domain of the sender has in its DNS. With it, the domain asks to have every email refused that carries its name without proof. Yahoo says that it refuses such a message when neither a DKIM signature nor SPF vouches for the From domain.',
      ),
    ],
    cause: [
      docsText('Ask whether the email went to Yahoo directly or over a detour.'),
      docsList(
        'Directly, from your website, a shop or a newsletter tool: the service does not sign with your domain.',
        'Over an old address that forwards to a Yahoo mailbox: to Yahoo it looks as if the forwarding server had sent it. SPF fails for that reason.',
        'Over a mailing list: the list changed the subject or added a footer, and that broke the signature.',
        'You write with your own yahoo.com or aol.com address through another program. Nobody but Yahoo can sign for those domains.',
      ),
      docsText('In the source of a message, these two marks tell you more:'),
      docsCode(
        DOCS_TEXT,
        `X-Yahoo-Forwarded   the email was forwarded, and the line says where to
p=reject            the domain of the sender asked for the refusal`,
      ),
    ],
    fixes: [
      {
        id: 'sender',
        title: 'If the domain is yours',
        blocks: [
          docsSteps(
            'Turn on DKIM in the service that sent the email, with your own domain and not with that of the service.',
            'Publish the record it gives you, then wait until the service says that it is found.',
            'Send a test to a Yahoo address. In its source, `header.d=` has to show your domain, or one below it.',
            'Read a week of DMARC reports in the <toolDmarcReportViewer>report viewer</toolDmarcReportViewer> before you call it done. They name the services you forgot.',
          ),
          docsText(
            'DKIM is the one that counts for forwarded mail. The signature travels with the message, while SPF only looks at the last server.',
          ),
        ],
      },
      {
        id: 'forwarding',
        title: 'If you run the forwarding or the list',
        blocks: [
          docsList(
            'Forward the message unchanged. A new subject or a footer breaks the signature.',
            'Put the address of the list into From and the author into Reply-To. Yahoo recommends that for mailing lists.',
            'Better still, give people a mailbox in place of a forwarding address.',
          ),
        ],
      },
    ],
    again:
      'No, this is final, and Yahoo asks senders not to repeat it. In a hurry, write from the normal mail program of your domain, or from another address.',
    alike: [
      [
        '`550 5.7.509`',
        'The same <smtp55057509>at Microsoft 365</smtp55057509>, where the text names DMARC.',
      ],
      ['`550 5.7.26`', 'The same <smtp5505726>at Gmail</smtp5505726>.'],
      [
        '`421 4.7.0 [TSS04]`',
        'Yahoo <smtp421470Tss04>is only putting you off</smtp421470Tss04>.',
      ],
      [
        "`554 delivery error: dd This user doesn't have a yahoo.com account`",
        'The address <smtp550511>does not exist</smtp550511>.',
      ],
    ],
    decoder:
      'With a forwarded email, the report comes from a server you have never heard of. The <toolBounceDecoder>decoder</toolBounceDecoder> shows which one spoke.',
    sources: [
      BOUNCE_SOURCES.YAHOO_5_7_9,
      BOUNCE_SOURCES.YAHOO_FAQ,
      BOUNCE_SOURCES.YAHOO_LIST,
      BOUNCE_SOURCES.RFC_9989_ALIGNED,
      BOUNCE_SOURCES.RFC_9989_REJECT,
    ],
  },
)
