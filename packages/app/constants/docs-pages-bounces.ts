import {
  BOUNCE_CODES,
  BOUNCE_RECEIVER_NAMES,
  BOUNCE_RECEIVERS,
} from '@/constants/bounce-codes'
import { BOUNCE_SOURCES } from '@/constants/bounce-sources'
import { DOCS_TEXT, docsCode, docsList, docsTable, docsText } from '@/constants/docs'
import { DOCS_BOUNCE_HUB } from '@/constants/docs-bounce-heads'
import {
  DOCS_BOUNCES_READ_ON,
  docsBounceSourceLinks,
  docsBounceSourceList,
} from '@/constants/docs-bounces'
import { bounceCodeLine, bounceCodeName } from '@/lib/bounce-codes'
import { dashboardDay } from '@/lib/dashboard-format'
import type { BounceCode, BounceSource } from '@/types/interfaces/bounce-codes'
import type { DocsPage, DocsSection } from '@/types/interfaces/docs'
import type { BounceReceiver } from '@/types/types/bounce-codes'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'

export const DOCS_BOUNCES_SHARED_TABLE: BounceReceiver[] = [
  BOUNCE_RECEIVERS.APPLE,
  BOUNCE_RECEIVERS.XFINITY,
  BOUNCE_RECEIVERS.GMX,
  BOUNCE_RECEIVERS.IONOS,
  BOUNCE_RECEIVERS.T_ONLINE,
]

export const DOCS_BOUNCES_HUB_SOURCES: BounceSource[] = [
  BOUNCE_SOURCES.RFC_5321_REPLIES,
  BOUNCE_SOURCES.RFC_5321_RETRIES,
  BOUNCE_SOURCES.RFC_3463,
  BOUNCE_SOURCES.IANA_CODES,
  BOUNCE_SOURCES.GOOGLE_LIST,
  BOUNCE_SOURCES.GOOGLE_GUIDELINES,
  BOUNCE_SOURCES.MICROSOFT_LIST,
  BOUNCE_SOURCES.OUTLOOK_TROUBLESHOOTING,
  BOUNCE_SOURCES.OUTLOOK_POLICIES,
  BOUNCE_SOURCES.YAHOO_LIST,
  BOUNCE_SOURCES.APPLE,
  BOUNCE_SOURCES.XFINITY,
  BOUNCE_SOURCES.GMX,
  BOUNCE_SOURCES.IONOS,
  BOUNCE_SOURCES.T_ONLINE,
  BOUNCE_SOURCES.AMAZON_SMTP,
  BOUNCE_SOURCES.POSTFIX_PARAMETERS,
]

const codesOf = (...receivers: BounceReceiver[]): BounceCode[] =>
  BOUNCE_CODES.filter(({ receiver }) => receivers.includes(receiver))

const rowOf = (code: BounceCode): string[] => [
  `\`${bounceCodeName(code)}\``,
  `\`${code.texts[0]}\``,
  bounceCodeLine(code),
]

const receiverSection = (receiver: BounceReceiver): DocsSection => ({
  id: receiver,
  title: BOUNCE_RECEIVER_NAMES[receiver],
  blocks: [
    docsTable(
      `Bounce codes: ${BOUNCE_RECEIVER_NAMES[receiver]}`,
      ['Code', 'The message contains', 'What happened'],
      codesOf(receiver).map(rowOf),
    ),
  ],
})

