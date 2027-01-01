import {
  DASHBOARD_SANDBOX_DOMAIN,
  DASHBOARD_SANDBOX_ORDER,
  DASHBOARD_TEST_KEY_PREFIX,
  dashboardSandboxAddress,
} from '@repo/api/constants/dashboard-sandbox'
import { DOCS_TS, docsCode, docsList, docsNote, docsTable, docsText } from '@/constants/docs'
import { BLOG_COVER_STICKER_INTEGRATION_TEST } from '@/constants/blog-cover-stickers'
import type { DashboardSandboxOutcome } from '@repo/api/types/types/dashboard-sets'
import { DASHBOARD_SANDBOX_OUTCOMES } from '@repo/api/constants/dashboard-sets'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { BLOG_COVER_SCENES } from '@/constants/blog-cover-scenes'
import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import type { BlogPost } from '@/types/interfaces/blog'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { BLOG_LINKS } from '@/constants/blog-links'
import { Flask } from '@phosphor-icons/react'

export const BLOG_TEST_RECIPIENT_GUARD: string = `const TEST_ENDINGS = ['.test', '.example', '@example.com', '@example.org', '@example.net']

export const recipientFor = (address: string): string => {
  if (process.env.NODE_ENV === 'production') return address
  if (TEST_ENDINGS.some((ending) => address.endsWith(ending))) return address
  throw new Error(\`A test tried to write to \${address}\`)
}`

export const BLOG_TEST_ADDRESS_ENDS: Record<DashboardSandboxOutcome, string> = {
  [DASHBOARD_SANDBOX_OUTCOMES.DELIVERED]: 'It is delivered',
  [DASHBOARD_SANDBOX_OUTCOMES.OPENED]: 'It is delivered and opened',
  [DASHBOARD_SANDBOX_OUTCOMES.CLICKED]: 'It is opened and a link in it is clicked',
  [DASHBOARD_SANDBOX_OUTCOMES.DELAYED]: 'It is delayed once, then delivered',
  [DASHBOARD_SANDBOX_OUTCOMES.COMPLAINED]: 'It is delivered and marked as spam',
  [DASHBOARD_SANDBOX_OUTCOMES.BOUNCED]: 'It is refused for good',
  [DASHBOARD_SANDBOX_OUTCOMES.SUPPRESSED]:
    'It is held back, like mail to an address on the suppression list',
  [DASHBOARD_SANDBOX_OUTCOMES.FAILED]: 'It fails before it is sent',
}

