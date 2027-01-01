import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import { DOCS_BASH, docsCode, docsList, docsTable, docsText } from '@/constants/docs'
import { DOCS_BOUNCE_HEADS } from '@/constants/docs-bounce-heads'
import { docsBounceGuide } from '@/constants/docs-bounces'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_BOUNCE_SMTP_451_4_7_1: DocsPage = docsBounceGuide(
  DOCS_BOUNCE_HEADS['smtp-451-4-7-1'],
  {
    message: `451 4.7.1 Greylisting in action, please come back in 00:30:00

451 4.7.1 Greylisted, see http://postgrey.schweikert.ch/help/example.com.html`,
    means: [
      docsText(
        'The idea is simple. Programs that send spam often do not come back after a refusal, and real mail servers do. So the receiving server notes three things, which are the address of your server, the sender and the recipient. When the same three come back a little later, it lets the email in.',
      ),
      docsText('It says nothing bad about you, and nobody has read your message.'),
    ],
    cause: [
      docsText('Where did you see the message? That decides whether you have to do something.'),
      docsTable(
        'Where the message turned up',
        ['You saw it', 'What it means'],
        [
          [
            'In the log of your server or sending service, as deferred',
            'All is well. The email waits in the queue.',
          ],
          [
            'In your mail program, at the moment you pressed Send',
            'Your program delivers by itself and does not sign in. Turn on encryption and the sign-in for the outgoing server.',
          ],
          [
            'In the log of your website or script',
            'Your code talks to the other server directly and gives up after one try. It needs a mail server in between, or a second try.',
          ],
          [
            'Again and again for the same email, for hours',
            'Each try comes from another IP address, so the server never recognizes you.',
          ],
        ],
      ),
    ],
    fixes: [
      {
        id: 'wait',
        title: 'How long it takes',
        blocks: [
          docsText(
            'The pause is often 5 minutes, as in cPanel and in Postgrey, or up to half an hour. What counts after that is when your own server tries again. Some wait an hour or longer. On a server with Postfix you can look at the queue and start a try by hand:',
          ),
          docsCode(
            DOCS_BASH,
            `postqueue -p
postqueue -f`,
          ),
        ],
      },
      {
        id: 'recurring',
        title: 'If it keeps delaying your mail',
        blocks: [
          docsList(
            'Send from the same IP address each time. A new one starts from zero.',
            'Publish an SPF record that lists your server. cPanel lets such senders through without the pause by default.',
            'For sign-in codes and other mail that cannot wait, ask the recipient to put your server on the list of trusted hosts.',
          ),
        ],
      },
      {
        id: 'microsoft',
        title: '451 4.7.500 at Microsoft 365',
        blocks: [
          docsText(
            'The text here is "Access denied, please try again later", and the number can be anything up to 4.7.699. Microsoft 365 slows an IP address down that suddenly sends a lot more than it used to. It goes away over a few days as Microsoft gets to know the address. Until then, send less and keep the amount even.',
          ),
        ],
      },
    ],
    again:
      'That is the whole point, and your server knows it. By the standard it should keep trying for four to five days. Do not press Send a second time: the recipient would get the email twice.',
    alike: [
      [
        '`421 4.7.0 [TSS04]`',
        'Yahoo waits because of <smtp421470Tss04>volume or complaints</smtp421470Tss04>, not because you are new.',
      ],
      ['`421 4.7.28`', 'Gmail has <smtp4214728>set a limit for you</smtp4214728>.'],
      [
        '`450 4.7.1 Client host rejected: cannot find your reverse hostname`',
        'This one does not pass by waiting: your IP address <smtp5505725>has no name</smtp5505725>.',
      ],
      [
        '`451 4.3.0`, `421 4.3.0`',
        'The other server has trouble of its own. Waiting helps here too.',
      ],
    ],
    decoder:
      'Not sure whether your error will pass? The <toolBounceDecoder>decoder</toolBounceDecoder> says temporary or lasting first.',
    sources: [
      BOUNCE_SOURCES.POSTGREY,
      BOUNCE_SOURCES.AXWAY_GREYLISTING,
      BOUNCE_SOURCES.ESET_GREYLISTING,
      BOUNCE_SOURCES.CPANEL_GREYLISTING,
      BOUNCE_SOURCES.RFC_6647,
      BOUNCE_SOURCES.RFC_5321_RETRIES,
      BOUNCE_SOURCES.MICROSOFT_4_7_500,
      BOUNCE_SOURCES.POSTFIX_QUEUE,
    ],
  },
)
