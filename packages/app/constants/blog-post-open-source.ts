import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import { BLOG_COVER_SCENES } from '@/constants/blog-cover-scenes'
import {
  BLOG_COVER_STICKER_OPEN_SOURCE,
  BLOG_COVER_STICKER_SAME_CALLS,
} from '@/constants/blog-cover-stickers'
import { BLOG_LINKS } from '@/constants/blog-links'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import { DOCS_TS, docsCode, docsList, docsNote, docsTable, docsText } from '@/constants/docs'
import { DOCS_RESEND_NODE, DOCS_RESEND_VERIFY } from '@/constants/docs-snippets'
import type { BlogPost } from '@/types/interfaces/blog'
import { Code } from '@phosphor-icons/react'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { APP_NAME } from '@repo/api/constants/app-config'
import { PRODUCT_NAME, PRODUCT_REPOSITORY_URL } from '@repo/api/constants/product-config'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export const BLOG_POST_OPEN_SOURCE: BlogPost = {
  slug: BLOG_SLUGS.OPEN_SOURCE,
  title: () => 'Resend, but open source: what works today',
  description: () =>
    `An open source Resend has to do more than send. Here is the list we worked from, and where ${PRODUCT_NAME} stands on each point, call by call.`,
  published: '2026-12-05',
  updated: '2026-12-28',
  author: BLOG_AUTHOR_IDS.BENJAMIN,
  topics: [BLOG_TOPIC_IDS.EXPLAINERS, BLOG_TOPIC_IDS.OPEN_SOURCE, BLOG_TOPIC_IDS.RESEND],
  tags: [BLOG_TAG_IDS.EMAIL_API, BLOG_TAG_IDS.SELF_HOSTING],
  cover: {
    tone: FEATURE_TONES.AMBER,
    scene: BLOG_COVER_SCENES.CODE,
    icons: [Code],
    words: [],
    stickers: [BLOG_COVER_STICKER_SAME_CALLS, BLOG_COVER_STICKER_OPEN_SOURCE],
  },
  links: BLOG_LINKS,
  tldr: () => [
    'Sending is the small part of an open source Resend. The rest is the API, the SDK behaviour, the webhooks, the marketing side and a dashboard, with the code published.',
    `${PRODUCT_NAME} answers the calls of the Resend API under \`${API_PATHS.DASHBOARD_RESEND}\`, with the same paths, the same fields and the same errors.`,
    'The official Resend SDKs take another address, so an app changes one setting and keeps its code.',
    'A call that is not answered says so by name. Nothing is dropped in silence.',
    'It is an independent project, not a copy and not affiliated with Resend. A few things behave differently, and the main ones are listed below.',
  ],
  sections: () => [
    {
      id: 'the-list',
      title: 'What an open source Resend has to do',
      blocks: [
        docsText(
          'People ask for "Resend, but open source" and mean different things by it. This is the list we worked from. Miss one of these and a team still has to rewrite something to move.',
        ),
        docsList(
          'The same API: the paths, the fields and the errors a program already handles.',
          'The SDKs people already installed keep working, with nothing but a new address.',
          'The keys programs already hold keep working.',
          'Webhooks arrive in the format an endpoint already verifies.',
          'The marketing side comes along: broadcasts, segments, contacts and topics.',
          'There is a dashboard, because someone has to look at a bounce at some point.',
          'The code is published, and it runs on a server of your own.',
        ),
      ],
    },
    {
      id: 'same-calls',
      title: 'The same calls',
      blocks: [
        docsText(
          `${PRODUCT_NAME} answers the calls of the Resend API under \`${API_PATHS.DASHBOARD_RESEND}\`. The official Resend SDK is told one thing, the address, and the rest of the code stays as it is:`,
        ),
        docsCode(DOCS_TS, DOCS_RESEND_NODE),
        docsTable(
          'What is answered',
          ['Area', 'Calls'],
          [
            ['Sending', 'Emails, batches and templates'],
            ['Receiving', 'Received emails, and inboxes with their agent, labels, threads and drafts'],
            ['Marketing', 'Broadcasts, segments and the older audiences, contacts, topics and contact properties'],
            ['Operations', 'Domains, API keys, webhooks and suppressions'],
          ],
        ),
        docsText(
          'A call that is not answered gets `404` with `not_found` and says so. A field that is not supported is refused by name. <resendDocs>The docs</resendDocs> list the calls that are answered and the fields that are refused.',
        ),
      ],
    },
    {
      id: 'keys',
      title: 'The keys you already have',
      blocks: [
        docsText(
          'Resend shows a key once, so nothing can copy one. A key is enrolled instead: it is checked with Resend, kept here as a hash, and works from then on with the access it has there.',
        ),
        docsList(
          'A key that only sends at Resend only sends here.',
          'An enrolled key still works at Resend until you delete it there. The address a program calls decides who sends.',
        ),
      ],
    },
    {
      id: 'webhooks',
      title: 'Webhooks that keep verifying',
      blocks: [
        docsText(
          'An endpoint that came over gets the `svix-id`, `svix-timestamp` and `svix-signature` headers and the body Resend sends, signed with the secret it already has. So the code that checks a webhook does not change either:',
        ),
        docsCode(DOCS_TS, DOCS_RESEND_VERIFY),
        docsText(
          'An endpoint is only told about mail sent from here, so it never hears of one email twice. A new endpoint gets the format of this API unless you ask for the other.',
        ),
      ],
    },
    {
      id: 'what-it-adds',
      title: 'What it adds',
      blocks: [
        docsText('Being compatible is the floor. These are the parts that are our own.'),
        docsList(
          '<b>The code.</b> It is in <repository>the repository</repository>, and <postSelfHosted>the same code runs on a server of your own</postSelfHosted>.',
          '<b>Marketing in every plan.</b> Broadcasts, audiences and automations are not a second bill, and the contacts a plan holds are included.',
          '<b>A tool for nearly every method.</b> The MCP server is part of the API, so <postAgents>an agent can do almost all a person can</postAgents>.',
          '<b>A sandbox.</b> <sandboxDocs>A test key simulates everything it sends</sandboxDocs>, and the test addresses written for Resend reach nobody here too.',
        ),
      ],
    },
    {
      id: 'what-is-different',
      title: 'What is different, on purpose',
      blocks: [
        docsText('These behave differently. The docs list every one.'),
        docsList(
          `Mail you send here leaves from here, through ${APP_NAME}, and never through Resend. A domain sends once its records here are verified.`,
          'A value you pass for a template variable is escaped in HTML here, so HTML passed in a variable shows as text.',
          'Creating a contact whose address exists already is refused. Add that contact to a segment instead.',
          'More than one reply address and sending a new broadcast in the same call are each refused by the name of the field.',
          'The files of a received email carry a content id and a disposition only when its HTML shows one of them by `cid:`. Otherwise both are `null`.',
          'A webhook is never read again with its secret. Make a new one to get a new secret.',
          'Opens, clicks and the history of mail sent before the move stay at Resend, and so do the events you sent and the runs of your automations.',
        ),
      ],
    },
    {
      id: 'what-it-is-not',
      title: 'What it is not',
      blocks: [
        docsText(
          `${PRODUCT_NAME} is an independent project. It is not made by Resend, not affiliated with it, and Resend is a trademark of its owner. We answer its API because that is the kindest thing to do for a team with working code.`,
        ),
        docsNote(
          'If you are happy at Resend, stay. If you want to move, <postMigration>the migration guide</postMigration> takes you through it step by step.',
        ),
      ],
    },
  ],
  references: [
    { title: 'Resend documentation', url: 'https://resend.com/docs', publisher: 'Resend' },
    { title: `${PRODUCT_NAME} on GitHub`, url: PRODUCT_REPOSITORY_URL, publisher: 'GitHub' },
  ],
}
