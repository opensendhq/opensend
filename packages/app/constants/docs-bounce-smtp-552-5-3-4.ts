import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import { DOCS_BASH, docsCode, docsList, docsSteps, docsTable, docsText } from '@/constants/docs'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsBounceGuide } from '@/constants/docs-bounces'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_BOUNCE_SMTP_552_5_3_4: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-552-5-3-4'],
  {
    message: `552 5.3.4 Your message exceeded Google's message size limits.

552 5.3.4 Message size exceeds fixed limit`,
    means: [
      docsText(
        'Every server on the way has a limit of its own, and the smallest one counts. So an email can leave your mailbox without a word and still be refused at the other end. Your mail program shows the size of the file, while the servers measure what is sent, and that is about a third more: files are turned into text for the journey.',
      ),
    ],
    cause: [
      docsText('Add up all attachments and the pictures in your signature, then compare:'),
      docsTable(
        'How big an email may be',
        ['The mailbox', 'The limit', 'Largest file that fits, about'],
        [
          ['Gmail, private account', '25 MB of attachments to send', '25 MB'],
          [
            'Google Workspace',
            '50 MB (Enterprise Standard) or 70 MB (Enterprise Plus) to receive, measured after encoding',
            '36 MB or 51 MB',
          ],
          [
            'Microsoft 365',
            '36 MB to receive unless the administrator chose another number, up to 150 MB',
            '26 MB',
          ],
          ['Yahoo and AOL', 'about 25 MB of attachments', '25 MB'],
          ['Xfinity', '15 MB', '11 MB'],
          ['A server with Postfix, as installed', '10,240,000 bytes', '7 MB'],
        ],
      ),
      docsText(
        'The same code can also be about the header, which holds the addresses and the technical lines. Then the text has the word "header" in it, and a smaller attachment does not help.',
      ),
    ],
    fixes: [
      {
        id: 'send',
        title: 'Get the file across',
        blocks: [
          docsSteps(
            'Upload the file to a cloud storage and send the link. Gmail does this by itself for files over its limit.',
            'If it has to be an attachment, save the PDF or the pictures in a smaller version, or spread the files over several emails.',
            'Take out what travels along unseen: old attachments further down in a reply, and large logos.',
          ),
        ],
      },
      {
        id: 'header',
        title: 'If it is about the header',
        blocks: [
          docsList(
            'Put a long list of recipients into a group, or send to fewer people at once.',
            'Shorten the subject.',
            'Start a new message in place of a reply that has gone back and forth for months. Microsoft 365 takes 256 KB of header lines and no more.',
          ),
        ],
      },
      {
        id: 'server',
        title: 'If the server is yours',
        blocks: [
          docsText('With Postfix, raise the limit to about 50 MB and load the setting:'),
          docsCode(
            DOCS_BASH,
            `postconf -e 'message_size_limit = 52428800'
postfix reload`,
          ),
          docsText(
            'The limit for a mailbox must not be smaller than the one for a message, so look at `mailbox_size_limit` and `virtual_mailbox_limit` as well. In Microsoft 365, the size is set for each mailbox in the Exchange admin center.',
          ),
        ],
      },
    ],
    again:
      'Not with the same attachment, since its size stays the same. With a link in its place, the email is small enough for everybody.',
    alike: [
      [
        '`552 5.2.2`',
        'Your email has the right size, but <smtp552522>the mailbox is full</smtp552522>.',
      ],
      [
        '`552 5.7.0 ... potential security issue`',
        'Gmail does not take this kind of file, such as a program. A smaller one is refused too.',
      ],
      ['`452 4.3.1 Insufficient system storage`', 'The other server is short of disk space.'],
      ['`452 4.5.3`', 'Too many recipients in one go.'],
    ],
    decoder:
      'Is the code buried in a long report? The <toolBounceDecoder>decoder</toolBounceDecoder> finds the line, and the server whose limit it was.',
    sources: [
      BOUNCE_SOURCES.GOOGLE_LIST,
      BOUNCE_SOURCES.GOOGLE_ATTACHMENTS,
      BOUNCE_SOURCES.GOOGLE_RECEIVING,
      BOUNCE_SOURCES.GOOGLE_BLOCKED_FILES,
      BOUNCE_SOURCES.MICROSOFT_LIMITS,
      BOUNCE_SOURCES.YAHOO_FAQ,
      BOUNCE_SOURCES.XFINITY,
      BOUNCE_SOURCES.POSTFIX_PARAMETERS,
      BOUNCE_SOURCES.POSTFIX_CHECKS,
    ],
  },
)
