import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import { BLOG_COVER_SCENES } from '@/constants/blog-cover-scenes'
import { BLOG_COVER_STICKER_OPEN_SOURCE } from '@/constants/blog-cover-stickers'
import { BLOG_LINKS } from '@/constants/blog-links'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import {
  DOCS_BASH,
  docsCode,
  docsList,
  docsNote,
  docsTable,
  docsText,
} from '@/constants/docs'
import { docsServerSince } from '@/constants/docs-server-release'
import { DOCS_RESEND_ENV } from '@/constants/docs-snippets'
import {
  SITE_SERVER_CLOUDFLARE_VERSION,
  SITE_SERVER_ENGINE_VERSION,
} from '@/constants/site-server-versions'
import { SITE_OPERATIONS_LIST_FORMAT } from '@/constants/site-operations'
import {
  HOMEPAGE_COMPARE_READ_ON,
  HOMEPAGE_COMPARE_RESEND,
  HOMEPAGE_COMPARE_SENDS,
} from '@/constants/homepage-compare'
import { blogDate } from '@/lib/blog'
import { homepageComparedAt } from '@/lib/homepage-compare'
import { homepageCount, homepageMoney } from '@/lib/homepage-pricing'
import type { BlogPost } from '@/types/interfaces/blog'
import type { HomepageCompared } from '@/types/interfaces/homepage-compare'
import { LockKey, LockKeyOpen } from '@phosphor-icons/react'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { AMAZON_SES_NAME } from '@repo/api/constants/amazon-ses-names'
import { APP_NAME } from '@repo/api/constants/app-config'
import { CLOUDFLARE_EMAIL_NAME } from '@repo/api/constants/cloudflare-names'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import { siteServices } from '@/constants/site-services'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { getLocale } from '@repo/messages/paraglide/runtime'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export const BLOG_RESEND_POST_SIZES: number[] = [50_000, 75_000, 100_000, 200_000, 500_000]

const compared = (): HomepageCompared[] =>
  homepageComparedAt(HOMEPAGE_COMPARE_RESEND, BLOG_RESEND_POST_SIZES)

const wholeBill = (row: HomepageCompared): string =>
  row.billCents === null
    ? homepageMoney(row.theirsCents)
    : `${homepageMoney(row.billCents)} with ${homepageCount(row.contacts)} contacts`

const dearerAt = (): string[] =>
  compared()
    .filter((row) => row.oursCents > row.theirsCents)
    .map((row) => homepageCount(row.emails))

