import { HomepageMarkAmazonSes } from '@/components/homepage/homepage-mark-amazon-ses'
import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import { BLOG_COVER_SCENES } from '@/constants/blog-cover-scenes'
import { BLOG_COVER_STICKER_SES_DASHBOARDS } from '@/constants/blog-cover-stickers'
import {
  BLOG_SES_DASHBOARD_QUEUE,
  BLOG_SES_DASHBOARDS,
  BLOG_SES_DASHBOARDS_ON,
} from '@/constants/blog-data-ses-dashboards'
import { BLOG_LINKS } from '@/constants/blog-links'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import { DOCS_BASH, docsCode, docsList, docsText, docsWideTable } from '@/constants/docs'
import { docsServerFrom } from '@/constants/docs-server-release'
import { AMAZON_SES_PRICES } from '@/constants/sending-prices'
import { SITE_OPERATIONS_LIST_FORMAT } from '@/constants/site-operations'
import { SITE_SERVER_AMAZON_SES_VERSION } from '@/constants/site-server-versions'
import { blogDate } from '@/lib/blog'
import { homepageCount } from '@/lib/homepage-pricing'
import { sendingPrice } from '@/lib/sending-prices'
import type { BlogPost } from '@/types/interfaces/blog'
import { Bell, ChartBar, EnvelopeSimple } from '@phosphor-icons/react'
import { AMAZON_SES_NAME } from '@repo/api/constants/amazon-ses-names'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export const BLOG_SES_CONSOLE_DAYS: number = 30

export const BLOG_SES_CONSOLE_EMAILS: number = 100

export const BLOG_SES_CONSOLE_ON: string =
  'aws sesv2 put-account-vdm-attributes --vdm-attributes VdmEnabled=ENABLED'

const asksAQueue = (): string =>
  new Intl.ListFormat('en', SITE_OPERATIONS_LIST_FORMAT).format(
    BLOG_SES_DASHBOARDS.filter(({ reads }) => reads === BLOG_SES_DASHBOARD_QUEUE).map(
      ({ name }) => name,
    ),
  )

