import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import { docsList, docsSteps, docsText } from '@/constants/docs'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsBounceGuide } from '@/constants/docs-bounces'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_BOUNCE_SMTP_421_4_7_0_TSS04: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-421-4-7-0-tss04'],
  {
    message: `421 4.7.0 [TSS04] Messages from 192.0.2.10 temporarily deferred due to
unexpected volume or user complaints - 4.16.55.1; see
https://postmaster.yahooinc.com/error-codes`,
    means: [
      docsText(
        'Yahoo answers with "later", not with "no". The email stays in the queue of your server or your sending service, and is offered again. Yahoo runs the mailboxes of AOL and some other providers too, verizon.net among them, so those hold your mail back at the same moment.',
      ),
    ],
    cause: [
      docsText(
        'The text names two reasons at once. Your own numbers for the past two weeks show which one it is.',
      ),
      docsList(
        'Volume: did you send more than usual, or from an IP address you have had only for some weeks? Yahoo wants to see the amount grow slowly.',
        'Complaints: did people press the spam button? The complaint feedback loop of Yahoo tells you. You sign up with the domain of your DKIM signature, and many sending services have done it for you.',
        'Somebody else: you share the IP address with other customers of your hosting company or sending service. Ask them about it.',
      ),
    ],
    fixes: [
      {
        id: 'today',
        title: 'Today',
        blocks: [
          docsSteps(
            'Stop the campaign for addresses at Yahoo and AOL. Let receipts and password mails go on.',
            'Leave the queue alone. Sending the same emails a second time adds to the volume.',
            'Start again in small portions, spread over the day. Yahoo publishes no number. SendGrid has seen about 100 emails an hour for one IP address and advises about 50.',
          ),
        ],
      },
      {
        id: 'later',
        title: 'So that it does not come back',
        blocks: [
          docsList(
            'Write to people who opened or clicked something in the past months, and leave out the rest.',
            'Keep complaints below 0.3 percent, which Yahoo asks of all senders.',
            'Sign with DKIM, have SPF pass and publish a DMARC record. Yahoo demands all three of bulk senders. The <dns>DNS guides</dns> show the records.',
            'Put a one-click unsubscribe link into newsletters, and act on it within two days.',
            'Give your IP address a valid <smtp5505725>PTR record</smtp5505725>, if the server is yours.',
          ),
        ],
      },
      {
        id: 'support',
        title: 'If it lasts longer than two days',
        blocks: [
          docsText(
            'Yahoo suggests a look at your own mail first: what changed in the text, the list or the amount? If you find nothing, send a <yahooSupport>support request for senders</yahooSupport> with the IP address and the error. Yahoo keeps no list of senders it always lets through, so do not ask for that.',
          ),
        ],
      },
    ],
    again:
      'Yes, and your server does it without you. Wait for it. Only if an email is still undelivered after some days does it come back as final.',
    alike: [
      ['`554 5.7.9`', 'Final: the email <smtp554579>failed DMARC</smtp554579> at Yahoo.'],
      [
        '`421 4.7.28`',
        'The same idea <smtp4214728>at Gmail</smtp4214728>, with limits for IP addresses, domains and links.',
      ],
      [
        '`451 4.7.1`',
        'A server that puts off every newcomer: <smtp451471>greylisting</smtp451471>.',
      ],
      ['Other codes that begin with TS', 'Yahoo lists them all as temporary, for the same kinds of reasons.'],
    ],
    decoder:
      'The log of your server is enough: paste the line into the <toolBounceDecoder>decoder</toolBounceDecoder>.',
    sources: [
      BOUNCE_SOURCES.YAHOO_LIST,
      BOUNCE_SOURCES.YAHOO_BEST,
      BOUNCE_SOURCES.YAHOO_FAQ,
      BOUNCE_SOURCES.SENDGRID_YAHOO,
      BOUNCE_SOURCES.RFC_5321_RETRIES,
    ],
    links: { yahooSupport: 'https://senders.yahooinc.com/contact/#sender-support-request' },
  },
)
