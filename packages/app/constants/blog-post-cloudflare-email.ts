import { HomepageMarkCloudflare } from '@/components/homepage/homepage-mark-cloudflare'
import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import { BLOG_COVER_SCENES } from '@/constants/blog-cover-scenes'
import { BLOG_COVER_STICKER_CLOUDFLARE_EMAIL } from '@/constants/blog-cover-stickers'
import { BLOG_LINKS } from '@/constants/blog-links'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import { DOCS_BASH, docsCode, docsList, docsTable, docsText } from '@/constants/docs'
import { docsServerFrom } from '@/constants/docs-server-release'
import { HOMEPAGE_CENTS_PER_UNIT } from '@/constants/homepage'
import {
  CLOUDFLARE_EMAIL_PRICES,
  CLOUDFLARE_EMAIL_PRICING_URL,
  SENDING_PRICES_READ_ON,
  SENDING_PRICES_UNIT,
} from '@/constants/sending-prices'
import { SITE_SERVER_CLOUDFLARE_VERSION } from '@/constants/site-server-versions'
import { blogDate } from '@/lib/blog'
import { homepageCount } from '@/lib/homepage-pricing'
import { cloudflareEmailBill, sendingBill, sendingPrice } from '@/lib/sending-prices'
import type { BlogPost } from '@/types/interfaces/blog'
import { At, Code, PaperPlaneTilt, Tray } from '@phosphor-icons/react'
import { CLOUDFLARE_EMAIL_NAME, CLOUDFLARE_NAME } from '@repo/api/constants/cloudflare-names'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export const BLOG_CLOUDFLARE_SIZES: number[] = [3_000, 10_000, 50_000, 100_000, 500_000, 1_000_000]

export const BLOG_CLOUDFLARE_SEND: string = `curl "https://api.cloudflare.com/client/v4/accounts/$ACCOUNT_ID/email/sending/send" \\
  --header "Authorization: Bearer $API_TOKEN" \\
  --header "Content-Type: application/json" \\
  --data '{
    "from": "orders@example.com",
    "to": "ada@example.net",
    "subject": "Your order is on its way",
    "text": "It left our warehouse this morning."
  }'`

export const BLOG_CLOUDFLARE_LIMIT: string = `curl "https://api.cloudflare.com/client/v4/accounts/$ACCOUNT_ID/email/sending/limits" \\
  --header "Authorization: Bearer $API_TOKEN"`

const included = (): string => homepageCount(CLOUDFLARE_EMAIL_PRICES.included)

const perThousand = (): string => sendingPrice(CLOUDFLARE_EMAIL_PRICES.perThousand)

const monthly = (): string => sendingPrice(CLOUDFLARE_EMAIL_PRICES.monthly)

const eachThousand = (emails: number): number =>
  Math.round(
    Math.round(cloudflareEmailBill(emails) * HOMEPAGE_CENTS_PER_UNIT) /
      (emails / SENDING_PRICES_UNIT),
  ) / HOMEPAGE_CENTS_PER_UNIT

