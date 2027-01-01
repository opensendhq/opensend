import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import { DOCS_TEXT, docsCode, docsList, docsSteps, docsText } from '@/constants/docs'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsBounceGuide } from '@/constants/docs-bounces'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_BOUNCE_SMTP_530_5_7_57: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-530-5-7-57'],
  {
    message: `530 5.7.57 Client not authenticated to send mail.
[BN9PR03CA0329.namprd03.prod.outlook.com]`,
    means: [
      docsText(
        'The server smtp.office365.com sends only for a mailbox that has signed in. Your device reached it, so the network is fine, but it gave no user name and password, or it could not give them because the connection was not encrypted. In some reports the same code begins with 550.',
      ),
    ],
    cause: [
      docsText('Open the mail settings of the device and check three things:'),
      docsList(
        'Is there a field for user name and password, and is it filled in? If there is none, this way of sending is closed to the device.',
        'Does it offer TLS 1.2, often called STARTTLS? Microsoft 365 takes no password without it. A firmware update sometimes adds it.',
        'Does the sender address belong to the mailbox that signs in? If it does not, the next error is `5.7.60 SMTP; Client does not have permissions to send as this sender`.',
      ),
    ],
    fixes: [
      {
        id: 'sign-in',
        title: 'Let the device sign in',
        blocks: [
          docsText('These are the values Microsoft gives:'),
          docsCode(
            DOCS_TEXT,
            `Server      smtp.office365.com
Port        587
Encryption  STARTTLS, TLS 1.2 or newer
User name   the full address of the mailbox
Sender      the same address`,
          ),
          docsSteps(
            'Open the Microsoft 365 admin center, then Users, then Active users, and choose the mailbox.',
            'On the Mail tab, choose Manage email apps, tick Authenticated SMTP and save.',
            'Sign in to Outlook on the web with the same name and password, and send an email. That shows that the mailbox is not blocked.',
          ),
          docsText(
            'If your organization uses security defaults, SMTP sign-in is off for everybody. Do not turn those defaults off for a printer. Use one of the two ways below.',
          ),
        ],
      },
      {
        id: 'without',
        title: 'Two ways without a sign-in',
        blocks: [
          docsList(
            'Direct send: enter the server from the MX record of your domain, which ends in `mail.protection.outlook.com`, and port 25. It reaches people in your own organization only.',
            'SMTP relay: the same server, plus a connector in Microsoft 365 for mail that comes from your own network. It reaches everybody.',
          ),
          docsText(
            'Both need a network that lets port 25 out. Microsoft advises a static IP address for direct send, and your SPF record should list it.',
          ),
        ],
      },
      {
        id: 'passwords',
        title: 'Plan for the end of passwords',
        blocks: [
          docsText(
            'Microsoft is closing SMTP sign-in with a password, one organization after the other, from the end of January 2027. An administrator can exempt up to 50 mailboxes until 31 March 2027, with the diagnostic at `aka.ms/SMTPBasicAuthDiag`. A device that cannot do OAuth will then need one of the two ways above.',
          ),
        ],
      },
    ],
    again:
      'Only after you have changed a setting. The device sends the same commands each time and gets the same answer.',
    alike: [
      [
        '`535 5.7.3`, `535 5.7.139`',
        'The device did sign in, and <smtp535578>the sign-in was refused</smtp535578>.',
      ],
      [
        '`550 5.7.30 Basic authentication is not supported for Client Submission.`',
        'Passwords are already closed for your organization.',
      ],
      ['`530 5.7.0 Must issue a STARTTLS command first`', 'Another mail server wants encryption first.'],
      [
        '`550 5.7.1 RESOLVER.RST.AuthRequired`',
        'Not about your device: the recipient <smtp550571Microsoft>takes no mail from outside</smtp550571Microsoft>.',
      ],
    ],
    decoder:
      'Printers often show half of the error. The <toolBounceDecoder>decoder</toolBounceDecoder> makes do with the number.',
    sources: [
      BOUNCE_SOURCES.MICROSOFT_5_7_57,
      BOUNCE_SOURCES.MICROSOFT_DEVICES,
      BOUNCE_SOURCES.MICROSOFT_SMTP_AUTH,
      BOUNCE_SOURCES.MICROSOFT_BASIC_AUTH,
      BOUNCE_SOURCES.MICROSOFT_BASIC_AUTH_DATES,
      BOUNCE_SOURCES.MICROSOFT_BASIC_AUTH_REMINDER,
      BOUNCE_SOURCES.FORTINET_5_7_57,
    ],
  },
)