export const BLOG_POST_SES_DASHBOARDS: BlogPost = {
  slug: BLOG_SLUGS.SES_DASHBOARDS,
  title: () => `Self-hosted dashboards for ${AMAZON_SES_NAME}, compared`,
  description: () =>
    "What Amazon's own console shows by now, and eight dashboards you can host yourself: which only watch, which send, and which need no public address.",
  published: '2027-01-01',
  author: BLOG_AUTHOR_IDS.BENJAMIN,
  topics: [BLOG_TOPIC_IDS.COMPARISONS, BLOG_TOPIC_IDS.OPEN_SOURCE],
  tags: [BLOG_TAG_IDS.AMAZON_SES, BLOG_TAG_IDS.SELF_HOSTING],
  cover: {
    tone: FEATURE_TONES.BLUE,
    scene: BLOG_COVER_SCENES.WINDOW,
    icons: [HomepageMarkAmazonSes, EnvelopeSimple, ChartBar, Bell],
    words: [],
    stickers: [BLOG_COVER_STICKER_SES_DASHBOARDS],
  },
  links: BLOG_LINKS,
  tldr: () => [
    `Look at Amazon's own console first. With the Virtual Deliverability Manager on, you can look up the emails of the last ${BLOG_SES_CONSOLE_DAYS} days and see what became of each. New accounts have that in their price.`,
    'To see more and change nothing in your app, take Sessy. It only watches, runs in one container and needs no AWS key.',
    `To send through an API of its own, with your Amazon account underneath, look at Plunk, useSend, MillionSend, Larasend and ${PRODUCT_NAME}.`,
    `Most of the eight want Amazon to reach your server over https. ${asksAQueue()} ask a queue instead.`,
    `We make ${PRODUCT_NAME}, the smallest of the eight. What we say about the others comes from their own pages, read on ${blogDate(BLOG_SES_DASHBOARDS_ON)}. We did not run them.`,
  ],
  sections: () => [
    {
      id: 'amazon-has-one',
      title: 'Amazon has one already',
      blocks: [
        docsText(
          `People build dashboards for ${AMAZON_SES_NAME} because its console used to show totals and little else. The readme of Sessy puts it well: "it's frustratingly difficult to see what's actually happening with your emails."`,
        ),
        docsText(
          'That has changed. Turn on the Virtual Deliverability Manager, and the console gets a tab called Messages. You search by recipient, sender, subject or what happened, open one email, and see each step with the answer of the other mail server.',
        ),
        docsCode(DOCS_BASH, BLOG_SES_CONSOLE_ON),
        docsText('It has limits:'),
        docsList(
          `It goes back ${BLOG_SES_CONSOLE_DAYS} days.`,
          `One search shows ${BLOG_SES_CONSOLE_EMAILS} emails. If more of them match, you get a random ${BLOG_SES_CONSOLE_EMAILS}.`,
          "It shows what happened to an email. Amazon's guide names no way to read the email itself.",
          `It costs ${sendingPrice(AMAZON_SES_PRICES.deliverabilityManager)} for 1,000 emails. In the Essentials plan, where new accounts start, it is included. <postSesPricing>What that plan costs</postSesPricing> is a post of its own.`,
          'Turned on in the console, it also counts opens and clicks, and for that it rewrites your links. You can switch that off on the same page.',
        ),
        docsText('If that answers your question, stop here. It is the least work on this page.'),
      ],
    },
    {
      id: 'eight',
      title: 'Eight you can host yourself',
      blocks: [
        docsText(
          `All of these publish their code, run on your own server and work with your own Amazon account. The stars are from GitHub on ${blogDate(BLOG_SES_DASHBOARDS_ON)}.`,
        ),
        docsWideTable(
          `Self-hosted dashboards for ${AMAZON_SES_NAME}`,
          ['Project', 'Stars', 'Licence', 'Sends', 'Newsletters', 'Receives', 'Runs beside it'],
          BLOG_SES_DASHBOARDS.map((dashboard) => [
            dashboard.name,
            homepageCount(dashboard.stars),
            dashboard.licence,
            dashboard.sends,
            dashboard.broadcasts ? 'Yes' : 'No',
            dashboard.receives,
            dashboard.needs,
          ]),
        ),
      ],
    },
    {
      id: 'two-questions',
      title: 'Two questions that decide',
      blocks: [
        docsText(
          '<b>Should your app go on calling Amazon?</b> If yes, take one that only watches. When the dashboard is down, your mail still goes out. If you would rather have API keys for each project, templates and retries, take one you send through. It is then part of your sending, and it has to be up.',
        ),
        docsText(
          `<b>May Amazon reach your server?</b> Most of these hear of a bounce when Amazon calls a public https address of theirs. ${asksAQueue()} fetch the events from a queue instead. That works behind a firewall, and the events wait in the queue while the server restarts. So on a private network your choice is one of these, or the hosted version of Sessy. Pages your readers open, such as the one to unsubscribe, still have to be public. <postSesBounces>One script sets up such a queue</postSesBounces>, if you would rather write your own.`,
        ),
      ],
    },
    {
      id: 'only-watch',
      title: 'Two that only watch',
      blocks: [
        docsText(
          '<b>Sessy</b> is the one to try first. A template it opens in the AWS console sets up the other side, it holds no AWS key, and it runs in one container. You see what happened to each recipient and why an email bounced. You can export it, and an agent can ask it over MCP. It knows the subject and the headers of an email, never the text. Its website also says <b>when not to use it</b>: if your dashboard has to stay on a private network.',
        ),
        docsText(
          '<b>SesDashboard</b> is the older and simpler one, written in PHP with MySQL: a list of your emails, and the events of each. It fits if PHP is what you run anyway.',
        ),
      ],
    },
    {
      id: 'send-through',
      title: 'Five you send through',
      blocks: [
        docsList(
          '<b>Plunk</b> has the most stars here and does the most for marketing: campaigns, workflows and segments. It receives email too.',
          '<b>useSend</b> has an API, SMTP and marketing email. Its readme says it is in beta and that receiving is still to come. The stock setup signs people in with GitHub, so you make a GitHub app first.',
          "<b>MillionSend</b> answers the calls of Resend's API, so an app that uses Resend changes two values. Its setup program makes the queue and the rights at Amazon for you.",
          "<b>Larasend</b> is for Laravel. You add its mail driver, and your code stays as it is. It can send through Cloudflare as well, and receives only there. It is at version 0.1.0.",
          `<b>${PRODUCT_NAME}</b> is ours. ${docsServerFrom(SITE_SERVER_AMAZON_SES_VERSION)}, it sends and receives through <amazonSes>your own Amazon account</amazonSes>. It answers Resend's calls too, and has <broadcasts>broadcasts</broadcasts>, <automations>automations</automations> and <inboxes>shared inboxes</inboxes>. It runs as one program that keeps its data in one file. Its code has been public only since December 2026, so judge it as you would any young project.`,
        ),
      ],
    },
    {
      id: 'something-else',
      title: 'If you want a newsletter or a mailbox',
      blocks: [
        docsList(
          '<b>Lewsnetter</b> is made for campaigns. You pick the readers with a line of SQL, or with a sentence if you connect a language model. It needs no database server beside it.',
          '<b>Kurrier</b> is a mail client with a calendar and contacts that can send through Amazon SES. We left it out of the table, because it shows your mail and not your bounce rate.',
        ),
      ],
    },
    {
      id: 'what-stays',
      title: 'What none of them takes off you',
      blocks: [
        docsText(
          'You still ask Amazon for <postSesSandbox>production access</postSesSandbox>, you still pay Amazon for each email, and too many bounces still get your account paused. A dashboard shows you the rate. Your list decides it.',
        ),
        docsText(
          "Read the licence as well. AGPL-3.0 asks you to publish your changes if other people use your changed copy over a network. MIT asks only that its notice stays in. Sessy's licence allows everything except offering it to others as a hosted service that competes with its maker.",
        ),
      ],
    },
    {
      id: 'which',
      title: 'Which one fits',
      blocks: [
        docsList(
          "<b>You look up an email now and then:</b> Amazon's Messages tab.",
          '<b>Your app stays as it is, and you want the whole history:</b> Sessy.',
          '<b>You send a lot of marketing email:</b> Plunk.',
          '<b>Your app is Laravel:</b> Larasend.',
          `<b>You come from Resend:</b> MillionSend or ${PRODUCT_NAME}.`,
          `<b>You want the replies in a shared inbox, on one small server:</b> ${PRODUCT_NAME}.`,
        ),
        docsText(
          'Not sure that it has to be Amazon? <postThreeServices>Here it is next to Resend and Cloudflare</postThreeServices>. And if you would rather host nothing, a hosted service costs more for each email and saves you the server.',
        ),
      ],
    },
  ],
  references: [
    {
      title: 'Virtual Deliverability Manager dashboard',
      url: 'https://docs.aws.amazon.com/ses/latest/dg/vdm-dashboard.html',
      publisher: 'Amazon',
    },
    {
      title: 'Getting started with Virtual Deliverability Manager',
      url: 'https://docs.aws.amazon.com/ses/latest/dg/vdm-get-started.html',
      publisher: 'Amazon',
    },
    { title: 'How Sessy works', url: 'https://sessy.do/how-it-works', publisher: 'Sessy' },
    ...BLOG_SES_DASHBOARDS.map(({ name, url }) => ({ title: name, url, publisher: 'GitHub' })),
    { title: 'Kurrier', url: 'https://github.com/kurrier-org/kurrier', publisher: 'GitHub' },
  ],
}