export const BLOG_POST_INTEGRATION_TEST: BlogPost = {
  slug: BLOG_SLUGS.INTEGRATION_TEST,
  title: () => '"Integration Test Email #1", and how not to send yours',
  searchTitle: () => 'Integration Test Email #1: how not to send yours',
  description: () =>
    'In June 2021 HBO Max mailed a test to some of its subscribers. How a test gets out, four walls that keep it in, and what to write on the day it happens anyway.',
  published: '2026-12-22',
  author: BLOG_AUTHOR_IDS.ARTA,
  topics: [BLOG_TOPIC_IDS.GUIDES],
  tags: [BLOG_TAG_IDS.TESTING, BLOG_TAG_IDS.EMAIL_ADDRESSES, BLOG_TAG_IDS.EMAIL_API],
  cover: {
    tone: FEATURE_TONES.AMBER,
    scene: BLOG_COVER_SCENES.LINE,
    icons: [Flask],
    words: [() => 'Integration ', () => 'Test', () => ' Email #1'],
    stickers: [BLOG_COVER_STICKER_INTEGRATION_TEST],
  },
  links: BLOG_LINKS,
  tldr: () => [
    'On June 17, 2021 HBO Max sent some of its subscribers an email that said "This template is used by integration tests only."',
    'A test reaches people when three things meet: a real key, a real address and nobody in between.',
    'Take the real key out of every place where tests run. That wall alone stops most of it.',
    'Never invent an address on a domain that exists. `fake.com` and `yourdomain.com` both take mail.',
    'If one gets out, say so the same evening, in two sentences.',
  ],
  sections: () => [
    {
      id: 'what-happened',
      title: 'What happened',
      blocks: [
        docsText(
          'On a Thursday in June 2021, at 5:43 in the afternoon in California, some of HBO Max\'s subscribers got an email. The subject was "Integration Test Email #1". The body was one line: "This template is used by integration tests only."',
        ),
        docsText(
          'The company answered on Twitter the same evening. "We mistakenly sent out an empty test email to a portion of our HBO Max mailing list this evening. We apologize for the inconvenience, and as the jokes pile in, yes, it was the intern. No, really. And we\'re helping them through it."',
        ),
        docsText(
          "It ended well. The answer was quick and kind, and people wrote back with stories of what they had broken at work themselves. It could have been worse: a template with somebody else's name in it, or a price that was never meant to be true.",
        ),
      ],
    },
    {
      id: 'how',
      title: 'How a test gets out',
      blocks: [
        docsText(
          'In its answer HBO Max did not say how it happened, and an intern is never the reason. Somebody new pressed a button that should not have been able to do that. For a test to reach a person, three things have to be true at once.',
        ),
        docsList(
          'The code holds a key that sends real mail.',
          'The address it writes to belongs to somebody.',
          'Nothing between the two asks whether this was meant.',
        ),
        docsText(
          'Each wall below takes one of them away. You want more than one, because each fails now and then.',
        ),
      ],
    },
    {
      id: 'keys',
      title: 'Wall one: no real key where tests run',
      blocks: [
        docsText(
          'A test can only send with what it is given. Keep the live key in production and nowhere else: not in the test run, not on a laptop, not in the example file of the repository. Give those places a key that cannot send.',
        ),
        docsText(
          `In ${PRODUCT_NAME} that is a test key. It starts with \`${DASHBOARD_TEST_KEY_PREFIX}\`, takes the same calls and gives the same answers, and nothing it sends leaves the service, whoever the mail is for. If your service has no such keys, point the tests at a mail server that keeps everything and delivers nothing.`,
        ),
      ],
    },
    {
      id: 'addresses',
      title: 'Wall two: addresses that belong to nobody',
      blocks: [
        docsText(
          '`me@yourdomain.com`, `a@fake.com`, `nobody@nowhere.com` and `asdf@asdf.com` look invented. When we checked on December 22, 2026, every one of those four domains named a mail server. A standard from 1999, RFC 2606, sets names aside for this: everything under `.test` and `.example`, and `example.com`, `example.net` and `example.org`. Nobody can register those.',
        ),
        docsText('A few lines in the one place that sends are enough to hold everyone to it.'),
        docsCode(DOCS_TS, BLOG_TEST_RECIPIENT_GUARD),
        docsText(
          `A reserved address has one weakness: nothing happens after the send, so you never see how your code takes a bounce. ${PRODUCT_NAME} has addresses at \`${DASHBOARD_SANDBOX_DOMAIN}\` for that. The name before the @ decides how the story ends, and the events and webhooks follow as they would for real mail.`,
        ),
        docsTable(
          'Test addresses and what happens to them',
          ['Write to', 'What happens'],
          DASHBOARD_SANDBOX_ORDER.map((outcome) => [
            `\`${dashboardSandboxAddress(outcome)}\``,
            BLOG_TEST_ADDRESS_ENDS[outcome],
          ]),
        ),
      ],
    },
    {
      id: 'lists',
      title: 'Wall three: a list is not an address',
      blocks: [
        docsText(
          'A mistake to one person is a mistake. The same mistake to a list is a news story. So the step that writes to many should be a different step, with a different right to it and a number on it.',
        ),
        docsList(
          'Show how many people will get it, and make somebody type that number.',
          'Send a copy to yourself first, from the same template and the same list, and open it.',
          'Refuse a real send that has a test address in it. A mix is always a sign that something is wrong.',
          'Send to a small part first and wait ten minutes. A small part of a list is a small apology.',
        ),
      ],
    },
    {
      id: 'text',
      title: 'Wall four: a test that says it is one',
      blocks: [
        docsText(
          'This is the one HBO Max had. The email said what it was: no offer, no bill and nothing to press. Put the word test in the subject, no link in the body, and no name, price or brand that a stranger could believe. When every other wall has failed, this decides whether people laugh.',
        ),
      ],
    },
    {
      id: 'anyway',
      title: 'If it happens anyway',
      blocks: [
        docsList(
          '<b>Stop it.</b> Cancel what is still waiting before you write a word.',
          '<b>Say it quickly</b>, in the place where people are asking.',
          '<b>Two sentences.</b> What it was, and that they need to do nothing.',
          '<b>Think before you send a correction to the whole list.</b> For an empty test it is a second unwanted email. For a wrong price or a wrong name it is owed.',
          '<b>Leave the intern out of it.</b> Ask which wall was missing, and build it.',
        ),
        docsNote(
          `<sandboxDocs>The sandbox guide</sandboxDocs> shows how to make a test key and what it can do. An email to \`${dashboardSandboxAddress(DASHBOARD_SANDBOX_OUTCOMES.BOUNCED)}\` is a good first test: most code has never seen a bounce.`,
        ),
      ],
    },
  ],
  references: [
    {
      title: 'HBO Max blames mistaken "Integration Test" email on an intern, June 2021',
      url: 'https://www.bleepingcomputer.com/news/technology/hbo-max-blames-mistaken-integration-test-email-on-an-intern/',
      publisher: 'BleepingComputer',
    },
    {
      title: 'HBO Max Sends Test Email to Some Subs, Blames Intern, June 2021',
      url: 'https://www.nexttv.com/news/hbo-max-sends-test-email-to-some-subs-blames-intern',
      publisher: 'Next TV',
    },
    {
      title: 'An HBO Max intern mistakenly sent a test email to subscribers, June 2021',
      url: 'https://www.cbsnews.com/news/hbo-max-intern-test-email-mistake-subscribers-respond/',
      publisher: 'CBS News',
    },
    {
      title: 'RFC 2606: Reserved Top Level DNS Names',
      url: 'https://www.rfc-editor.org/rfc/rfc2606.html',
      publisher: 'IETF',
    },
  ],
}
