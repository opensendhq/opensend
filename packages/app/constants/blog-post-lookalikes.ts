import {
  BLOG_LOOKALIKES,
  BLOG_LOOKALIKES_CAUGHT,
  BLOG_LOOKALIKES_CHECK,
  BLOG_LOOKALIKES_GMAIL_BEFORE_LAUNCH,
  BLOG_LOOKALIKES_GMAIL_ON_LAUNCH,
  BLOG_LOOKALIKES_ICLOUD_ON_REPORT,
  BLOG_LOOKALIKES_MADE,
  BLOG_LOOKALIKES_NO_SUCH_ENDING,
  BLOG_LOOKALIKES_ON,
  BLOG_LOOKALIKES_OTHER_ENDING,
  BLOG_LOOKALIKES_PARKED_TOGETHER,
} from '@/constants/blog-data-lookalikes'
import { DOCS_TS, docsCode, docsList, docsNote, docsTally, docsText } from '@/constants/docs'
import { BLOG_COVER_STICKER_LOOKALIKES } from '@/constants/blog-cover-stickers'
import { BLOG_COVER_SCENES } from '@/constants/blog-cover-scenes'
import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import type { BlogPost } from '@/types/interfaces/blog'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { BLOG_LINKS } from '@/constants/blog-links'
import { blogTotal } from '@/lib/blog-data'
import { At } from '@phosphor-icons/react'
import { blogDate } from '@/lib/blog'

const [outlook, gmail, icloud, hotmail, yahoo] = BLOG_LOOKALIKES

const registered: number = blogTotal(BLOG_LOOKALIKES.map((entry) => entry.registered))

const takesMail: number = blogTotal(BLOG_LOOKALIKES.map((entry) => entry.takesMail))

const refusesMail: number = blogTotal(BLOG_LOOKALIKES.map((entry) => entry.refusesMail))

const addressOnly: number = blogTotal(BLOG_LOOKALIKES.map((entry) => entry.addressOnly))

const brandHeld: number = blogTotal(BLOG_LOOKALIKES.map((entry) => entry.brandHeld))

