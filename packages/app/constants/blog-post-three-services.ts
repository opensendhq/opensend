import { HomepageMarkAmazonSes } from '@/components/homepage/homepage-mark-amazon-ses'
import { HomepageMarkCloudflare } from '@/components/homepage/homepage-mark-cloudflare'
import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import { BLOG_COVER_SCENES } from '@/constants/blog-cover-scenes'
import {
  BLOG_COVER_BILL_EMAILS,
  BLOG_COVER_STICKER_THREE_SERVICES,
} from '@/constants/blog-cover-stickers'
import { BLOG_LINKS } from '@/constants/blog-links'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import { docsList, docsTable, docsText, docsWideTable } from '@/constants/docs'
import { docsServerFrom } from '@/constants/docs-server-release'
import { HOMEPAGE_CENTS_PER_UNIT } from '@/constants/homepage'
import {
  HOMEPAGE_COMPARE_RESEND,
  HOMEPAGE_COMPARE_SENDS,
} from '@/constants/homepage-compare'
import {
  AMAZON_SES_PLAN_PRICES,
  AMAZON_SES_PRICES,
  AMAZON_SES_PRICING_URL,
  CLOUDFLARE_EMAIL_PRICES,
  CLOUDFLARE_EMAIL_PRICING_URL,
  SENDING_PRICES_MONTH,
  SENDING_PRICES_READ_ON,
} from '@/constants/sending-prices'
import { SITE_SERVER_AMAZON_SES_VERSION } from '@/constants/site-server-versions'
import { blogDate } from '@/lib/blog'
import { homepageComparedAt, homepageRivalEmailCents } from '@/lib/homepage-compare'
import { homepageCount, homepageMoney } from '@/lib/homepage-pricing'
import {
  amazonSesPlanBill,
  cloudflareEmailBill,
  sendingBill,
  sendingPrice,
} from '@/lib/sending-prices'
import type { BlogPost } from '@/types/interfaces/blog'
import { PaperPlaneTilt } from '@phosphor-icons/react'
import { AMAZON_SES_NAME } from '@repo/api/constants/amazon-ses-names'
import { APP_NAME } from '@repo/api/constants/app-config'
import { CLOUDFLARE_EMAIL_NAME, CLOUDFLARE_NAME } from '@repo/api/constants/cloudflare-names'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export const BLOG_THREE_SERVICES_LARGEST: number = 1_000_000

export const BLOG_THREE_SERVICES_SIZES: number[] = [
  3_000,
  10_000,
  50_000,
  100_000,
  500_000,
  BLOG_THREE_SERVICES_LARGEST,
]

const resendDollars = (emails: number): number =>
  homepageRivalEmailCents(HOMEPAGE_COMPARE_RESEND, emails) / HOMEPAGE_CENTS_PER_UNIT

const resendBill = (emails: number): string => sendingBill(resendDollars(emails))

const amazonBill = (emails: number): string =>
  sendingBill(amazonSesPlanBill(AMAZON_SES_PLAN_PRICES.ESSENTIALS, emails))

const cloudflareBill = (emails: number): string => sendingBill(cloudflareEmailBill(emails))

const apart = (emails: number): string =>
  sendingBill(Math.abs(resendDollars(emails) - cloudflareEmailBill(emails)))

const timesAsMuch = (emails: number): string =>
  (resendDollars(emails) / cloudflareEmailBill(emails)).toLocaleString('en-US', {
    maximumFractionDigits: 1,
  })

const ourMonth = (): string =>
  homepageComparedAt(HOMEPAGE_COMPARE_RESEND, [BLOG_COVER_BILL_EMAILS])
    .map(({ contacts, oursCents, theirsCents, billCents }) =>
      [
        `On our cloud, ${homepageCount(BLOG_COVER_BILL_EMAILS)} emails a month cost ${homepageMoney(oursCents)}, newsletters to ${homepageCount(contacts)} contacts included, ${HOMEPAGE_COMPARE_SENDS} a month to each.`,
        ...(billCents === null
          ? []
          : [
              `The same month at Resend costs ${homepageMoney(theirsCents)} without the newsletters and ${homepageMoney(billCents)} with them.`,
            ]),
      ].join(' '),
    )
    .join(' ')

