import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import { BLOG_COVER_SCENES } from '@/constants/blog-cover-scenes'
import { BLOG_COVER_STICKER_COMPARED } from '@/constants/blog-cover-stickers'
import { BLOG_LINKS } from '@/constants/blog-links'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import { docsList, docsNote, docsTable, docsText } from '@/constants/docs'
import { BLOG_RESEND_INBOXES_READ_ON, BLOG_SOURCES_READ_ON } from '@/constants/blog'
import { siteServerHas } from '@/constants/site-changelog-npm'
import {
  SITE_SERVER_AMAZON_SES_VERSION,
  SITE_SERVER_ENGINE_VERSION,
} from '@/constants/site-server-versions'
import {
  HOMEPAGE_COMPARE_MAILGUN,
  HOMEPAGE_COMPARE_READ_ON,
  HOMEPAGE_COMPARE_RESEND,
} from '@/constants/homepage-compare'
import { blogDate } from '@/lib/blog'
import { homepageComparedAt, homepageRivalEmailCents } from '@/lib/homepage-compare'
import { homepageCount, homepageMoney } from '@/lib/homepage-pricing'
import type { BlogPost } from '@/types/interfaces/blog'
import {
  At,
  Cloud,
  Cube,
  EnvelopeSimple,
  Lightning,
  PaperPlaneTilt,
  Stack,
  Tray,
} from '@phosphor-icons/react'
import { APP_NAME } from '@repo/api/constants/app-config'
import { siteServices } from '@/constants/site-services'
import { PRODUCT_NAME, PRODUCT_REPOSITORY_URL } from '@repo/api/constants/product-config'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export const BLOG_ALTERNATIVES_SIZES: number[] = [50_000, 100_000]

const priced = (): string[][] =>
  homepageComparedAt(HOMEPAGE_COMPARE_RESEND, BLOG_ALTERNATIVES_SIZES).map((resend) => [
    homepageCount(resend.emails),
    homepageMoney(resend.oursCents),
    homepageMoney(resend.theirsCents),
    homepageMoney(homepageRivalEmailCents(HOMEPAGE_COMPARE_MAILGUN, resend.emails)),
  ])

