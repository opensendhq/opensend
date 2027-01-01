import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import { BLOG_COVER_SCENES } from '@/constants/blog-cover-scenes'
import { BLOG_COVER_STICKER_MCP } from '@/constants/blog-cover-stickers'
import { BLOG_LINKS } from '@/constants/blog-links'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import { docsList, docsTable, docsText } from '@/constants/docs'
import { homepagePricingHead, homepagePricingRows } from '@/lib/homepage-pricing'
import type { BlogPost } from '@/types/interfaces/blog'
import { ChartBar, MegaphoneSimple, PaperPlaneTilt, UsersThree } from '@phosphor-icons/react'
import { APP_NAME } from '@repo/api/constants/app-config'
import { siteOtherServices } from '@/constants/site-services'
import { PRODUCT_NAME, PRODUCT_REPOSITORY_URL } from '@repo/api/constants/product-config'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export const BLOG_POST_WHAT_IT_IS: BlogPost = {
  slug: BLOG_SLUGS.WHAT_IT_IS,
  title: () => `What is ${PRODUCT_NAME}? The open source email platform, explained`,
  searchTitle: () => `What is ${PRODUCT_NAME}? An open source email platform`,
  description: () =>
    `${PRODUCT_NAME} is an open source email platform: one API that sends and receives, with shared inboxes, broadcasts and automations, on our cloud or on your own server.`,
  published: '2026-12-05',
  updated: '2026-12-28',
  author: BLOG_AUTHOR_IDS.BENJAMIN,
  topics: [BLOG_TOPIC_IDS.EXPLAINERS, BLOG_TOPIC_IDS.OPEN_SOURCE],
  tags: [BLOG_TAG_IDS.EMAIL_API, BLOG_TAG_IDS.SELF_HOSTING],
  cover: {
    tone: FEATURE_TONES.BLUE,
    scene: BLOG_COVER_SCENES.WINDOW,
    icons: [PaperPlaneTilt, UsersThree, MegaphoneSimple, ChartBar],
    words: [],
    stickers: [BLOG_COVER_STICKER_MCP],
  },
  links: BLOG_LINKS,
  tldr: () => [
    `${PRODUCT_NAME} is an email platform for products: one API sends and receives, and shared inboxes, broadcasts, audiences and automations are built around it.`,
    'Its code is published, and the same code runs on our cloud or on a server of your own.',
    'A method is declared once, and that one declaration is its REST endpoint and, for nearly every method, its SDK method, its command and its MCP tool.',
    `It is built on ${APP_NAME}, which signs, delivers and receives the mail.`,
    'It is a first release. The SDKs for TypeScript, Python, Ruby, Go, PHP, Java, .NET and Rust and the command line are published, and the server for your own machine is out as an image and on npm.',
  ],
  sections: () => [
    {
      id: 'short-answer',
      title: 'The short answer',
      blocks: [
        docsText(
          `${PRODUCT_NAME} is what a product uses to send email and to receive it. A sign-in code, a receipt, a newsletter and the reply to any of them go through one API, one dashboard and one set of logs.`,
        ),
        docsText(
          'It is open source. You can read <repository>the code</repository>, run it on a server of your own and leave with your data whenever you like.',
        ),
      ],
    },
    {
      id: 'what-is-in-it',
      title: 'What is in it',
      blocks: [
        docsText('Five groups of things, and each has a page that shows it working.'),
        docsList(
          '<b>Sending.</b> <emailApi>An email API</emailApi> for one email or a batch, now or at a time you set, with <templates>templates</templates> and attachments. <smtp>SMTP</smtp> is there for programs that only speak that, on a server you host.',
          '<b>Receiving.</b> <inbound>Mail sent to your domain</inbound> arrives as an event you can read and a <webhooks>webhook</webhooks> you can act on. An <inboxes>inbox</inboxes> gives an address such as `support@` to your whole team, with its mail in threads.',
          '<b>Marketing.</b> <broadcasts>Broadcasts</broadcasts> to <audiences>audiences</audiences>, with a way to unsubscribe on every copy, and <automations>automations</automations> that send when something happens.',
          '<b>Operations.</b> <domains>Domains</domains>, <apiKeys>API keys</apiKeys>, <metrics>metrics</metrics>, <logs>logs</logs> and the list of <suppressions>addresses that must not be written to</suppressions>.',
          '<b>Testing.</b> <sandboxDocs>A sandbox</sandboxDocs>: a test key simulates everything it sends, so a test reaches nobody.',
        ),
      ],
    },
    {
      id: 'every-way-in',
      title: 'One declaration, every way in',
      blocks: [
        docsText(
          'Most products grow a dashboard first and an API later, and the two drift apart. Here a method is declared once in the code, and that one declaration is everything a client can call.',
        ),
        docsTable(
          'The ways to call a method',
          ['Way in', 'For'],
          [
            ['<apiDocs>REST</apiDocs>', 'Any program that can make an https request'],
            [
              '<sdkDocs>The SDKs</sdkDocs>',
              'TypeScript, Python, Ruby, Go, PHP, Java, .NET and Rust, with a method for each call a key can make',
            ],
            ['<cliDocs>The command line</cliDocs>', 'A terminal or a script'],
            ['<mcpDocs>MCP</mcpDocs>', 'An agent, which gets nearly every method as a tool'],
            ['The dashboard', 'A person, and <ask>the assistant</ask> that works beside them'],
          ],
        ),
        docsText(
          'So a key can do almost anything a person can do there, under the same rules: the scope of the key, the limits of the plan and whose data it is. A few things need a person signed in, such as closing a workspace. <postAgents>What that means for agents</postAgents> has a post of its own.',
        ),
      ],
    },
    {
      id: 'where-it-runs',
      title: 'Where it runs',
      blocks: [
        docsList(
          '<b>On our cloud.</b> You sign in, add a domain and send. We run it.',
          '<b>On a server of your own.</b> One program serves the dashboard and the API, with a SQLite file for the data and a folder for the files. <postSelfHosted>What that takes</postSelfHosted> is written up separately.',
        ),
        docsText(
          `On our cloud the mail leaves through ${APP_NAME}, the email infrastructure underneath. A server of your own can send through it too, or with its built-in engine, or through ${siteOtherServices()}. <postPlatform>What ${APP_NAME} is</postPlatform>, and who pays whom, is the subject of another post.`,
        ),
      ],
    },
    {
      id: 'what-it-costs',
      title: 'What it costs',
      blocks: [
        docsText(
          'On our cloud you choose a plan. Marketing email is part of each one, and the contacts a plan holds are not billed on top.',
        ),
        docsTable('The plans', homepagePricingHead(), homepagePricingRows()),
        docsText(
          `On a server of your own there is no plan to buy. You pay your host for the server, and the service you send through, if you choose one: its built-in engine sends at no further cost. The <pricing>pricing page</pricing> has a calculator for your own numbers.`,
        ),
      ],
    },
    {
      id: 'coming-from-resend',
      title: 'If you come from Resend',
      blocks: [
        docsText(
          `${PRODUCT_NAME} answers the calls of the Resend API, so an app written against the Resend SDK changes one setting and keeps its code. <postMigration>The migration guide</postMigration> walks through it, and <postOpenSource>this post</postOpenSource> says what is the same and what is not.`,
        ),
      ],
    },
    {
      id: 'what-it-is-not',
      title: 'What it is not',
      blocks: [
        docsList(
          'It is not a mail app. Nobody keeps their own mailbox in it: a product sends and receives through it, and a team answers an address they share, such as support, in <inboxes>an inbox</inboxes>.',
          `It is not a switchboard for sending providers. Our cloud sends through ${APP_NAME} and through nobody else, and a server of your own picks one of the few ways its dashboard lists.`,
          'It is not finished. Our cloud takes no SMTP yet, and what is not built is marked Soon. <hosting>The self-hosting guide</hosting> says what a server of your own has.',
        ),
        docsText('If something here is unclear or wrong, <contact>tell us</contact>.'),
      ],
    },
  ],
  references: [
    { title: `${PRODUCT_NAME} on GitHub`, url: PRODUCT_REPOSITORY_URL, publisher: 'GitHub' },
    {
      title: 'Model Context Protocol',
      url: 'https://modelcontextprotocol.io/',
      publisher: 'Model Context Protocol',
    },
    { title: 'Resend documentation', url: 'https://resend.com/docs', publisher: 'Resend' },
  ],
}
