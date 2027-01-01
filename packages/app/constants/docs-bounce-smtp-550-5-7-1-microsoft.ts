import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import { docsSteps, docsTable, docsText } from '@/constants/docs'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsBounceGuide } from '@/constants/docs-bounces'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_BOUNCE_SMTP_550_5_7_1_MICROSOFT: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-550-5-7-1-microsoft'],
  {
    message: `Remote Server returned '<xxxxxxxx> #5.7.1 smtp;550 5.7.1
RESOLVER.RST.AuthRequired; authentication required [Stage: CreateMessage]'`,
    means: [
      docsText(
        'The address exists, but a setting keeps you out. Most often you wrote to a group, a shared folder or a mailbox that takes mail only from inside its own organization. "Authentication required" does not mean that you should sign in somewhere. Microsoft writes that the sender typically cannot fix this.',
      ),
    ],
    cause: [
      docsText('The words after the number say which setting it is:'),
      docsTable(
        'The texts of 5.7.1 at Microsoft 365',
        ['The text says', 'What it means', 'Who can change it'],
        [
          [
            '`RESOLVER.RST.AuthRequired`, or the codes 5.7.12, 5.7.133 and 5.7.134',
            'The recipient takes no mail from outside.',
            'The administrator over there, for a group also its owner',
          ],
          [
            '`Delivery not authorized`, or 5.7.124',
            'Only some people may write to this group, or a rule stopped the message.',
            'The owner of the group or the administrator',
          ],
          [
            '`blocked using Blocklist 1`',
            'Microsoft has blocked the IP address of your mail server.',
            'You: <smtp55057606>ask for the removal</smtp55057606>',
          ],
          [
            '`Unable to relay`',
            'The MX record of the domain leads to a server that does not take its mail.',
            'Whoever runs the domain: <smtp554571Relay>relay access denied</smtp554571Relay>',
          ],
          [
            '`Client was not authenticated`',
            'A printer or an app sent without signing in.',
            'You: <smtp5305757>530 5.7.57</smtp5305757>',
          ],
        ],
      ),
    ],
    fixes: [
      {
        id: 'sender',
        title: 'If you sent the email',
        blocks: [
          docsSteps(
            'Call the person, or write to another address of theirs.',
            'Give them the code, the address you wrote to and the name of the group, if the report names one. Their administrator needs all three.',
            'If the group belongs to your own organization, open the report in Outlook, double-click the group on the To line and choose Contact. That shows who owns it. Ask that person to let you write to it.',
          ),
          docsText(
            'A group with more than 5,000 members is a special case. Microsoft 365 wants a moderator to approve each message to it, so ask the moderator or join the group.',
          ),
        ],
      },
      {
        id: 'admin',
        title: 'If you run the other side',
        blocks: [
          docsText('To open a group to people outside, go to the Exchange admin center:'),
          docsSteps(
            'Open Recipients, then Groups, and choose the group.',
            'On its Settings tab, press Edit delivery management.',
            'Choose Allow messages from people inside and outside my organization, then Save changes.',
          ),
          docsText(
            'For a single mailbox, open Recipients, Mailboxes and the mailbox, press Manage message delivery restriction and clear Require senders to be authenticated. To let in one outsider only, make a mail contact for them and add it to the allowed senders.',
          ),
          docsText(
            'If nobody from outside gets through to anyone, look at the mail flow rules and at your MX record. Microsoft supports one MX record for a domain, and it ends in `mail.protection.outlook.com` or `mx.microsoft`.',
          ),
        ],
      },
    ],
    again:
      'No. The answer stays the same until somebody on the other side has changed the setting. Send the email again once they tell you so.',
    alike: [
      [
        '`550 5.7.1 ... likely unsolicited email`',
        'That is <smtp550571Gmail>Gmail</smtp550571Gmail>, and it is about spam.',
      ],
      [
        '`550 5.7.1 ... block list (S3150)`',
        'That is <smtp550S3140>Outlook.com</smtp550S3140>, and it is about your IP address.',
      ],
      ['`550 5.4.1`', 'Nobody has the address: <smtp550541>recipient address rejected</smtp550541>.'],
      [
        '`550 5.7.520`',
        'Your own organization does not allow mail to be forwarded to the outside.',
      ],
    ],
    decoder:
      'Reports from Exchange are long. Paste one into the <toolBounceDecoder>decoder</toolBounceDecoder> to get at the line that counts.',
    sources: [
      BOUNCE_SOURCES.MICROSOFT_5_7_1,
      BOUNCE_SOURCES.MICROSOFT_LIST,
      BOUNCE_SOURCES.MICROSOFT_5_7_133,
      BOUNCE_SOURCES.MICROSOFT_5_7_134,
    ],
  },
)