export const BLOG_POST_CLOUDFLARE_EMAIL: BlogPost = {
  slug: BLOG_SLUGS.CLOUDFLARE_EMAIL,
  title: () => `${CLOUDFLARE_EMAIL_NAME} pricing, limits and catches`,
  description: () =>
    `${CLOUDFLARE_NAME} Email Service costs ${monthly()} a month with ${included()} emails, then ${perThousand()} for 1,000. What is free, the limits, the SMTP settings, and what it refuses.`,
  published: '2027-01-01',
  author: BLOG_AUTHOR_IDS.ARTA,
  topics: [BLOG_TOPIC_IDS.EXPLAINERS],
  tags: [BLOG_TAG_IDS.CLOUDFLARE, BLOG_TAG_IDS.PRICING],
  cover: {
    tone: FEATURE_TONES.NEUTRAL,
    scene: BLOG_COVER_SCENES.HUB,
    icons: [HomepageMarkCloudflare, PaperPlaneTilt, Tray, At, Code],
    words: [],
    stickers: [BLOG_COVER_STICKER_CLOUDFLARE_EMAIL],
  },
  links: BLOG_LINKS,
  tldr: () => [
    `${CLOUDFLARE_EMAIL_NAME} costs ${monthly()} a month with ${included()} emails in it, then ${perThousand()} for each 1,000 more. Receiving is free.`,
    'On the free plan you can write only to addresses you have verified in your own account.',
    'There is a daily limit as well, and it starts low. No page names a number, but one call tells you yours.',
    `It is made for receipts and sign-in codes. Newsletters are not allowed, and your domain has to use ${CLOUDFLARE_NAME}'s DNS.`,
    `Sending is still marked Beta. We read all of this in ${CLOUDFLARE_NAME}'s documentation on ${blogDate(SENDING_PRICES_READ_ON)}.`,
  ],
  sections: () => [
    {
      id: 'costs',
      title: 'What a month costs',
      blocks: [
        docsText(
          `${CLOUDFLARE_NAME} calls the product Email Service. It is part of Workers, its platform for running code, and to write to anyone you need the Workers Paid plan at ${monthly()} a month.`,
        ),
        docsTable(
          `A month of ${CLOUDFLARE_EMAIL_NAME}`,
          ['Emails a month', 'The bill', 'That is, for each 1,000'],
          BLOG_CLOUDFLARE_SIZES.map((emails) => [
            homepageCount(emails),
            sendingBill(cloudflareEmailBill(emails)),
            sendingBill(eachThousand(emails)),
          ]),
        ),
        docsText(
          `Do you pay for Workers already? Then the ${monthly()} is nothing extra, and the first ${included()} emails cost you nothing.`,
        ),
        docsText('What is counted:'),
        docsList(
          `Reckon with one for each recipient. The daily limit counts that way, and ${CLOUDFLARE_NAME}'s pages suggest that the bill does too, without saying it outright.`,
          'An email that bounces counts.',
          `An email that ${CLOUDFLARE_NAME} refuses at the moment you send it does not, and neither does one to an address on your suppression list. Once an email is accepted it counts, whatever becomes of it.`,
          'An email to an address you have verified in your account is free on every plan.',
          'Receiving is free, however much arrives. If a Worker of yours handles it, that Worker is billed like any other.',
        ),
      ],
    },
    {
      id: 'free-plan',
      title: 'What the free plan is good for',
      blocks: [
        docsText(
          'Since November 2026 sending is part of the free plan too, but only to addresses you have verified in your account, 200 at most. That is enough for alerts to your own team, for a contact form that writes to you, and for building everything before you pay. An email to anyone else is refused.',
        ),
      ],
    },
    {
      id: 'daily-limit',
      title: 'The daily limit, and how to see yours',
      blocks: [
        docsText(
          `New accounts, writes ${CLOUDFLARE_NAME}, "start with a conservative daily quota". It grows with the way you send. No page says how much it is at the start. Ask for yours before you build on it:`,
        ),
        docsCode(DOCS_BASH, BLOG_CLOUDFLARE_LIMIT),
        docsText(
          'In the `result` of the answer, `quota.value` is how many you may send in a day, and `usage.sent` how many of them are gone. A `quota` of `null` means that there is no number for your account yet. Recipients whose address you have verified in your account do not count. A token with the permission Email Sending: Read is enough.',
        ),
        docsText('This is how it looks to your program when the day is used up:'),
        docsTable(
          'The answer when the day is used up',
          ['You send', 'You get'],
          [
            ['Over HTTP', '`429`'],
            ['Over SMTP', '`451 4.7.1`'],
            ['From a Worker', '`E_DAILY_LIMIT_EXCEEDED`'],
          ],
        ),
        docsText(
          'Each of them means "later". Keep the email and try it again, and do not mark it as failed.',
        ),
        docsText(
          `To have the limit raised, open <b>Settings</b> in the ${CLOUDFLARE_NAME} dashboard, then <b>Limits</b>, and press <b>Request increase</b>. Do it well before a launch: ${CLOUDFLARE_NAME} does not say how long an answer takes.`,
        ),
      ],
    },
    {
      id: 'three-ways',
      title: 'Three ways to send',
      blocks: [
        docsText(
          `Your domain comes first. Open <b>Compute</b>, <b>Email Service</b>, <b>Email Sending</b> in the dashboard and choose <b>Onboard Domain</b>. ${CLOUDFLARE_NAME} writes the DNS records itself, and they usually work within 15 minutes.`,
        ),
        docsText(
          'A Worker then sends through a binding and needs no key at all. Everything else can use HTTP, with an API token that may send:',
        ),
        docsCode(DOCS_BASH, BLOG_CLOUDFLARE_SEND),
        docsText('And for software that only knows a mail server, there is SMTP:'),
        docsTable(
          'The SMTP settings',
          ['Setting', 'Value'],
          [
            ['Server', '`smtp.mx.cloudflare.net`'],
            ['Port', '`465`'],
            ['Security', 'TLS from the start, often listed as SSL/TLS'],
            ['Username', '`api_token`, for everyone'],
            ['Password', 'An API token with the permission Email Sending: Edit'],
          ],
        ),
        docsText(
          'Many programs suggest port 587 with STARTTLS. That does not work here, and neither does port 25.',
        ),
      ],
    },
    {
      id: 'catches',
      title: 'What catches people out',
      blocks: [
        docsList(
          `<b>No newsletters.</b> ${CLOUDFLARE_NAME}'s own answer to whether you can send marketing email begins with "No." It takes transactional email only: a receipt, a code, an alert.`,
          `<b>Your domain has to use ${CLOUDFLARE_NAME}'s DNS.</b> If its records live somewhere else, they have to move first.`,
          `<b>It may add a strict DMARC record.</b> If your domain has none, ${CLOUDFLARE_NAME} writes one with \`p=reject\`. Mail from that domain that leaves somewhere else, such as from a newsletter tool, can then be turned away unless it passes DMARC by itself. Publish a record of your own first.`,
          '<b>One blocked address stops the whole email.</b> If one of ten recipients is on your suppression list, all ten get nothing. Turn on <b>Drop suppressed recipients</b> for the domain, and the other nine get it.',
          '<b>A full mailbox can block somebody for a day.</b> The next sign-in code to that person is then refused as well. An address that does not exist stays blocked until you take it off the list.',
          '<b>Unknown headers are refused.</b> There is a list of the headers you may set, and any that starts with `X-` is fine. With one other header, the whole email is refused.',
          `<b>No webhook tells you of a bounce.</b> ${CLOUDFLARE_NAME} mails a hard bounce to the address you sent from. For your program to hear of it, you have the events of each sending domain put into a ${CLOUDFLARE_NAME} queue, and write what reads them. The documentation says nothing of counting opens or clicks.`,
        ),
      ],
    },
    {
      id: 'limits',
      title: 'The other limits',
      blocks: [
        docsTable(
          `Limits of ${CLOUDFLARE_EMAIL_NAME}`,
          ['What', 'How much'],
          [
            ['Recipients of one email, copies included', '50'],
            ['Size of one email, attachments included', '25 MiB'],
            ['All headers of your own together', '16 KB'],
            ['Domains and subdomains that send or receive, in one zone', '30'],
            ['Rules for receiving, for each domain', '200'],
            ['Verified addresses in one account', '200'],
            ['How far back the numbers go', '31 days'],
            ['How long you can read an email you sent', 'About 7 days, with Email preview on'],
          ],
        ),
        docsText(
          'Email preview is a switch in the settings of your domain. It is on by itself if you added the domain on or after July 2, 2026, and it keeps only what you send while it is on.',
        ),
      ],
    },
    {
      id: 'receiving',
      title: 'Receiving is the older half',
      blocks: [
        docsText(
          'It is called Email Routing and carries no Beta mark. It forwards what arrives to a mailbox you have elsewhere, or hands it to a Worker. There is no mailbox to open. What your Worker does not store is gone.',
        ),
      ],
    },
    {
      id: 'who',
      title: 'Who should take it',
      blocks: [
        docsText(
          `Take it if you pay for Workers already, your domain is on ${CLOUDFLARE_NAME} and you send codes, receipts and alerts. Look elsewhere if you send a newsletter, or have to send a lot from the first day. <postThreeServices>Here it is next to Resend and Amazon SES</postThreeServices>, prices included.`,
        ),
        docsText(
          `${docsServerFrom(SITE_SERVER_CLOUDFLARE_VERSION)}, ${PRODUCT_NAME} can send and receive through <cloudflareEmail>your own ${CLOUDFLARE_NAME} account</cloudflareEmail>. It sets up the queue and the Worker there and shows you each email with what became of it. Broadcasts stay off, because ${CLOUDFLARE_NAME} does not allow them. <cloudflareDocs>The guide</cloudflareDocs> has the steps.`,
        ),
      ],
    },
  ],
  references: [
    { title: 'Pricing', url: CLOUDFLARE_EMAIL_PRICING_URL, publisher: CLOUDFLARE_NAME },
    {
      title: 'Limits',
      url: 'https://developers.cloudflare.com/email-service/platform/limits/',
      publisher: CLOUDFLARE_NAME,
    },
    {
      title: 'Get sending limits',
      url: 'https://developers.cloudflare.com/api/email-sending/limits/methods/get/',
      publisher: CLOUDFLARE_NAME,
    },
    {
      title: 'Email deliverability',
      url: 'https://developers.cloudflare.com/email-service/concepts/deliverability/',
      publisher: CLOUDFLARE_NAME,
    },
    {
      title: 'FAQ',
      url: 'https://developers.cloudflare.com/email-service/reference/faq/',
      publisher: CLOUDFLARE_NAME,
    },
    {
      title: 'Suppression lists',
      url: 'https://developers.cloudflare.com/email-service/concepts/suppressions/',
      publisher: CLOUDFLARE_NAME,
    },
    {
      title: 'SMTP',
      url: 'https://developers.cloudflare.com/email-service/api/send-emails/smtp/',
      publisher: CLOUDFLARE_NAME,
    },
    {
      title: 'Domain configuration',
      url: 'https://developers.cloudflare.com/email-service/configuration/domains/',
      publisher: CLOUDFLARE_NAME,
    },
    {
      title: 'Email headers',
      url: 'https://developers.cloudflare.com/email-service/reference/headers/',
      publisher: CLOUDFLARE_NAME,
    },
    {
      title: 'Event subscriptions',
      url: 'https://developers.cloudflare.com/email-service/reference/event-subscriptions/',
      publisher: CLOUDFLARE_NAME,
    },
    {
      title: 'Email Sending is now available on the Workers Free plan',
      url: 'https://developers.cloudflare.com/changelog/product/email-service/',
      publisher: CLOUDFLARE_NAME,
    },
  ],
}
