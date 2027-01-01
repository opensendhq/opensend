import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import { docsSteps, docsTable, docsText } from '@/constants/docs'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsBounceGuide } from '@/constants/docs-bounces'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_BOUNCE_SMTP_550_5_7_708: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-550-5-7-708'],
  {
    message: '550 5.7.708 Access denied, traffic not accepted from this IP.',
    means: [
      docsText(
        'The email never left Microsoft. The IP address it came from has a low reputation there, and that is mostly the lot of new customers: trials, and subscriptions that are a few days old, above all when a program or a script does the sending. The recipient did nothing and knows nothing about it.',
      ),
    ],
    cause: [
      docsText('Four codes look alike here, and only the first one goes away by itself:'),
      docsTable(
        'Why Microsoft 365 does not let you send',
        ['Code', 'The text', 'What it is'],
        [
          [
            '5.7.708',
            '`traffic not accepted from this IP`',
            'A trial, or a subscription that is only days old',
          ],
          [
            '5.7.705',
            '`tenant has exceeded threshold`',
            'Your organization sent too much spam or bulk mail, often through a server or an administrator account that was broken into',
          ],
          [
            '5.7.750',
            '`Client blocked from sending from unregistered domain`',
            'You send a lot with a domain that is not registered in your Microsoft 365',
          ],
          [
            '5.1.8',
            '`Access denied, bad outbound sender`',
            'One account passed its sending limit and is suspected of spam',
          ],
        ],
      ),
    ],
    fixes: [
      {
        id: 'new',
        title: '5.7.708: a new subscription',
        blocks: [
          docsSteps(
            'If you are on a trial, buy a subscription or turn the trial into a paid one.',
            'Wait. Microsoft says that the block typically ends by itself within a few days of that.',
            'Still blocked after a week? Open a case with Microsoft Support. Only an administrator can do that.',
          ),
        ],
      },
      {
        id: 'spam',
        title: '5.7.705 and 5.1.8: spam went out',
        blocks: [
          docsSteps(
            'Assume that an account was broken into. Change its password and turn on multifactor authentication.',
            'Look for connectors and forwarding rules that nobody in your company made, and remove them.',
            'For 5.1.8, open the Restricted entities page in the Microsoft Defender portal and unblock the user. They can usually send again within an hour.',
            'For 5.7.705, ask Microsoft Support to lift the block once the cause is gone.',
          ),
        ],
      },
      {
        id: 'domain',
        title: '5.7.750: a domain nobody registered',
        blocks: [
          docsText(
            'Add every domain you send from to Microsoft 365 and verify it. If you did, look at your connectors: one that is set up wrong causes the same error.',
          ),
        ],
      },
    ],
    again:
      'With 5.7.708, try again after a day or two, with one email and not with the whole list. With the other three it is pointless until the cause is removed.',
    alike: [
      [
        '`550 5.7.606`',
        'The other direction: Microsoft 365 takes no mail <smtp55057606>from your own server</smtp55057606>.',
      ],
      [
        '`550 5.7.350`',
        'Your email did leave, and <smtp55057350>another server</smtp55057350> refused it.',
      ],
      [
        '`550 5.7.236`',
        'You send from an onmicrosoft.com address, which reaches 100 people outside in 24 hours and no more.',
      ],
      ['`550 5.7.703`', 'Your own administrator has blocked this recipient in the Tenant Allow/Block List.'],
    ],
    decoder:
      'Four codes with one look: the <toolBounceDecoder>decoder</toolBounceDecoder> tells them apart.',
    sources: [
      BOUNCE_SOURCES.MICROSOFT_5_7_708,
      BOUNCE_SOURCES.MICROSOFT_5_1_8,
      BOUNCE_SOURCES.MICROSOFT_LIST,
    ],
  },
)
