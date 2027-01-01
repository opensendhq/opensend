import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import { BLOG_COVER_SCENES } from '@/constants/blog-cover-scenes'
import { BLOG_COVER_STICKER_PLATFORM } from '@/constants/blog-cover-stickers'
import { BLOG_LINKS } from '@/constants/blog-links'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import { docsList, docsNote, docsTable, docsText } from '@/constants/docs'
import { BLOG_SOURCES_READ_ON } from '@/constants/blog'
import { SITE_SERVER_ENGINE_VERSION } from '@/constants/site-server-versions'
import { blogDate } from '@/lib/blog'
import type { BlogPost } from '@/types/interfaces/blog'
import { Code, PaperPlaneTilt, Stack } from '@phosphor-icons/react'
import { APP_DOMAIN, APP_NAME } from '@repo/api/constants/app-config'
import { siteServices } from '@/constants/site-services'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export const BLOG_PLATFORM_FEATURES_URL: string = `https://${APP_DOMAIN}/features`

export const BLOG_PLATFORM_PRICING_URL: string = `https://${APP_DOMAIN}/pricing`

export const BLOG_POST_PLATFORM: BlogPost = {
  slug: BLOG_SLUGS.PLATFORM,
  title: () => `What is ${APP_NAME}? The email platform under ${PRODUCT_NAME}`,
  searchTitle: () => `What is ${APP_NAME}? The platform under ${PRODUCT_NAME}`,
  description: () =>
    `${APP_NAME} is the email infrastructure ${PRODUCT_NAME} sends and receives through. What it does, how the two fit together and who pays whom.`,
  published: '2026-12-05',
  updated: '2026-12-31',
  author: BLOG_AUTHOR_IDS.BENJAMIN,
  topics: [BLOG_TOPIC_IDS.EXPLAINERS],
  tags: [BLOG_TAG_IDS.DELIVERABILITY, BLOG_TAG_IDS.SELF_HOSTING],
  cover: {
    tone: FEATURE_TONES.VIOLET,
    scene: BLOG_COVER_SCENES.STACK,
    icons: [Code, PaperPlaneTilt, Stack],
    words: [() => m['blog.covers.yourApp'](), () => PRODUCT_NAME, () => APP_NAME],
    stickers: [BLOG_COVER_STICKER_PLATFORM],
  },
  links: BLOG_LINKS,
  tldr: () => [
    `${APP_NAME} is an email infrastructure with an API first. It signs, delivers and receives mail for the products built on it.`,
    `${PRODUCT_NAME} is one of those products. It keeps the data and the rules, and ${APP_NAME} does the part that touches other mail servers.`,
    `On our cloud you never deal with it. On a server of your own you choose how it sends, and you pay ${APP_NAME} only for what you send through it.`,
    `The sending engine behind it is on npm since 12 December, and a server of your own carries it since version ${SITE_SERVER_ENGINE_VERSION}.`,
  ],
  sections: () => [
    {
      id: 'what-it-is',
      title: 'What it is',
      blocks: [
        docsText(
          `${APP_NAME} is an email platform for developers and the agents they work with. Besides sending, it holds real inboxes, so a program can have an address of its own, read what arrives and answer.`,
        ),
        docsText(
          `Its own site lists what it offers. This is what it said on ${blogDate(BLOG_SOURCES_READ_ON)}:`,
        ),
        docsList(
          'An API that sends one email or many in one call, where a retry does not send twice.',
          'Receiving, with a webhook that tells your endpoint when mail arrives.',
          'Hosted inboxes that a mail app opens over IMAP and POP3, and SMTP for sending.',
          'SDKs in TypeScript, Python, Ruby, PHP, Go, Java and C#, a command line tool and an MCP server.',
        ),
      ],
    },
    {
      id: 'who-runs-it',
      title: 'Who runs it',
      blocks: [
        docsText(
          `We do. ${APP_NAME} came first, as the infrastructure. ${PRODUCT_NAME} is the product we built on top of it and published as open source. <postAnnouncement>Why we did that</postAnnouncement> is in the announcement.`,
        ),
      ],
    },
    {
      id: 'how-they-fit',
      title: 'How the two fit together',
      blocks: [
        docsText(
          `${PRODUCT_NAME} keeps the data and the rules. ${APP_NAME} does the part that touches other mail servers.`,
        ),
        docsTable(
          'Who does what',
          ['Part', PRODUCT_NAME, APP_NAME],
          [
            [
              'Sending',
              'Checks the key, the plan and the request, and stores the email',
              'Signs it and delivers it',
            ],
            [
              'Domains',
              'Shows the DNS records and their state',
              'Issues the records and checks them',
            ],
            [
              'Events',
              'Counts each one once, shows it and posts your webhooks',
              'Reports delivered, opened and bounced, each signed',
            ],
            [
              'Receiving',
              'Stores the email and tells your webhook',
              'Accepts mail for your domains through a route it keeps',
            ],
            [
              'Suppressions',
              'Reads and changes the list',
              'Keeps the list and refuses a send to an address on it',
            ],
          ],
        ),
        docsText(
          'The <platform>page about the link</platform> has every detail, down to the scopes the key needs.',
        ),
      ],
    },
    {
      id: 'a-workspace-each',
      title: 'A profile each',
      blocks: [
        docsText(
          `On our cloud, ${PRODUCT_NAME} makes a profile at ${APP_NAME} for each workspace here, with a key of its own, so the domains, the suppressions and the statistics of two teams stay apart. A server of your own sends every workspace through the one ${APP_NAME} workspace its key belongs to, so any plan there works, and its workspaces then share one suppression list, one set of limits and one reputation.`,
        ),
        docsList(
          'Each email is handed over with its own id as the key, so a retry cannot send it twice.',
          'The key of a workspace and the secret of its webhook are stored sealed. A copy of the database alone cannot send.',
          'The link is made the first time a workspace needs it. A retry still ends in one profile, one key and one webhook.',
        ),
      ],
    },
    {
      id: 'who-pays-whom',
      title: 'Who pays whom',
      blocks: [
        docsList(
          `<b>On our cloud</b> you pay for a plan of ${PRODUCT_NAME}, and for the emails past its number. The <pricing>pricing page</pricing> has the price of both.`,
          `<b>On a server of your own</b> nothing goes to us. You pay your host for the server, and ${APP_NAME} only for the mail you send through it.`,
        ),
        docsText(
          `${APP_NAME} bills by use. Its pricing page says "Pay as you go" and "Start free, with no card", and lists the plans and the rates. Read them there, because prices change.`,
        ),
      ],
    },
    {
      id: 'another-provider',
      title: 'Can it send through someone else?',
      blocks: [
        docsText(
          `On our cloud, no: ${APP_NAME} is what ${PRODUCT_NAME} sends through there. A server of your own chooses: its own sending engine, or a key of your account at ${siteServices()}. Running with none of them is a development state: the console says sending is not connected, and nothing is sent.`,
        ),
        docsNote(
          `The sending engine behind ${APP_NAME} is on npm since 12 December, and the server carries it since version ${SITE_SERVER_ENGINE_VERSION}. A server that runs it pays ${APP_NAME} nothing, and earns its own standing with the mailbox providers. <postSelfHosted>The self-hosting post</postSelfHosted> says what that takes.`,
        ),
      ],
    },
  ],
  references: [
    { title: `${APP_NAME} features`, url: BLOG_PLATFORM_FEATURES_URL, publisher: APP_NAME },
    { title: `${APP_NAME} pricing`, url: BLOG_PLATFORM_PRICING_URL, publisher: APP_NAME },
  ],
}
