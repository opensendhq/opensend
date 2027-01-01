import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import { docsList, docsSteps, docsTable, docsText } from '@/constants/docs'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsBounceGuide } from '@/constants/docs-bounces'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_BOUNCE_SMTP_552_5_2_2: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-552-5-2-2'],
  {
    message: `552 5.2.2 The recipient's inbox is out of storage space and inactive.

452 4.2.2 The recipient's inbox is out of storage space.`,
    means: [
      docsText(
        'You did nothing wrong, and neither did your server. The address is right and the account exists. Gmail sends the code with the 4 as long as there is hope, and the one with the 5 when nobody has used the account for some time.',
      ),
    ],
    cause: [
      docsText('Read on behind the number, because "full" can mean three different things:'),
      docsTable(
        'What is full',
        ['The text', 'What is full'],
        [
          ['`out of storage space`', 'The Google account of the recipient'],
          [
            '`554 5.2.2 mailbox full` with `QuotaExceededException`',
            'A mailbox or a public folder at Microsoft 365',
          ],
          [
            '`Quota exceeded (mailbox for user is full)`',
            'A mailbox at a hosting company that uses Dovecot',
          ],
          [
            '`452 4.3.1 Insufficient system storage`',
            'The disk of the whole server. Its administrator has to act, not the recipient.',
          ],
          [
            '`submission quota was exceeded`',
            'Nothing. You wrote to more than 10,000 people in a day from Microsoft 365 and have to wait.',
          ],
        ],
      ),
    ],
    fixes: [
      {
        id: 'sender',
        title: 'If you sent the email',
        blocks: [
          docsText(
            'Call the person or write to another address. An email about the full mailbox would come back as well. Send your message again once they have made room. If it is from a newsletter, leave the address out next time: a mailbox that stays full for weeks usually has no reader.',
          ),
        ],
      },
      {
        id: 'gmail',
        title: 'If it is your Gmail',
        blocks: [
          docsSteps(
            'Empty Trash and Spam. Both count until they are empty.',
            'Search for `has:attachment larger:10M` and delete what you no longer need. Then empty the trash again.',
            'Look at Google Drive and Google Photos too. They share the 15 GB with Gmail, and so does a WhatsApp backup.',
            'Give it time. Google says that the numbers can take 48 to 72 hours to follow after you deleted a lot.',
          ),
        ],
      },
      {
        id: 'outlook',
        title: 'If it is your Outlook.com',
        blocks: [
          docsSteps(
            'Open Settings, then Account, then Storage. You see how much each folder takes.',
            'Delete there what is older than 3, 6 or 12 months.',
            'Empty Deleted Items, which counts as well until you do.',
          ),
          docsList(
            'A free account has 15 GB for email.',
            'The cloud storage of the account is counted apart. If that one is full, Outlook.com takes no email either, even with room in the mailbox.',
          ),
        ],
      },
    ],
    again:
      'After a 452 your server does so by itself for some days. After a 552 it has stopped, so wait for word from the recipient and then send a new message.',
    alike: [
      [
        '`450 4.2.1`, `550 5.2.1`',
        'Gmail: the person gets too much email at once, or the account is inactive.',
      ],
      [
        '`552 5.3.4`',
        'Not the mailbox but <smtp552534>your message is too big</smtp552534>.',
      ],
      ['`550 5.1.1`', 'The mailbox <smtp550511>does not exist</smtp550511>.'],
    ],
    decoder:
      'The <toolBounceDecoder>decoder</toolBounceDecoder> also says whose storage is meant.',
    sources: [
      BOUNCE_SOURCES.GOOGLE_LIST,
      BOUNCE_SOURCES.GOOGLE_STORAGE,
      BOUNCE_SOURCES.OUTLOOK_STORAGE,
      BOUNCE_SOURCES.MICROSOFT_5_2_2,
      BOUNCE_SOURCES.MICROSOFT_QUOTA,
      BOUNCE_SOURCES.DOVECOT_QUOTA,
      BOUNCE_SOURCES.POSTFIX_CHECKS,
      BOUNCE_SOURCES.RFC_5321_RETRIES,
    ],
  },
)
