import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import { docsList, docsSteps, docsTable, docsText } from '@/constants/docs'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsBounceGuide } from '@/constants/docs-bounces'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_BOUNCE_SMTP_535_5_7_8: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-535-5-7-8'],
  {
    message: `535 5.7.8 Username and Password not accepted.

535 5.7.139 Authentication unsuccessful, basic authentication is disabled.

535 5.7.8 Error: authentication failed`,
    means: [
      docsText(
        'This happens between your program and your own mail server, before any email is sent. The people you wrote to have nothing to do with it. The first line comes from Google, the second from Microsoft 365 and the third from a server with Postfix.',
      ),
    ],
    cause: [
      docsText(
        'Try the same user name and password in the web mail of your provider. If that fails too, the password is wrong. If it works there, the provider does not take this kind of sign-in from a program, and the text says why:',
      ),
      docsTable(
        'What the text tells you',
        ['The text', 'What to do'],
        [
          [
            '`534 5.7.9 Application-specific password required`',
            'Google wants an app password in place of yours.',
          ],
          [
            '`534 5.7.14 Please log in through your web browser`',
            'Sign in to Google in the browser once, then try the program again.',
          ],
          [
            '`535 5.7.139 ... basic authentication is disabled`',
            'Your Microsoft 365 takes no password from programs.',
          ],
          [
            '`535 5.7.3 Authentication unsuccessful`',
            'Microsoft 365: wrong password, or SMTP sign-in is off for this mailbox.',
          ],
          [
            '`454 4.7.0 Too many sign-in attempts`',
            'Wait, and let the program keep one connection open instead of signing in for each email.',
          ],
        ],
      ),
    ],
    fixes: [
      {
        id: 'gmail',
        title: 'A private Gmail account',
        blocks: [
          docsSteps(
            'If the program offers Sign in with Google, use that, and you are done.',
            'Otherwise turn on 2-Step Verification in your Google Account.',
            'Create an app password. It has 16 characters, and you see it only once.',
            'Enter it in the program where your normal password was, with your full address as the user name.',
          ),
          docsText(
            'Google ends all app passwords when you change the password of the account. So if a program stopped sending after such a change, make a new one.',
          ),
        ],
      },
      {
        id: 'workspace',
        title: 'Google Workspace',
        blocks: [
          docsText(
            'Since 1 May 2025, programs can no longer sign in to a work or school account with its name and password. Use OAuth, or have the administrator set up the SMTP relay service at smtp-relay.gmail.com. It knows your device by its IP address and needs no password.',
          ),
        ],
      },
      {
        id: 'microsoft',
        title: 'Microsoft 365',
        blocks: [
          docsSteps(
            'In the admin center, open Users, Active users and the mailbox, then Mail and Manage email apps.',
            'Tick Authenticated SMTP and save.',
            'Check whether security defaults or a sign-in policy of your organization block it all the same.',
          ),
          docsText(
            'From the end of January 2027, Microsoft turns off sign-in with a password in all organizations, one after the other. The tick above does not stop that. An administrator can win time until 31 March 2027 for up to 50 mailboxes, with the diagnostic at `aka.ms/SMTPBasicAuthDiag`. After that, the program has to use OAuth.',
          ),
        ],
      },
      {
        id: 'hosting',
        title: 'A mailbox at a hosting company',
        blocks: [
          docsList(
            'Use the whole address as the user name, not only the part before the @.',
            'Set a new password and enter it by hand. A copied one can bring a space along.',
            'Check the name of the outgoing server and choose encryption.',
          ),
        ],
      },
    ],
    again:
      'Not with the same password. A program that keeps trying can be locked out for a while, so switch off its automatic sending until the sign-in works.',
    alike: [
      [
        '`530 5.7.57`, `530 5.7.0 Authentication required`',
        'The program <smtp5305757>did not even try to sign in</smtp5305757>.',
      ],
      [
        '`554 5.7.1 Relay access denied`',
        'The server wants a sign-in and says so <smtp554571Relay>in another way</smtp554571Relay>.',
      ],
      [
        '`454 4.7.0 Temporary authentication failure`',
        'The server could not check your password just then. Try again.',
      ],
      ['`530 5.7.0 Must issue a STARTTLS command first`', 'Turn on encryption, then sign in.'],
    ],
    decoder:
      'Programs like to wrap this error in long messages of their own. The <toolBounceDecoder>decoder</toolBounceDecoder> picks out the line that counts.',
    sources: [
      BOUNCE_SOURCES.GOOGLE_LIST,
      BOUNCE_SOURCES.GOOGLE_APP_PASSWORDS,
      BOUNCE_SOURCES.GOOGLE_DEVICES,
      BOUNCE_SOURCES.GOOGLE_RELAY_ERRORS,
      BOUNCE_SOURCES.MICROSOFT_DEVICES,
      BOUNCE_SOURCES.MICROSOFT_SMTP_AUTH,
      BOUNCE_SOURCES.MICROSOFT_SIGN_IN_REPORT,
      BOUNCE_SOURCES.MICROSOFT_BASIC_AUTH_DATES,
      BOUNCE_SOURCES.MICROSOFT_BASIC_AUTH_REMINDER,
      BOUNCE_SOURCES.POSTFIX_SIGN_IN,
      BOUNCE_SOURCES.RFC_4954,
    ],
  },
)