export const BLOG_POST_OPEN_SOURCE_ALTERNATIVE_TO_RESEND: BlogPost = {
  slug: BLOG_SLUGS.ANNOUNCEMENT,
  title: () => 'Why we are releasing an open source alternative to Resend',
  searchTitle: () => 'Why we released an open source Resend alternative',
  description: () =>
    `${PRODUCT_NAME} is an email platform whose code you can read, run on your own server and leave. Why we built it, what it does today and what it costs next to Resend.`,
  published: '2026-12-05',
  updated: '2027-01-01',
  author: BLOG_AUTHOR_IDS.BENJAMIN,
  topics: [BLOG_TOPIC_IDS.OPEN_SOURCE, BLOG_TOPIC_IDS.RESEND],
  tags: [BLOG_TAG_IDS.SELF_HOSTING, BLOG_TAG_IDS.PRICING, BLOG_TAG_IDS.AI_AGENTS],
  cover: {
    tone: FEATURE_TONES.BLUE,
    scene: BLOG_COVER_SCENES.SWAP,
    icons: [LockKey, LockKeyOpen],
    words: [],
    stickers: [BLOG_COVER_STICKER_OPEN_SOURCE],
  },
  links: BLOG_LINKS,
  tldr: () => [
    `${PRODUCT_NAME} is an open source email platform: one API that sends and receives, with shared inboxes, broadcasts, audiences, automations and a dashboard around it.`,
    `It answers Resend's own API calls, so an app written against the Resend SDK changes one setting and keeps its code.`,
    'Marketing email is part of every plan, and the contacts a plan holds are not billed on top.',
    'The same code runs on a server of your own. Its image is out since 13 December, and one line installs it.',
    'Every method of the API, apart from a few such as closing a workspace, is also a tool an agent can call over MCP.',
  ],
  sections: () => [
    {
      id: 'why',
      title: 'Why we built it',
      blocks: [
        docsText(
          `We run ${APP_NAME}, an email infrastructure with an API first. It signs, delivers and receives the mail of the products built on it. ${PRODUCT_NAME} is the product we built on top of it, and we are publishing all of its code.`,
        ),
        docsText('Three things decided that.'),
        docsList(
          `<b>Open source gave us our tools.</b> The runtime, the framework and the database under this product are other people's open work. Publishing ours gives some of that back.`,
          `<b>Email is too important to rent blind.</b> Sign-in codes, receipts and invoices travel through it. You should be able to read the code that handles them and see what it keeps.`,
          `<b>More people should be able to afford it.</b> A product that runs as one program on a small server, with its data in one folder, is within reach of a team that cannot justify one more subscription.`,
        ),
        docsText(`Who we are and how we work is on the <about>about page</about>.`),
      ],
    },
    {
      id: 'what-it-does',
      title: 'What it does',
      blocks: [
        docsText(
          'One API sends and receives. Around it are the parts a product needs sooner or later, and each has a page that shows it working.',
        ),
        docsTable(
          'What the platform covers',
          ['Part', 'What it covers'],
          [
            [
              'Sending',
              'The <emailApi>email API</emailApi>, <templates>templates</templates> and a sandbox for tests, with SMTP on a server you host',
            ],
            [
              'Receiving',
              '<inbound>Mail sent to your domain</inbound>, as an event you can read, a <webhooks>webhook</webhooks> you can act on and <inboxes>an inbox</inboxes> your team answers from',
            ],
            [
              'Marketing',
              '<broadcasts>Broadcasts</broadcasts>, <audiences>audiences</audiences> and <automations>automations</automations>, with unsubscribing and suppressions handled',
            ],
            ['Operations', '<domains>Domains</domains>, API keys, metrics and logs'],
            [
              'Agents',
              'Nearly every method as a <agents>tool over MCP</agents>, and an assistant in the dashboard',
            ],
          ],
        ),
        docsText(
          'Nothing in that table is a screen without an API behind it. A method is declared once in the code. That one declaration is its REST endpoint and, for all but a few methods, its SDK method, its CLI command and its MCP tool.',
        ),
      ],
    },
    {
      id: 'resend-api',
      title: "It speaks Resend's API",
      blocks: [
        docsText(
          `Resend showed how an email API should feel, and a lot of apps are written against its SDK. So ${PRODUCT_NAME} answers Resend's own calls in Resend's own shapes, under \`${API_PATHS.DASHBOARD_RESEND}\`. A program keeps its code and changes one value:`,
        ),
        docsCode(DOCS_BASH, DOCS_RESEND_ENV),
        docsText(
          `The keys your programs already hold can be enrolled, so they keep working here, and <migrate>one request brings the account over</migrate> in the background. <resendDocs>The docs</resendDocs> list the calls it answers and the fields it refuses.`,
        ),
        docsNote(
          `Resend is where a team can come from. It is never what ${PRODUCT_NAME} sends through: our cloud sends through ${APP_NAME}, and a server of your own with its engine or through ${siteServices()}.`,
        ),
      ],
    },
    {
      id: 'cost',
      title: 'What it costs next to Resend',
      blocks: [
        docsText(
          `Our prices come from the plans on the <pricing>pricing page</pricing>. Resend's were read from its own pricing page on ${blogDate(HOMEPAGE_COMPARE_READ_ON)}, and the table takes the cheapest option at each size on both sides, extra emails included.`,
        ),
        docsTable(
          'A month of email, by size',
          [
            'Emails a month',
            `${PRODUCT_NAME}, email alone`,
            'Resend, email alone',
            `${PRODUCT_NAME}, whole bill`,
            'Resend, whole bill',
          ],
          compared().map((row) => [
            homepageCount(row.emails),
            homepageMoney(row.oursCents),
            homepageMoney(row.theirsCents),
            homepageMoney(row.oursBillCents),
            wholeBill(row),
          ]),
        ),
        ...(dearerAt().length > 0
          ? [
              docsText(
                `For email alone we are not the cheaper one at every size: at ${new Intl.ListFormat(getLocale(), SITE_OPERATIONS_LIST_FORMAT).format(dearerAt())} emails a month, Resend's own plan costs less.`,
              ),
            ]
          : []),
        docsText(
          `The difference is in what the price covers. Resend bills marketing separately, by the number of contacts. Here broadcasts, audiences and automations are part of every plan, and the contacts a plan holds are included. The whole bill counts as many marketing emails again. Here they are on the same plan. Resend charges for the contacts the last column names, which is the list those emails reach at ${HOMEPAGE_COMPARE_SENDS} a month to each.`,
        ),
        docsNote(
          'Compare on your own numbers before you move. Prices change, theirs and ours, and each pricing page says what is current.',
        ),
      ],
    },
    {
      id: 'agents',
      title: 'Built to be driven by an agent',
      blocks: [
        docsText(
          'Nearly every method is a <agents>tool over MCP</agents>, under the same rules as the API: the scope of the key, the limits of the plan and whose data it is. Most of the few left out, such as closing a workspace, need a person signed in.',
        ),
        docsText(
          'The assistant in the dashboard uses the same tools. It reads on its own, and a change comes back as one proposal that runs only after you confirm it.',
        ),
      ],
    },
    {
      id: 'your-own-server',
      title: 'Run it on your own server',
      blocks: [
        docsText(
          `The same code runs outside our cloud. On a server of your own it is one program that serves the dashboard and the API, with a SQLite file where our cloud has a database and a folder where it has file storage.`,
        ),
        docsText(
          `Such a server sends through ${siteServices()} with a key of your own, or with its own sending engine, which it carries since version ${SITE_SERVER_ENGINE_VERSION}. <selfHost>The ways are on the self-hosting page</selfHost>.`,
        ),
        docsNote(
          'The server is out as an image since 13 December, and one line installs it. <hosting>The self-hosting guide</hosting> says what is ready.',
        ),
      ],
    },
    {
      id: 'your-data',
      title: 'What we do with your data',
      blocks: [
        docsList(
          'This site and the hosted dashboard load Google Analytics and Microsoft Clarity as soon as a page opens. Clarity\'s recordings mask every text of the dashboard, and neither of them runs on a server of your own.',
          'Every font and picture of this site, the dashboard and our own mail is served from our own address, never from Google Fonts or another company\'s server.',
          'A secret is stored as a hash or sealed. It is shown once, when it is made, and never returned again.',
          'What the assistant is shown has the secrets taken out first.',
        ),
        docsText(
          'The <privacy>privacy page</privacy> says what this site keeps, which cookies it sets and what each analytics tool gets, and the <security>security page</security> says how the product is built.',
        ),
      ],
    },
    {
      id: 'where-it-stands',
      title: 'Where it stands today',
      blocks: [
        docsText(
          'This is a first release, and parts of it are not finished.',
        ),
        docsList(
          'All of the code is in <repository>the repository on GitHub</repository> since 12 December. The product is under the MIT licence. The website, its content and the admin panel are published but not open source. Issues and pull requests are welcome, and its contributing guide says how.',
          'The SDK and the command line are on npm. The SDKs for Python, Ruby, Go, PHP, .NET and Rust are out since 13 December: on PyPI, on RubyGems, as a Go module, on Packagist, on NuGet and on crates.io. The Java SDK followed on 14 December, on Maven Central.',
          `The server for your own machine is out since 13 December, as an image and on npm, and one line installs it. Since version ${SITE_SERVER_ENGINE_VERSION} it carries the sending engine and can send through ${OPEN_EMAIL_NAME} as well. ${docsServerSince(SITE_SERVER_CLOUDFLARE_VERSION)}, it also sends and receives through ${CLOUDFLARE_EMAIL_NAME} and ${AMAZON_SES_NAME}.`,
        ),
        docsText(
          `New here? <postWhatItIs>What ${PRODUCT_NAME} is</postWhatItIs> gives the short version, <postMigration>the migration guide</postMigration> the practical one, and <postAlternatives>the comparison</postAlternatives> puts it next to six others.`,
        ),
        docsText('If something here is wrong or missing, <contact>tell us</contact>.'),
      ],
    },
  ],
  references: [
    { title: 'Resend pricing', url: HOMEPAGE_COMPARE_RESEND.source, publisher: 'Resend' },
    {
      title: 'Model Context Protocol',
      url: 'https://modelcontextprotocol.io/',
      publisher: 'Model Context Protocol',
    },
  ],
}