export const BLOG_POST_THREE_SERVICES: BlogPost = {
  slug: BLOG_SLUGS.THREE_SERVICES,
  title: () => `${HOMEPAGE_COMPARE_RESEND.name} vs ${AMAZON_SES_NAME} vs ${CLOUDFLARE_EMAIL_NAME}`,
  description: () =>
    `What the three cost from 3,000 to a million emails a month, what each asks before your first email, and which one fits. Prices from ${SENDING_PRICES_MONTH}.`,
  published: '2027-01-01',
  author: BLOG_AUTHOR_IDS.BENJAMIN,
  topics: [BLOG_TOPIC_IDS.COMPARISONS, BLOG_TOPIC_IDS.RESEND],
  tags: [
    BLOG_TAG_IDS.AMAZON_SES,
    BLOG_TAG_IDS.CLOUDFLARE,
    BLOG_TAG_IDS.EMAIL_API,
    BLOG_TAG_IDS.PRICING,
  ],
  cover: {
    tone: FEATURE_TONES.GREEN,
    scene: BLOG_COVER_SCENES.STACK,
    icons: [PaperPlaneTilt, HomepageMarkAmazonSes, HomepageMarkCloudflare],
    words: [
      () => HOMEPAGE_COMPARE_RESEND.name,
      () => AMAZON_SES_NAME,
      () => CLOUDFLARE_EMAIL_NAME,
    ],
    stickers: [BLOG_COVER_STICKER_THREE_SERVICES],
  },
  links: BLOG_LINKS,
  tldr: () => [
    `${AMAZON_SES_NAME} is the cheapest at nearly every size. ${homepageCount(BLOG_COVER_BILL_EMAILS)} emails a month cost ${amazonBill(BLOG_COVER_BILL_EMAILS)} there, ${resendBill(BLOG_COVER_BILL_EMAILS)} at Resend and ${cloudflareBill(BLOG_COVER_BILL_EMAILS)} at ${CLOUDFLARE_NAME}.`,
    'Resend asks the least before your first email and does the most: newsletters, receiving, inboxes for a team, and the text of each email for 30 days.',
    `${CLOUDFLARE_EMAIL_NAME} makes sense when your code runs on Workers already. It takes no newsletters, and you learn your daily limit only once you have an account.`,
    'Amazon has to let you in before you can write to strangers. The first answer takes up to 96 hours, and it can be a no.',
    `We make a fourth service, ${PRODUCT_NAME}, so keep that in mind. The prices are from ${blogDate(SENDING_PRICES_READ_ON)}.`,
  ],
  sections: () => [
    {
      id: 'which-one',
      title: 'Which one fits',
      blocks: [
        docsTable(
          'Which of the three fits',
          ['Service', 'Take it if', 'Think twice if'],
          [
            [
              'Resend',
              'You want to send today, and one service for receipts, newsletters and replies',
              'You send several hundred thousand emails a month. It is the dearest of the three there.',
            ],
            [
              AMAZON_SES_NAME,
              'You send a lot, or your app lives on AWS and somebody looks after it',
              'You have to write to customers this week',
            ],
            [
              CLOUDFLARE_EMAIL_NAME,
              'Your app runs on Workers and sends codes, receipts and alerts',
              `You send a newsletter, or your DNS cannot move to ${CLOUDFLARE_NAME}`,
            ],
          ],
        ),
      ],
    },
    {
      id: 'price',
      title: 'What a month costs',
      blocks: [
        docsTable(
          'The bill for a month of email',
          ['Emails a month', 'Resend', AMAZON_SES_NAME, CLOUDFLARE_EMAIL_NAME],
          BLOG_THREE_SERVICES_SIZES.map((emails) => [
            homepageCount(emails),
            resendBill(emails),
            amazonBill(emails),
            cloudflareBill(emails),
          ]),
        ),
        docsText(
          `Resend's free plan covers ${homepageCount(HOMEPAGE_COMPARE_RESEND.freeEmails)} a month, at most 100 a day. At ${homepageCount(BLOG_COVER_BILL_EMAILS)} Resend and ${CLOUDFLARE_NAME} are ${apart(BLOG_COVER_BILL_EMAILS)} apart, and at ${homepageCount(BLOG_THREE_SERVICES_LARGEST)} Resend costs ${timesAsMuch(BLOG_THREE_SERVICES_LARGEST)} times as much. From the second row on, Amazon is far below both.`,
        ),
        docsList(
          `<b>${CLOUDFLARE_NAME}'s column includes ${sendingPrice(CLOUDFLARE_EMAIL_PRICES.monthly)} for Workers.</b> Take it off if you pay that already.`,
          `<b>Amazon's column is the Essentials plan</b>, where new accounts start. Without a plan, 1,000 emails cost ${sendingPrice(AMAZON_SES_PRICES.sent)}. <postSesPricing>How to change that</postSesPricing>, and what you lose. Attachments cost ${sendingPrice(AMAZON_SES_PRICES.attachmentGigabyte)} more for each GB.`,
          `<b>Newsletters are extra at Resend.</b> They are billed by contacts: free up to ${homepageCount(HOMEPAGE_COMPARE_RESEND.freeContacts)}, then ${homepageMoney(HOMEPAGE_COMPARE_RESEND.contacts[0].cents)} a month for up to ${homepageCount(HOMEPAGE_COMPARE_RESEND.contacts[0].contacts)}.`,
          `<b>One email to three people counts three times</b> at Resend and at Amazon. ${CLOUDFLARE_NAME} counts people for its daily limit, and does not say outright that the bill does the same. Resend also counts the emails you receive.`,
        ),
      ],
    },
    {
      id: 'first-email',
      title: 'What stands before the first email',
      blocks: [
        docsList(
          `<b>Resend:</b> add the DNS records of your domain, take a key, send. The free plan allows 100 emails a day.`,
          '<b>Amazon:</b> open an AWS account, verify your domain, and <postSesSandbox>ask for production access</postSesSandbox>. Until Amazon agrees, you can write only to addresses you have verified.',
          `<b>${CLOUDFLARE_NAME}:</b> pay ${sendingPrice(CLOUDFLARE_EMAIL_PRICES.monthly)} a month for Workers and have your domain on its DNS. It adds the records itself. Without paying, you can write only to addresses you have verified. <postCloudflareEmail>How many you may send a day</postCloudflareEmail>, your account tells you.`,
        ),
      ],
    },
    {
      id: 'side-by-side',
      title: 'Side by side',
      blocks: [
        docsWideTable(
          'What each of the three does',
          ['What', 'Resend', AMAZON_SES_NAME, CLOUDFLARE_EMAIL_NAME],
          [
            ['Newsletters', 'Yes, with an editor', 'Yes, if you build it', 'Not allowed'],
            [
              'Receiving',
              'By webhook, in inboxes',
              'To a bucket or your code',
              'Forwarded, or to a Worker',
            ],
            ['You hear of a bounce', 'By webhook', 'By email, topic or queue', 'By email or queue'],
            ['Opens and clicks', 'Yes', 'Yes', 'Not documented'],
            [
              'Looking up an email',
              '30 days, with its text',
              '30 days, without its text',
              '31 days, its text about 7',
            ],
            ['SMTP ports', '25, 465, 587, 2465, 2587', '25, 465, 587, 2465, 2587', '465'],
            ['Bounces', 'Below 4%', 'Below 2%', 'Below 2%'],
            ['Spam reports', 'Below 0.08%', 'Below 0.1%', 'Below 0.1%'],
            ['Sending is', 'Released', 'Released', 'Marked Beta'],
          ],
        ),
        docsText(
          'To look up an email at Amazon, you first turn on its Virtual Deliverability Manager. The text is only in an archive that costs extra. <postSesDashboards>What the manager shows, and nine dashboards you can host yourself</postSesDashboards>.',
        ),
      ],
    },
    {
      id: 'not-in-the-table',
      title: 'Three things a table does not show',
      blocks: [
        docsList(
          "<b>What happens at the limit.</b> Resend's paid plans stop at their number until an admin allows extra emails. Turn that on before you need it. Amazon and Cloudflare refuse what is over your daily quota, and your program has to try again.",
          '<b>Where the record of your email is kept.</b> Resend stores it in the United States, even if you send from its Region in Ireland. It says so itself.',
          '<b>Who does the work.</b> At Resend a bounce is taken care of: the address is blocked, and you see why. At Amazon it is blocked as well, and you get an email about it. For your program to hear of it, you set up events, a queue and the rights for both. <postSesBounces>Here is the code</postSesBounces>.',
        ),
      ],
    },
    {
      id: 'changing',
      title: 'If you change your mind later',
      blocks: [
        docsText(
          'All three take SMTP. If your app sends that way, moving means four new settings in your app, and your domain set up again. If it uses an SDK, you also rewrite each call.',
        ),
        docsText(
          'Either way, take the list of blocked addresses along. Otherwise you write to all of them again, and your first week at the new service is full of bounces.',
        ),
      ],
    },
    {
      id: 'us',
      title: 'Where we come in',
      blocks: [
        docsText(
          `${ourMonth()} There you send through ${APP_NAME}, the infrastructure we run, and need no account at Amazon or ${CLOUDFLARE_NAME}. <pricing>Our prices</pricing> are on one page.`,
        ),
        docsText(
          `${docsServerFrom(SITE_SERVER_AMAZON_SES_VERSION)}, ${PRODUCT_NAME} can also sit on top of <amazonSes>your own Amazon account</amazonSes> or <cloudflareEmail>your own ${CLOUDFLARE_NAME} account</cloudflareEmail>. You pay them their price and get a dashboard, webhooks and an API on top. It answers Resend's calls, so most <resendDocs>code written for Resend</resendDocs> needs a new address and a new key, and no other change.`,
        ),
        docsText(
          `Both are new. So far we have run them against AWS's own emulator and a stand-in for ${CLOUDFLARE_NAME}, not against the real services.`,
        ),
      ],
    },
  ],
  references: [
    { title: 'Pricing', url: HOMEPAGE_COMPARE_RESEND.source, publisher: 'Resend' },
    {
      title: 'Account quotas and limits',
      url: 'https://resend.com/docs/knowledge-base/account-quotas-and-limits',
      publisher: 'Resend',
    },
    {
      title: 'Choosing a Region',
      url: 'https://resend.com/docs/dashboard/domains/regions',
      publisher: 'Resend',
    },
    { title: 'Amazon SES pricing', url: AMAZON_SES_PRICING_URL, publisher: 'Amazon' },
    {
      title: 'Request production access',
      url: 'https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html',
      publisher: 'Amazon',
    },
    {
      title: 'SMTP credentials and connections',
      url: 'https://docs.aws.amazon.com/ses/latest/dg/smtp-credentials.html',
      publisher: 'Amazon',
    },
    { title: 'Pricing', url: CLOUDFLARE_EMAIL_PRICING_URL, publisher: CLOUDFLARE_NAME },
    {
      title: 'Limits',
      url: 'https://developers.cloudflare.com/email-service/platform/limits/',
      publisher: CLOUDFLARE_NAME,
    },
    {
      title: 'Email deliverability',
      url: 'https://developers.cloudflare.com/email-service/concepts/deliverability/',
      publisher: CLOUDFLARE_NAME,
    },
  ],
}