export const BLOG_POST_ALTERNATIVES: BlogPost = {
  slug: BLOG_SLUGS.ALTERNATIVES,
  title: () => 'Resend alternatives: seven email APIs compared',
  description: () =>
    'Seven alternatives to Resend, compared on what matters when you move: open source or not, self-hosting, marketing email, receiving, and what delivers the mail.',
  published: '2026-12-05',
  updated: '2026-12-31',
  author: BLOG_AUTHOR_IDS.BENJAMIN,
  topics: [BLOG_TOPIC_IDS.COMPARISONS, BLOG_TOPIC_IDS.RESEND],
  tags: [BLOG_TAG_IDS.EMAIL_API, BLOG_TAG_IDS.PRICING, BLOG_TAG_IDS.SELF_HOSTING],
  cover: {
    tone: FEATURE_TONES.NEUTRAL,
    scene: BLOG_COVER_SCENES.GRID,
    icons: [PaperPlaneTilt, EnvelopeSimple, Cloud, Lightning, At, Tray, Cube, Stack],
    words: [],
    stickers: [BLOG_COVER_STICKER_COMPARED],
  },
  links: BLOG_LINKS,
  tldr: () => [
    'Resend is a good email API. People look for an alternative for three reasons: the price at their size, wanting the code, or wanting to host it.',
    `Amazon SES, Postmark, Mailgun and SendGrid are hosted services. useSend, Plunk and ${PRODUCT_NAME} publish their code and can run on your own server.`,
    `Of the open source three, useSend and Plunk send through your own Amazon SES account. ${PRODUCT_NAME} sends through ${APP_NAME} on our cloud, and in the way you choose on a server of your own.${siteServerHas(SITE_SERVER_AMAZON_SES_VERSION) ? ' Your own Amazon SES account is one of those ways.' : ''}`,
    `${PRODUCT_NAME} is the one that answers Resend's own API calls, so an app keeps its code.`,
    `We make one of the seven. Every fact about the others was read from their own pages on ${blogDate(BLOG_SOURCES_READ_ON)}, the prices of Resend and Mailgun on ${blogDate(HOMEPAGE_COMPARE_READ_ON)}, and what Resend says about its inboxes on ${blogDate(BLOG_RESEND_INBOXES_READ_ON)}.`,
  ],
  sections: () => [
    {
      id: 'why-look',
      title: 'Why people look for an alternative',
      blocks: [
        docsText(
          'Resend set the bar for how an email API should feel, and most teams that leave it are not unhappy with that. They leave for one of three reasons.',
        ),
        docsList(
          '<b>The bill at their size.</b> Email and marketing are priced separately there, and marketing is billed by the number of contacts. <postPricing>The numbers are in a post of their own</postPricing>.',
          '<b>The code.</b> Email carries sign-in codes and invoices. Some teams want to read what handles them.',
          '<b>The server.</b> Some data may not leave a country or a company, so the service has to run where they say.',
        ),
      ],
    },
    {
      id: 'at-a-glance',
      title: 'The seven at a glance',
      blocks: [
        docsText(
          'The first four are hosted services: you send through them, and they run everything. The last three publish their code.',
        ),
        docsTable(
          'What each service is',
          ['Service', 'In its own words', 'Code published', 'Runs on your server'],
          [
            ['Amazon SES', 'A "cloud-based email service provider"', 'No', 'No'],
            [
              'Postmark',
              '"a fast and reliable email delivery service for developers"',
              'No',
              'No',
            ],
            [
              'Mailgun',
              '"Transactional Email Delivery Service & API for Developers"',
              'No',
              'No',
            ],
            ['SendGrid', '"The trusted SendGrid Email API for delivery at scale"', 'No', 'No'],
            [
              'useSend',
              '"The open source email platform for everyone"',
              'Yes, AGPL-3.0',
              'Yes, with your own Amazon SES account',
            ],
            ['Plunk', '"The Open-Source Email Platform"', 'Yes, AGPL-3.0', 'Yes, with Docker Compose'],
            [
              PRODUCT_NAME,
              'An open source email platform that sends and receives',
              'Yes, MIT',
              'Yes, with an image and <selfHost>a one-line installer</selfHost>',
            ],
          ],
        ),
      ],
    },
    {
      id: 'marketing-and-receiving',
      title: 'Marketing email and receiving',
      blocks: [
        docsText(
          'An email API that only sends leaves you looking for a second tool the day you need a newsletter or a reply address. This is what each one says it covers.',
        ),
        docsTable(
          'Marketing email and receiving, by service',
          ['Service', 'Marketing email', 'Receives email'],
          [
            [
              'Resend, for reference',
              'Yes, billed by the number of contacts',
              'Yes, by webhook and in inboxes',
            ],
            ['Amazon SES', 'Yes, in the same product', 'Yes, as Mail Manager'],
            ['Postmark', 'Yes, as broadcast Message Streams', 'Yes, on its Pro and Platform plans'],
            ['Mailgun', 'Mailing lists', 'Yes, as Inbound Routing'],
            ['SendGrid', 'Yes, as Marketing Campaigns', 'Its product page does not say'],
            ['useSend', 'Yes, as marketing emails', 'Not yet: unticked on its feature list'],
            ['Plunk', 'Yes, as campaigns', 'Yes, with a webhook for each email'],
            [
              PRODUCT_NAME,
              '<broadcasts>Broadcasts</broadcasts>, <audiences>audiences</audiences> and <automations>automations</automations>, in every plan',
              'Yes, as <inbound>events and webhooks</inbound> and in <inboxes>inboxes a team shares</inboxes>',
            ],
          ],
        ),
      ],
    },
    {
      id: 'what-delivers',
      title: 'What delivers the mail',
      blocks: [
        docsText(
          'Open source email software is two things: the application, and whatever hands the mail to other mail servers. The second part decides whether your email arrives, so ask each project what it uses.',
        ),
        docsList(
          'useSend says of its self-hosted plan: "Sends through your own AWS SES account". You pay AWS directly.',
          'Plunk installs with Docker Compose and, as its self-hosting guide says, sends through an Amazon SES account of your own.',
          `On our cloud, ${PRODUCT_NAME} sends through ${APP_NAME}, the infrastructure we run, and through nothing else. A server of your own chooses: a key of your account at ${siteServices()}, or, since version ${SITE_SERVER_ENGINE_VERSION}, its own sending engine. <postPlatform>How the two fit together</postPlatform> has its own post.`,
        ),
      ],
    },
    {
      id: 'where-each-starts',
      title: 'Where each one starts',
      blocks: [
        docsText(
          `What it takes to try each one, as their pages put it on ${blogDate(BLOG_SOURCES_READ_ON)}.`,
        ),
        docsList(
          `Resend has a free plan of ${homepageCount(HOMEPAGE_COMPARE_RESEND.freeEmails)} emails a month.`,
          'Amazon SES lists no free monthly allowance on its pricing page. New AWS customers get free tier credits, and after that <postSesPricing>one of two prices</postSesPricing> applies.',
          'Postmark has a free plan, in its words to "Test your integration with 100 emails/month".',
          `Mailgun has a free plan of ${homepageCount(HOMEPAGE_COMPARE_MAILGUN.freeEmails)} emails a month, in its words "100 emails per day".`,
          "SendGrid's page offers a free trial.",
          'useSend is free to host yourself. Its cloud starts at $10 a month and is pay as you go after that.',
          'Plunk has a plan it calls "Free forever", with 1,000 emails a month.',
          `${PRODUCT_NAME} has a free plan. On a server of your own there is no plan to buy: you pay your host, and the service you send through, if you choose one. The <pricing>pricing page</pricing> has the numbers.`,
        ),
      ],
    },
    {
      id: 'price-at-size',
      title: 'What three of them cost at two sizes',
      blocks: [
        docsText(
          'Our pricing page compares against Resend, send.io, SendGrid, Mailgun and Postmark, so their prices are in our own code. Here are Resend and Mailgun next to us for email alone, at the cheapest option each has at that size, extra emails included.',
        ),
        docsTable(
          'A month of email, by size',
          ['Emails a month', PRODUCT_NAME, 'Resend', 'Mailgun'],
          priced(),
        ),
        docsNote(
          'The table shows where another service costs less than we do. For the other services, open their pricing pages: the links are at the end.',
        ),
      ],
    },
    {
      id: 'how-to-choose',
      title: 'How to choose',
      blocks: [
        docsList(
          'You build on AWS and want sending as one more AWS service: Amazon SES. <postThreeServices>Here it is next to Resend and Cloudflare Email</postThreeServices>.',
          'You want a hosted service with separate streams for transactional and broadcast mail: Postmark.',
          'You want validation and testing from the vendor that sends: Mailgun.',
          'You are a Twilio customer already: SendGrid.',
          `You want the code, and you have an Amazon SES account: useSend, or ${PRODUCT_NAME} on a server of your own${siteServerHas(SITE_SERVER_AMAZON_SES_VERSION) ? '' : `, from version ${SITE_SERVER_AMAZON_SES_VERSION} of it, which is not out yet`}. There are more, and <postSesDashboards>eight of them are compared here</postSesDashboards>.`,
          'You want the code and a Docker Compose install: Plunk.',
          `You have code written against the Resend SDK and want to keep it: ${PRODUCT_NAME}. <postMigration>Moving takes six steps</postMigration>.`,
        ),
        docsText(
          'Whichever you pick, send a week of real mail through it before you move everything. A table tells you what a service offers, and only your own mail tells you how it arrives.',
        ),
      ],
    },
  ],
  references: [
    { title: 'Resend pricing', url: HOMEPAGE_COMPARE_RESEND.source, publisher: 'Resend' },
    {
      title: 'Resend Inboxes',
      url: 'https://resend.com/docs/dashboard/inboxes/introduction',
      publisher: 'Resend',
    },
    { title: 'Amazon SES', url: 'https://aws.amazon.com/ses/', publisher: 'Amazon Web Services' },
    {
      title: 'Amazon SES pricing',
      url: 'https://aws.amazon.com/ses/pricing/',
      publisher: 'Amazon Web Services',
    },
    { title: 'Postmark pricing', url: 'https://postmarkapp.com/pricing', publisher: 'Postmark' },
    { title: 'Mailgun pricing', url: HOMEPAGE_COMPARE_MAILGUN.source, publisher: 'Mailgun' },
    {
      title: 'Twilio SendGrid',
      url: 'https://www.twilio.com/en-us/sendgrid',
      publisher: 'Twilio',
    },
    { title: 'useSend', url: 'https://usesend.com/', publisher: 'useSend' },
    {
      title: 'useSend on GitHub',
      url: 'https://github.com/usesend/useSend',
      publisher: 'GitHub',
    },
    { title: 'Plunk pricing', url: 'https://www.useplunk.com/pricing', publisher: 'Plunk' },
    { title: 'Plunk on GitHub', url: 'https://github.com/useplunk/plunk', publisher: 'GitHub' },
    {
      title: 'Plunk self-hosting',
      url: 'https://docs.useplunk.com/self-hosting/introduction',
      publisher: 'Plunk',
    },
    { title: `${PRODUCT_NAME} on GitHub`, url: PRODUCT_REPOSITORY_URL, publisher: 'GitHub' },
  ],
}