export const BLOG_POST_LOOKALIKES: BlogPost = {
  slug: BLOG_SLUGS.LOOKALIKES,
  title: () => 'Who gets the email you send to gmial.com',
  description: () =>
    `All ${registered} one-slip misspellings of Gmail, Yahoo, Hotmail, Outlook and iCloud are registered. Who holds them, which can take your mail, and what to do about it.`,
  published: '2026-12-22',
  author: BLOG_AUTHOR_IDS.ARTA,
  topics: [BLOG_TOPIC_IDS.RESEARCH],
  tags: [BLOG_TAG_IDS.EMAIL_ADDRESSES, BLOG_TAG_IDS.DNS, BLOG_TAG_IDS.SECURITY],
  cover: {
    tone: FEATURE_TONES.AMBER,
    scene: BLOG_COVER_SCENES.LINE,
    icons: [At],
    words: [() => 'ada@gm', () => 'ia', () => 'l.com'],
    stickers: [BLOG_COVER_STICKER_LOOKALIKES],
  },
  links: BLOG_LINKS,
  tldr: () => [
    `We wrote down every name that one slip of the finger makes of five big mailbox providers. All ${registered} of them in .com, .net and .org are registered.`,
    `${takesMail} name a server that takes their mail. Another ${addressOnly} have only a web address, which a sending server tries as well.`,
    `${refusesMail} refuse mail outright, and ${yahoo.refusesMail} of those are lookalikes of Yahoo.`,
    `${BLOG_LOOKALIKES_GMAIL_ON_LAUNCH} of Gmail's lookalikes were registered on the day Gmail was announced.`,
    'Ask "Did you mean gmail.com?" in your form, and send nothing private to an address nobody has confirmed.',
  ],
  sections: () => [
    {
      id: 'taken',
      title: 'Every one of them is taken',
      blocks: [
        docsText(
          'Type `gmail.com` in a hurry and it comes out as `gmial.com`, `gmal.com` or `gmaill.com`. We made every version of `gmail.com`, `yahoo.com`, `hotmail.com`, `outlook.com` and `icloud.com` that one slip gives: a letter left out, typed twice, swapped with the next one or replaced by the key beside it, and the usual wrong endings.',
        ),
        docsText(
          `That is ${BLOG_LOOKALIKES_MADE} names. ${BLOG_LOOKALIKES_NO_SUCH_ENDING} have an ending that does not exist, such as \`.con\`, so mail to them fails at once. ${BLOG_LOOKALIKES_OTHER_ENDING} end in \`.co\`, \`.cm\` or \`.om\`. The other ${registered} end in \`.com\`, \`.net\` or \`.org\`, and the registries list every one of them as registered.`,
        ),
      ],
    },
    {
      id: 'take-mail',
      title: 'Which of them can take mail',
      blocks: [
        docsTally({
          caption: 'Lookalikes that name a server for their mail',
          unit: 'One square is one registered lookalike. A filled one names a mail server.',
          head: ['Lookalikes of', 'With a mail server'],
          groups: [
            {
              id: 'providers',
              rows: BLOG_LOOKALIKES.map((entry) => ({
                id: entry.id,
                label: entry.provider,
                value: `${entry.takesMail} of ${entry.registered}`,
                count: entry.takesMail,
                total: entry.registered,
              })),
            },
          ],
        }),
        docsList(
          `<b>${takesMail} name a mail server.</b> Your message is handed over and you hear nothing more. Whoever runs that server decides whether anybody reads it.`,
          `<b>${addressOnly} have a web address and no mail server.</b> The mail standard tells a sending server to try the address itself, so the message may still be taken there.`,
          `<b>${refusesMail} refuse all mail</b> with a record called a null MX. This is the kind one: your message comes straight back and the sender learns of the slip.`,
          `<b>${registered - takesMail - addressOnly - refusesMail} gave no usable answer</b> on the day we asked.`,
        ),
        docsText(
          '`gmial.com` itself is one of the second kind. Asked for its mail server, one public resolver answers with an error and another with an empty list, and there is a web address behind the name. We did not connect to it, so we cannot say what it does with a message. Its neighbour `gamil.com` does name a mail server.',
        ),
      ],
    },
    {
      id: 'first-day',
      title: 'Twelve were taken on the first day',
      blocks: [
        docsText(
          `Registries also say when a name was registered, and two dates stand out. Google announced Gmail on April 1, 2004. ${BLOG_LOOKALIKES_GMAIL_BEFORE_LAUNCH} of its ${gmail.registered} lookalikes were registered before that, \`gmial.com\` among them. ${BLOG_LOOKALIKES_GMAIL_ON_LAUNCH} were registered that very day.`,
        ),
        docsText(
          `The same thing happened to iCloud. ${BLOG_LOOKALIKES_ICLOUD_ON_REPORT} of its ${icloud.registered} were registered on April 28, 2011, within a day of the first report that Apple had bought \`icloud.com\`. Apple said what it was for on June 6, more than five weeks later.`,
        ),
      ],
    },
    {
      id: 'who',
      title: 'Who holds them',
      blocks: [
        docsList(
          `<b>The providers themselves, in part.</b> ${brandHeld} of the ${registered} are registered through three firms that look after brand names, MarkMonitor, CSC and Com Laude. That covers ${yahoo.brandHeld} of Yahoo's ${yahoo.registered}, ${hotmail.brandHeld} of Hotmail's ${hotmail.registered}, ${gmail.brandHeld} of Gmail's ${gmail.registered}, and only ${outlook.brandHeld} of Outlook's ${outlook.registered}.`,
          '<b>Honest names that happen to be close.</b> `mail.com` is a mailbox provider of its own, `ymail.com` belongs to Yahoo and `cloud.com` to a software company.',
          `<b>People we cannot name.</b> ${BLOG_LOOKALIKES_PARKED_TOGETHER} of the ${takesMail} with a mail server all name the same one, \`park-mx.above.com\`.`,
        ),
      ],
    },
    {
      id: 'reading',
      title: 'Is anybody reading it?',
      blocks: [
        docsText(
          'The best answer is from 2017, when two researchers at Carnegie Mellon University registered 76 lookalike domains and waited. Millions of messages came in over seven months, most of them spam. In between was real mail: they worked out that three of their domains alone would get about 3,585 messages a year meant for somebody else, and found visa documents and medical records among them.',
        ),
        docsText(
          'Then they turned it around and sent bait to 7,269 lookalikes held by others. 15 messages were opened and two of the baits were touched. Their conclusion was that the threat "appears to remain theoretical". So a slip mostly costs you the reader. Now and then it also hands a stranger something private.',
        ),
        docsText(
          'Where the stakes are higher, so is the interest. In July 2023 it came out that millions of emails for the American military had gone to Mali over the years, because `.ml` is one letter short of `.mil`.',
        ),
      ],
    },
    {
      id: 'what-to-do',
      title: 'What to do in your own form',
      blocks: [
        docsList(
          '<b>Ask, and never correct.</b> Show "Did you mean gmail.com?" as something to press. Some lookalikes are real, and a person with an address at `mail.com` knows their own name.',
          '<b>Confirm before you send anything that matters.</b> The first message to a new address should carry a code or a link and nothing else: no name, no order, no invoice.',
          '<b>Stop at the first hard bounce.</b> An address that does not exist today rarely exists tomorrow. <suppressions>A suppression list</suppressions> does this for you.',
        ),
        docsText(
          `This is enough to ask the question. It catches ${BLOG_LOOKALIKES_CAUGHT} of our ${BLOG_LOOKALIKES_MADE} names. What it leaves alone are the three real ones and those with the whole ending swapped, such as \`gmail.net\`.`,
        ),
        docsCode(DOCS_TS, BLOG_LOOKALIKES_CHECK),
        docsText(
          'The other half of the job is a good check of the address itself. <postValidators>We compared 13 of them</postValidators>.',
        ),
      ],
    },
    {
      id: 'method',
      title: 'How we looked',
      blocks: [
        docsText(
          `On ${blogDate(BLOG_LOOKALIKES_ON)} we asked the DNS for the mail servers and addresses of each name, and the registries of .com, .net and .org for its registration date and registrar. A name whose MX record cannot work, such as one that points at \`localhost\`, is counted as giving no usable answer.`,
        ),
        docsNote(
          'We sent no mail to any of these domains and opened no connection to them. That a domain can take mail says nothing about what its owner does with it.',
        ),
      ],
    },
  ],
  references: [
    {
      title: 'Email Typosquatting, by Janos Szurdi and Nicolas Christin, IMC 2017',
      url: 'https://janos.szurdi.com/content/academicpapers/emailtypo-imc17.pdf',
      publisher: 'Carnegie Mellon University',
    },
    {
      title: 'Google Gets the Message, Launches Gmail, April 1, 2004',
      url: 'https://googlepress.blogspot.com/2004/04/google-gets-message-launches-gmail.html',
      publisher: 'Google',
    },
    {
      title: 'Apple Purchases iCloud.com for $4.5 Million?, April 2011',
      url: 'https://www.macrumors.com/2011/04/28/apple-purchases-icloud-com-for-4-5-million/',
      publisher: 'MacRumors',
    },
    {
      title: 'Apple Introduces iCloud, June 6, 2011',
      url: 'https://www.apple.com/newsroom/2011/06/06Apple-Introduces-iCloud/',
      publisher: 'Apple',
    },
    {
      title: 'Typo sends millions of US military emails to Russian ally Mali, July 2023',
      url: 'https://www.bbc.com/news/world-us-canada-66226873',
      publisher: 'BBC News',
    },
    {
      title: 'RFC 5321: Simple Mail Transfer Protocol, section 5.1',
      url: 'https://www.rfc-editor.org/rfc/rfc5321.html',
      publisher: 'IETF',
    },
    {
      title: 'RFC 7505: a "Null MX" for domains that accept no mail',
      url: 'https://www.rfc-editor.org/rfc/rfc7505.html',
      publisher: 'IETF',
    },
  ],
}