export const DOCS_PAGE_BOUNCES: DocsPage = {
  ...DOCS_BOUNCE_HUB,
  links: docsBounceSourceLinks(DOCS_BOUNCES_HUB_SOURCES),
  sections: [
    {
      id: 'read',
      title: 'How to read a bounce',
      blocks: [
        docsText(
          'A bounce is an automatic letter. It is long, but one line in it counts: the one that starts with a number of three digits.',
        ),
        docsCode(
          DOCS_TEXT,
          '550 5.7.26 Your email has been blocked because the sender is unauthenticated.',
        ),
        docsList(
          '`550` is the reply code. Look at the first digit only: 4 means not now, 5 means no.',
          '`5.7.26` is the longer code. Its first digit says the same once more. The middle one names the area: 1 the address, 2 the mailbox, 3 the mail system, 4 the way there, 5 the conversation between the servers, 6 the content, 7 security and rules.',
          'The sentence is the part to trust. Mail servers give the same number to different things: `5.7.1` alone stands in the tables below with more than ten meanings.',
        ),
        docsText(
          'A long answer repeats the code at the start of every line, with a hyphen in all lines but the last. So `550-5.7.26` is nothing else than `550 5.7.26`.',
        ),
      ],
    },
    {
      id: 'again',
      title: 'Not now, or no',
      blocks: [
        docsList(
          'With a 4 you can wait. The server that sends for you tries again by itself, as a rule with half an hour or more in between, and gives up after four or five days. A letter that says "delayed" is only news, and you have nothing to do.',
          'With a 5 nothing is tried again. The same email to the same address brings the same answer, so something has to change first: the address, the message, your DNS or your server.',
        ),
      ],
    },
    receiverSection(BOUNCE_RECEIVERS.GMAIL),
    receiverSection(BOUNCE_RECEIVERS.MICROSOFT),
    receiverSection(BOUNCE_RECEIVERS.OUTLOOK),
    receiverSection(BOUNCE_RECEIVERS.YAHOO),
    {
      id: 'others',
      title: 'iCloud, Xfinity, GMX, IONOS and T-Online',
      blocks: [
        docsTable(
          'Bounce codes of other mailbox providers',
          ['Code', 'The message contains', 'Sent by', 'What happened'],
          codesOf(...DOCS_BOUNCES_SHARED_TABLE).map((code) => [
            `\`${bounceCodeName(code)}\``,
            `\`${code.texts[0]}\``,
            BOUNCE_RECEIVER_NAMES[code.receiver],
            bounceCodeLine(code),
          ]),
        ),
      ],
    },
    receiverSection(BOUNCE_RECEIVERS.AMAZON),
    {
      id: BOUNCE_RECEIVERS.ANY,
      title: BOUNCE_RECEIVER_NAMES[BOUNCE_RECEIVERS.ANY],
      blocks: [
        docsText(
          'Companies, universities and web hosts often run Postfix, Exim or Dovecot. These are their usual words:',
        ),
        docsTable(
          'Bounce codes of any mail server',
          ['Code', 'The message contains', 'What happened'],
          codesOf(BOUNCE_RECEIVERS.ANY).map(rowOf),
        ),
      ],
    },
    {
      id: 'list',
      title: 'When a whole list bounces',
      blocks: [
        docsText(
          'Read a few of the sentences before you delete anything. If they talk about your domain, your server or your DNS, the addresses are fine and the fault is yours. One missing record can bring back a thousand emails.',
        ),
        docsText('If they talk about the mailbox, the address has to go:'),
        docsList(
          'Yahoo wants list owners to have a rule for removing addresses that answer with a 5.',
          'Outlook.com forbids sending the same message again after a 5, and any further email after several of them.',
          'Google asks you to unsubscribe people automatically when their email has come back more than once.',
        ),
        docsText(
          `${PRODUCT_NAME} does this for you: an address that was refused for good goes on your <suppressions>suppression list</suppressions> and gets no more email.`,
        ),
      ],
    },
    {
      id: 'decoder',
      title: 'Let the decoder read it',
      blocks: [
        docsText(
          'Paste the whole letter, a line of a log or only the number into the <toolBounceDecoder>bounce message decoder</toolBounceDecoder>. It finds the code, the server that answered and the recipient, and says what to do next. What you paste stays in your browser.',
        ),
      ],
    },
    {
      id: 'sources',
      title: 'Where this comes from',
      blocks: [
        docsText(
          `The codes come from the mailbox providers and from the standards, read on ${dashboardDay(DOCS_BOUNCES_READ_ON)}. The page of each code names the sources behind it.`,
        ),
        docsBounceSourceList(DOCS_BOUNCES_HUB_SOURCES),
      ],
    },
  ],
}
