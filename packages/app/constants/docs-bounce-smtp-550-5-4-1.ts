import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import { docsList, docsSteps, docsText } from '@/constants/docs'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsBounceGuide } from '@/constants/docs-bounces'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_BOUNCE_SMTP_550_5_4_1: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-550-5-4-1'],
  {
    message: '550 5.4.1 Recipient address rejected: Access denied',
    means: [
      docsText(
        '"Access denied" sounds as if you were blocked. You are not: this is about the address. Microsoft 365 compares it with the list of all addresses of that organization before it even looks at the message. If it is not on the list, the email is turned away at once. Microsoft calls this directory-based edge blocking.',
      ),
    ],
    cause: [
      docsText('One question narrows it down: do other people at the same domain get your email?'),
      docsList(
        'Yes: this one address is mistyped, or the person has left.',
        'No, nobody there does: the domain is set up wrong, and the people there may not know that no mail reaches them.',
        'The text says `Relay Access Denied` instead: your email went to a server that is not responsible for that domain. Its MX record has to be corrected.',
      ),
    ],
    fixes: [
      {
        id: 'sender',
        title: 'If you sent the email',
        blocks: [
          docsSteps(
            'Compare the address in the report with the one you were given, letter by letter.',
            'Ask the person by phone or in a chat whether it is right and whether other mail arrives.',
            'If it is right, send them the code and the address. Their administrator can look it up with that.',
          ),
        ],
      },
      {
        id: 'admin',
        title: 'If nobody at your domain gets mail',
        blocks: [
          docsText('These steps make Exchange Online read the addresses of the domain again:'),
          docsSteps(
            'In the Exchange admin center, open Mail flow, then Accepted domains, and choose the domain.',
            'Change its type from Authoritative to Internal relay and save.',
            'Change it back to Authoritative.',
          ),
          docsText(
            'If you are still moving mailboxes to Microsoft 365, leave the domain on Internal relay until every one of them is there.',
          ),
        ],
      },
      {
        id: 'hybrid',
        title: 'If only one address fails and your Exchange is in-house',
        blocks: [
          docsList(
            'A mailbox: change its proxy address to a temporary one and then back, so that it is synced again. Allow up to 24 hours.',
            'A public folder: check that it exists in Exchange Online too. The script `Sync-ModernMailPublicFolder` copies it there.',
            'A dynamic distribution group: it cannot be synced. Make a mail contact in Exchange Online with the same address.',
          ),
        ],
      },
    ],
    again:
      'Not with the same address. If the administrator has corrected something, wait a day, because Microsoft allows itself up to 24 hours for such a change.',
    alike: [
      [
        '`550 5.1.10`',
        'The same finding, made <smtp5505110>inside the organization</smtp5505110>.',
      ],
      ['`550 5.1.1`', 'The address does not exist, <smtp550511>at any other server</smtp550511>.'],
      ['`550 5.7.504`', 'Microsoft 365 again, with the same sentence and the same cause.'],
      [
        '`550 5.7.1`',
        'The address exists, but <smtp550571Microsoft>you may not write to it</smtp550571Microsoft>.',
      ],
      [
        '`554 5.7.1 Relay access denied`',
        'A server that is <smtp554571Relay>not responsible</smtp554571Relay> for the domain.',
      ],
    ],
    decoder:
      'If the line in your report looks a little different, paste it into the <toolBounceDecoder>decoder</toolBounceDecoder>.',
    sources: [
      BOUNCE_SOURCES.MICROSOFT_5_4_1,
      BOUNCE_SOURCES.MICROSOFT_EDGE_BLOCKING,
      BOUNCE_SOURCES.MICROSOFT_LIST,
    ],
  },
)
