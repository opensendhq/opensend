import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import { docsList, docsSteps, docsText } from '@/constants/docs'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsBounceGuide } from '@/constants/docs-bounces'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_BOUNCE_SMTP_550_5_1_10: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-550-5-1-10'],
  {
    message: '550 5.1.10 RESOLVER.ADR.RecipientNotFound; Recipient not found',
    means: [
      docsText(
        'The domain is right and its mail is at Microsoft 365, but the part before the @ leads to nobody. Perhaps it is a typo or an account that was closed. Perhaps Outlook filled in an old entry for you, and then the address looks right and still fails.',
      ),
    ],
    cause: [
      docsText('Put the report beside the message in your Sent Items and compare the addresses.'),
      docsList(
        'They are the same: the address is wrong, or the entry Outlook remembers for it is out of date. Send the email again as described below.',
        'They differ: the person you wrote to forwards their mail, and the forwarding leads to an address that does not exist. Tell them, because their rule has to change.',
        'You never sent such an email: a spammer put your address in the From line, and the report came to you. Microsoft calls it backscatter and says that your account was not broken into. Delete it.',
      ),
    ],
    fixes: [
      {
        id: 'resend',
        title: 'Send it again without the old entry',
        blocks: [
          docsSteps(
            'Open the report in Outlook and choose Send Again on the Report tab. In Outlook on the web, use the link above the message that sends it again.',
            'Delete the recipient from the To line.',
            'Type the first letters, pick the old suggestion with the arrow key and press Delete. That removes the entry.',
            'Type the whole address by hand, then send.',
          ),
          docsText(
            'With attachments of more than 10 MB, Send Again may be missing or fail. Open the message in Sent Items and send it from there.',
          ),
        ],
      },
      {
        id: 'admin',
        title: 'If the address is at your organization',
        blocks: [
          docsList(
            'In the Microsoft 365 admin center, open Users, then Active users, and check that the person exists and that the user name matches the address.',
            'Check that a licence with email is assigned to them.',
            'Look for a forwarding rule that leads nowhere: in the mailbox, in the settings of the user, and under Mail flow, Rules in the Exchange admin center.',
            'With mailboxes in-house as well, start a sync with `Start-ADSyncSyncCycle -PolicyType Delta` and look again.',
          ),
        ],
      },
    ],
    again:
      'Yes, once, with the address typed out in full. If the same code comes back, the address does not exist, and only the person themselves can give you the right one.',
    alike: [
      [
        '`550 5.5.0 Requested action not taken: mailbox unavailable`',
        'The same for an address that ends in outlook.com or hotmail.com.',
      ],
      [
        '`550 5.4.1`',
        'The same finding <smtp550541>at the edge of Microsoft 365</smtp550541>, before the message is read.',
      ],
      ['`550 5.1.1`', 'The address does not exist, <smtp550511>at any mail server</smtp550511>.'],
      ['`550 5.1.0`', 'Often a reply to an old message that was saved as a file.'],
      [
        '`556 5.1.10 ... (nullMX)`',
        'The same number with another meaning: the whole domain takes no mail.',
      ],
    ],
    decoder:
      'The report names the address, the server and the code in different places. The <toolBounceDecoder>decoder</toolBounceDecoder> puts them together.',
    sources: [
      BOUNCE_SOURCES.MICROSOFT_5_1_10,
      BOUNCE_SOURCES.MICROSOFT_LIST,
      BOUNCE_SOURCES.RFC_7505,
    ],
  },
)
