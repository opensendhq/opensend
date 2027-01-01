import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import { DOCS_BASH, docsCode, docsList, docsSteps, docsTable, docsText } from '@/constants/docs'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsBounceGuide } from '@/constants/docs-bounces'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_BOUNCE_SMTP_554_5_7_1_RELAY: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-554-5-7-1-relay'],
  {
    message: '554 5.7.1 <ada@example.com>: Relay access denied',
    means: [
      docsText(
        'A mail server does two jobs. It takes email for its own domains from everybody, and it sends email anywhere for people who have signed in. Your email fitted neither. A server that did not check this would soon be used by spammers, so the refusal itself is right.',
      ),
    ],
    cause: [
      docsText('Ask who gets the error, and when:'),
      docsTable(
        'Who gets it, and where to look',
        ['What happens', 'Where the fault is'],
        [
          [
            'You cannot write to anybody outside your own domain',
            'In your mail program: it does not sign in to the outgoing server.',
          ],
          [
            'Other people cannot write to you',
            'In the DNS of your domain: mail goes to a server that does not know the domain.',
          ],
          [
            'A device or program sends through Microsoft 365 or Google Workspace',
            'In the connector or the relay setting there.',
          ],
          [
            'Only forwarded email fails, with 5.7.367 in front',
            'In the sender check: SPF had failed before the email was passed on.',
          ],
        ],
      ),
    ],
    fixes: [
      {
        id: 'sign-in',
        title: 'You cannot send',
        blocks: [
          docsSteps(
            'Open the account settings of your mail program and find the outgoing server, often called SMTP.',
            'Enter the server that your mail provider names for sending, with port 587 and STARTTLS or port 465 and TLS.',
            'Switch on the sign-in for this server, which some programs call SMTP authentication, and enter your full address and the password.',
          ),
        ],
      },
      {
        id: 'mx',
        title: 'Others cannot write to you',
        blocks: [
          docsText('See where mail for your domain goes:'),
          docsCode(DOCS_BASH, 'dig +short MX example.com'),
          docsText(
            'Only the servers of your mail provider should be there. Delete the ones of the provider you left. Then check that your domain has been added in the settings of the new provider, because its server refuses domains it has not been told about.',
          ),
        ],
      },
      {
        id: 'postfix',
        title: 'The server is yours',
        blocks: [
          docsText('With Postfix, these settings decide who may do what:'),
          docsCode(
            DOCS_BASH,
            'postconf mynetworks mydestination relay_domains virtual_mailbox_domains smtpd_relay_restrictions',
          ),
          docsList(
            'Domains with their mailboxes on this server belong in `mydestination` or `virtual_mailbox_domains`, but never in both.',
            'Domains it only passes on belong in `relay_domains`.',
            'People who send should sign in. Add an address to `mynetworks` only if that machine is yours. A whole range that everybody can use turns your server into an open relay.',
          ),
        ],
      },
      {
        id: 'cloud',
        title: 'Microsoft 365 and Google Workspace',
        blocks: [
          docsList(
            '`550 5.7.64 TenantAttribution; Relay Access Denied`: the connector no longer fits your server. Its IP address or the name in its certificate has changed.',
            '`550 5.7.1 Invalid credentials for relay` and `550 5.7.0 Email relay denied`: add the IP address in the SMTP relay service of the Google Admin console, or let the program sign in.',
          ),
        ],
      },
    ],
    again:
      'No, with one exception. Postfix can also say `454 4.7.1 Relay access denied`, and then your server keeps trying. If the other side repairs its settings in that time, the email still arrives.',
    alike: [
      ['`relay not permitted`', 'The same, in the words of Exim.'],
      [
        '`530 5.7.57`',
        'Microsoft 365 wants <smtp5305757>the device to sign in</smtp5305757>.',
      ],
      ['`535 5.7.8`', 'You did sign in, but <smtp535578>the password was wrong</smtp535578>.'],
      [
        '`554 5.7.1 ... blocked using`',
        'Your address is on <smtp554571Blocked>a block list</smtp554571Blocked>.',
      ],
      [
        '`5.4.1 Relay Access Denied`',
        'Microsoft 365 reports that the other server is not responsible for the domain.',
      ],
    ],
    decoder:
      'If a longer report came with it, the <toolBounceDecoder>decoder</toolBounceDecoder> shows which server refused.',
    sources: [
      BOUNCE_SOURCES.POSTFIX_PARAMETERS,
      BOUNCE_SOURCES.POSTFIX_DOMAINS,
      BOUNCE_SOURCES.POSTFIX_CHECKS,
      BOUNCE_SOURCES.MICROSOFT_LIST,
      BOUNCE_SOURCES.MICROSOFT_5_7_64,
      BOUNCE_SOURCES.MICROSOFT_5_7_367,
      BOUNCE_SOURCES.GOOGLE_RELAY_ERRORS,
      BOUNCE_SOURCES.GOOGLE_LIST,
    ],
  },
)
