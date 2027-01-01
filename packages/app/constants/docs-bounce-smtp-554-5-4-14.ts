import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import { DOCS_TEXT, docsCode, docsList, docsSteps, docsText } from '@/constants/docs'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsBounceGuide } from '@/constants/docs-bounces'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_BOUNCE_SMTP_554_5_4_14: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-554-5-4-14'],
  {
    message: `554 5.4.14 Hop count exceeded - possible mail loop ATTR34

554 5.4.6 Message exceeded 50 hops, this may show a mail loop.`,
    means: [
      docsText(
        'Every server that passes an email on writes a line at the top of it. When there are too many lines, a server stops the message, because nobody needs that many stops. Google and Postfix draw the line at 50. Your email is fine, and so is the address: the way to it is a circle.',
      ),
    ],
    cause: [
      docsText(
        'Open the returned message and look at its Received lines, from the bottom up. In a loop, the same two names take turns:',
      ),
      docsCode(
        DOCS_TEXT,
        `Received: from mx.example.com by gateway.example.net
Received: from gateway.example.net by mx.example.com
Received: from mx.example.com by gateway.example.net`,
      ),
      docsText('The two names belong to the systems that disagree. The code says who gave up:'),
      docsList(
        '`5.4.14` comes from Exchange Online, the mail of Microsoft 365.',
        '`5.4.6` with "Hop count exceeded" comes from an Exchange server in the company itself.',
        '`5.4.6` with "50 hops" comes from Google.',
        '`5.4.0 too many hops` and `mail for example.com loops back to myself` come from Postfix.',
      ),
    ],
    fixes: [
      {
        id: 'forwarding',
        title: 'Two addresses that forward to each other',
        blocks: [
          docsText(
            'This is the simple case, and it needs no administrator. Somebody forwards the office mail to a private address, and the private address forwards back. Switch one of the two off. Look at groups, aliases and automatic replies as well.',
          ),
        ],
      },
      {
        id: 'microsoft',
        title: 'Microsoft 365',
        blocks: [
          docsSteps(
            'In the Exchange admin center, open Mail flow, then Accepted domains. The domain of the recipient has to be Authoritative there.',
            'In the Microsoft 365 admin center, check that each of your domains has been added and verified. A missing one causes this error too.',
            'If you have an Exchange server as well, open the connector to it. It has to name that server as its smart host and not go by the DNS.',
            'In such a mixed setup, running the Hybrid Configuration Wizard again is the easiest fix, according to Microsoft.',
          ),
        ],
      },
      {
        id: 'google',
        title: 'Google Workspace with a gateway',
        blocks: [
          docsText(
            'A mail filter or an archive in front of Gmail must not send the mail back to smtp-relay.gmail.com if it came from Gmail. In the Admin console, look at Routing and Compliance and leave out messages that arrive from the address of the gateway.',
          ),
        ],
      },
      {
        id: 'server',
        title: 'A server of your own',
        blocks: [
          docsText(
            'If the MX record of a domain leads to your server, the server has to know that the domain is its own. In Postfix, that is `mydestination` or `virtual_mailbox_domains`. Otherwise it looks up the MX record, finds itself and gives up.',
          ),
        ],
      },
    ],
    again:
      'No. It goes round again and comes back again. Call the recipient, tell them that their mail runs in circles, and give them the two names from the Received lines.',
    alike: [
      ['`550 5.4.1`', 'The domain has <smtp550541>no such address</smtp550541>.'],
      [
        '`550 4.4.7`',
        'The email did not run in circles, it <smtp550447>got no answer</smtp550447>.',
      ],
      [
        '`554 5.7.1 Relay access denied`',
        'The email reached a server that <smtp554571Relay>does not feel responsible</smtp554571Relay>.',
      ],
    ],
    decoder:
      'Paste the report with its headers into the <toolBounceDecoder>decoder</toolBounceDecoder> to see who stopped the message.',
    sources: [
      BOUNCE_SOURCES.MICROSOFT_5_4_14,
      BOUNCE_SOURCES.MICROSOFT_HOPS,
      BOUNCE_SOURCES.MICROSOFT_LIST,
      BOUNCE_SOURCES.GOOGLE_RELAY_ERRORS,
      BOUNCE_SOURCES.POSTFIX_PARAMETERS,
      BOUNCE_SOURCES.RFC_5321_LOOPS,
    ],
  },
)
