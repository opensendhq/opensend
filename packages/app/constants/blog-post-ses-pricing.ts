import { HomepageMarkAmazonSes } from '@/components/homepage/homepage-mark-amazon-ses'
import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import { BLOG_COVER_SCENES } from '@/constants/blog-cover-scenes'
import { BLOG_COVER_STICKER_SES_PRICING } from '@/constants/blog-cover-stickers'
import { BLOG_LINKS } from '@/constants/blog-links'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import {
  DOCS_BASH,
  docsCode,
  docsList,
  docsNote,
  docsSteps,
  docsTable,
  docsText,
} from '@/constants/docs'
import { docsServerFrom } from '@/constants/docs-server-release'
import { HOMEPAGE_CENTS_PER_UNIT } from '@/constants/homepage'
import {
  HOMEPAGE_COMPARE_MAILGUN,
  HOMEPAGE_COMPARE_POSTMARK,
  HOMEPAGE_COMPARE_READ_ON,
  HOMEPAGE_COMPARE_RESEND,
  HOMEPAGE_COMPARE_SENDGRID,
} from '@/constants/homepage-compare'
import {
  AMAZON_SES_PLAN_PRICES,
  AMAZON_SES_PLANS_URL,
  AMAZON_SES_PRICES,
  AMAZON_SES_PRICING_URL,
  CLOUDFLARE_EMAIL_PRICING_URL,
  SENDING_PRICES_READ_ON,
} from '@/constants/sending-prices'
import { SITE_OPERATIONS_LIST_FORMAT } from '@/constants/site-operations'
import { SITE_SERVER_AMAZON_SES_VERSION } from '@/constants/site-server-versions'
import { blogDate } from '@/lib/blog'
import { homepageRivalEmailCents } from '@/lib/homepage-compare'
import { homepageCount, homepageMoney } from '@/lib/homepage-pricing'
import {
  amazonSesLooseBill,
  amazonSesPlanBill,
  cloudflareEmailBill,
  sendingBill,
  sendingPrice,
} from '@/lib/sending-prices'
import type { BlogPost } from '@/types/interfaces/blog'
import type { HomepageRival } from '@/types/interfaces/homepage-compare'
import type { AmazonSesPlanPrice } from '@/types/interfaces/sending-prices'
import { AMAZON_SES_NAME } from '@repo/api/constants/amazon-ses-names'
import { CLOUDFLARE_EMAIL_NAME } from '@repo/api/constants/cloudflare-names'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { getLocale } from '@repo/messages/paraglide/runtime'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export const BLOG_SES_PRICING_SIZES: number[] = [
  10_000, 50_000, 100_000, 250_000, 500_000, 1_000_000,
]

export const BLOG_SES_PRICING_RIVAL_SIZES: number[] = [3_000, 10_000, 50_000, 100_000]

export const BLOG_SES_PRICING_RIVALS: HomepageRival[] = [
  HOMEPAGE_COMPARE_RESEND,
  HOMEPAGE_COMPARE_SENDGRID,
  HOMEPAGE_COMPARE_MAILGUN,
  HOMEPAGE_COMPARE_POSTMARK,
]

export const BLOG_SES_PRICING_PLANS: AmazonSesPlanPrice[] = [
  AMAZON_SES_PLAN_PRICES.ESSENTIALS,
  AMAZON_SES_PLAN_PRICES.PRO,
  AMAZON_SES_PLAN_PRICES.ENTERPRISE,
]

export const BLOG_SES_PRICING_BILL: number = 100_000

export const BLOG_SES_PLANS_SINCE: string = '2026-07-21'

export const BLOG_SES_PRICING_INVOICE_GIGABYTES: number = 100

export const BLOG_SES_ATTACHMENT_GROWTH: number = 1.37

export const BLOG_SES_PRICING_LEAVE: string = `aws sesv2 get-account --query PricingAttributes
aws sesv2 put-account-pricing-attributes --plan NONE`

const essentialsPrice = (): number => AMAZON_SES_PLAN_PRICES.ESSENTIALS.tiers[0]?.perThousand ?? 0

const loose = (emails: number): string => sendingBill(amazonSesLooseBill(emails))

const planned = (plan: AmazonSesPlanPrice, emails: number): string =>
  sendingBill(amazonSesPlanBill(plan, emails))

const invoiceFiles = (growth: number): string =>
  sendingBill(BLOG_SES_PRICING_INVOICE_GIGABYTES * growth * AMAZON_SES_PRICES.attachmentGigabyte)

const rivalCell = (rival: HomepageRival, emails: number): string => {
  const cents = homepageRivalEmailCents(rival, emails)
  return cents === 0 ? 'Free' : homepageMoney(cents)
}

const othersLeast = (emails: number): number =>
  Math.min(
    cloudflareEmailBill(emails),
    ...BLOG_SES_PRICING_RIVALS.map(
      (rival) => homepageRivalEmailCents(rival, emails) / HOMEPAGE_CENTS_PER_UNIT,
    ),
  )

const sizesWhere = (holds: (emails: number) => boolean): string =>
  new Intl.ListFormat(getLocale(), SITE_OPERATIONS_LIST_FORMAT).format(
    BLOG_SES_PRICING_RIVAL_SIZES.filter(holds).map(homepageCount),
  )

export const BLOG_POST_SES_PRICING: BlogPost = {
  slug: BLOG_SLUGS.SES_PRICING,
  title: () => `${AMAZON_SES_NAME} pricing in 2027: what a month costs`,
  description: () =>
    `A new account pays ${sendingPrice(essentialsPrice())} for 1,000 emails, not the ${sendingPrice(AMAZON_SES_PRICES.sent)} many guides name. How to change that, and what a month costs at each size.`,
  published: '2027-01-01',
  author: BLOG_AUTHOR_IDS.BENJAMIN,
  topics: [BLOG_TOPIC_IDS.EXPLAINERS, BLOG_TOPIC_IDS.COMPARISONS],
  tags: [BLOG_TAG_IDS.AMAZON_SES, BLOG_TAG_IDS.PRICING],
  cover: {
    tone: FEATURE_TONES.AMBER,
    scene: BLOG_COVER_SCENES.BARS,
    icons: [HomepageMarkAmazonSes],
    words: [],
    stickers: [BLOG_COVER_STICKER_SES_PRICING],
  },
  links: BLOG_LINKS,
  tldr: () => [
    `${AMAZON_SES_NAME} costs ${sendingPrice(essentialsPrice())} for 1,000 emails on the Essentials plan, where every new account starts since ${blogDate(BLOG_SES_PLANS_SINCE)}, and ${sendingPrice(AMAZON_SES_PRICES.sent)} without a plan.`,
    `So ${homepageCount(BLOG_SES_PRICING_BILL)} emails a month come to ${planned(AMAZON_SES_PLAN_PRICES.ESSENTIALS, BLOG_SES_PRICING_BILL)} or to ${loose(BLOG_SES_PRICING_BILL)}, before attachments.`,
    'Leaving the plan takes one command. If you never chose it, that holds at once.',
    'The 3,000 free emails a month of the first year ended for new customers on the same day. New AWS customers get credits instead.',
    `For receipts, codes and alerts it is, without a plan, the cheapest of the six services compared here at ${sizesWhere((emails) => amazonSesLooseBill(emails) < othersLeast(emails))} emails a month. The work around the email is not in that price.`,
  ],
  sections: () => [
    {
      id: 'what-it-costs',
      title: 'What 1,000 emails cost',
      blocks: [
        docsText(
          `Amazon bills by the email, with no contract and no size to choose. Since July 2026 the price depends on a plan. This is what its price page showed on ${blogDate(SENDING_PRICES_READ_ON)}.`,
        ),
        docsTable(
          `What 1,000 emails cost at ${AMAZON_SES_NAME}`,
          ['Plan', 'A month', 'Up to 10 million', 'Up to 100 million', 'Above that'],
          [
            [
              'No plan',
              sendingPrice(0),
              ...Array.from({ length: 3 }, () => sendingPrice(AMAZON_SES_PRICES.sent)),
            ],
            ...BLOG_SES_PRICING_PLANS.map((plan) => [
              plan.name,
              sendingPrice(plan.monthly),
              ...plan.tiers.map((tier) => sendingPrice(tier.perThousand)),
            ]),
          ],
        ),
        docsText(
          'An email to ten people counts as ten. Each step of a plan is charged for the emails inside it, as with income tax, so the 10,000,001st email does not make the first ten million cheaper.',
        ),
      ],
    },
    {
      id: 'the-default',
      title: `Why you may pay ${Math.round((essentialsPrice() / AMAZON_SES_PRICES.sent - 1) * 100)}% more than you expect`,
      blocks: [
        docsText(
          `Many guides still name ${sendingPrice(AMAZON_SES_PRICES.sent)}. That price exists, and it is the price <b>without</b> a plan. A new account does not start there. Since ${blogDate(BLOG_SES_PLANS_SINCE)} Amazon puts every new account on Essentials, and every older one that had sent or processed nothing in that Region since June 1, 2025.`,
        ),
        docsText(
          `For the difference you get the Virtual Deliverability Manager. It shows how your mail is delivered and opened, names what harms it, and lets you look up the emails of the last 30 days. Bought alone it costs ${sendingPrice(AMAZON_SES_PRICES.deliverabilityManager)} for 1,000 emails, so Essentials is a cent cheaper than paying for both.`,
        ),
        docsText(
          'But no plan turns anything on. You still switch the manager on yourself. If you never did, you are paying for something you do not use.',
        ),
      ],
    },
    {
      id: 'leave-the-plan',
      title: 'How to go back to the lower price',
      blocks: [
        docsText('Two commands say which plan you are on and take you off it.'),
        docsCode(DOCS_BASH, BLOG_SES_PRICING_LEAVE),
        docsText('Or do it in the console.'),
        docsSteps(
          'Open the SES console and choose the Region you send from, at the top right.',
          'Choose <b>Pricing plan</b> in the menu. The page names your plan.',
          'Choose <b>Cancel plan</b>.',
        ),
        docsList(
          '<b>When it holds.</b> If Amazon put you on Essentials, your first cancellation holds at once. Any later one waits for the next billing cycle. A move to a bigger plan is always immediate.',
          '<b>Where it holds.</b> A plan belongs to one account in one Region. If you send from three Regions, do it three times.',
          '<b>What you lose.</b> Nothing that sends email. If you use the deliverability manager or Mail Manager, each gets a price of its own. And if you let Amazon answer email for you, the answers go on, but their setup and their dashboard need a plan.',
        ),
        docsNote(
          "Both commands were run against AWS's own emulator, with version 2.44.5 of its command line. An older version may not know the second.",
        ),
      ],
    },
    {
      id: 'by-size',
      title: 'What a month costs, by size',
      blocks: [
        docsTable(
          `A month of email at ${AMAZON_SES_NAME}`,
          ['Emails a month', 'No plan', ...BLOG_SES_PRICING_PLANS.slice(0, 2).map((plan) => plan.name)],
          BLOG_SES_PRICING_SIZES.map((emails) => [
            homepageCount(emails),
            loose(emails),
            planned(AMAZON_SES_PLAN_PRICES.ESSENTIALS, emails),
            planned(AMAZON_SES_PLAN_PRICES.PRO, emails),
          ]),
        ),
        docsText(
          `Pro costs ${sendingPrice(AMAZON_SES_PLAN_PRICES.PRO.monthly)} before the first email. In it are IP addresses of your own that Amazon warms up, a check of each recipient before you write to them, and tests of where your mail lands at other providers. At these sizes almost nobody needs that.`,
        ),
        docsText(
          `For any other size up to ten million, divide your emails a month by 1,000 and multiply by the price. With Pro, add the ${sendingPrice(AMAZON_SES_PLAN_PRICES.PRO.monthly)}. Count each recipient, not each message. The <toolAmazonSesCostCalculator>cost calculator</toolAmazonSesCostCalculator> does it for you, with attachments and received mail.`,
        ),
      ],
    },
    {
      id: 'attachments',
      title: 'An attachment can cost more than the email',
      blocks: [
        docsText(
          `On top comes ${sendingPrice(AMAZON_SES_PRICES.attachmentGigabyte)} for each gigabyte. For ordinary mail you will not notice it. In Amazon's own example, 250,000 emails of 32 KB add $0.96.`,
        ),
        docsText(
          `Files are another matter. Put a PDF of 1 MB on ${homepageCount(BLOG_SES_PRICING_BILL)} invoices and you send ${BLOG_SES_PRICING_INVOICE_GIGABYTES} GB. That is ${invoiceFiles(1)} for the files and ${loose(BLOG_SES_PRICING_BILL)} for the emails. A link to the invoice adds nothing.`,
        ),
        docsText(
          `It can be more. On its way an attachment grows to about ${Math.round(BLOG_SES_ATTACHMENT_GROWTH * 100)}% of its size, and the price page does not say which of the two it counts. By the bigger one, the same files cost ${invoiceFiles(BLOG_SES_ATTACHMENT_GROWTH)}.`,
        ),
      ],
    },
    {
      id: 'the-rest',
      title: 'What else can be on the bill',
      blocks: [
        docsTable(
          `Other prices of ${AMAZON_SES_NAME}`,
          ['What', 'Price'],
          [
            [
              'Receiving',
              `${sendingPrice(AMAZON_SES_PRICES.received)} for 1,000 emails, and ${sendingPrice(AMAZON_SES_PRICES.receivedPieces)} for 1,000 pieces of 256 KB`,
            ],
            [
              'An IP address of your own',
              `${sendingPrice(AMAZON_SES_PRICES.dedicatedStandard)} a month. Run by Amazon: ${sendingPrice(AMAZON_SES_PRICES.dedicatedManaged)} a month and ${sendingPrice(AMAZON_SES_PRICES.dedicatedManagedSent)} for 1,000 emails`,
            ],
            [
              'Checking an address before you write to it',
              `${sendingPrice(AMAZON_SES_PRICES.validation)} each. If Amazon checks every recipient as you send: ${sendingPrice(AMAZON_SES_PRICES.validationAutomatic)} for 1,000`,
            ],
            [
              'An archive, to read later what you sent',
              `${sendingPrice(AMAZON_SES_PRICES.archivedGigabyte)} for each GB it takes in, and ${sendingPrice(AMAZON_SES_PRICES.archivedGigabyteMonthly)} a month for each GB it keeps`,
            ],
            [
              'A tenant, to keep one customer apart',
              `${sendingPrice(AMAZON_SES_PRICES.tenantMonthly)} a month, and ${sendingPrice(AMAZON_SES_PRICES.tenantSent)} for 1,000 emails`,
            ],
            [
              'An open ingress endpoint of Mail Manager',
              `${sendingPrice(AMAZON_SES_PRICES.mailManagerEndpoint)} a month, also while it is closed, and ${sendingPrice(AMAZON_SES_PRICES.mailManagerProcessed)} for 1,000 emails that pass through`,
            ],
            [
              'Hearing what became of each email',
              'Nothing for most: a million requests a month to SNS and to SQS are free',
            ],
          ],
        ),
        docsText(
          'Two surprises. Mail to the mailbox simulator, which you use for testing, costs what any email costs. And the endpoint of Mail Manager goes on charging when you close it. Only deleting it stops that.',
        ),
      ],
    },
    {
      id: 'free-tier',
      title: `Is ${AMAZON_SES_NAME} free?`,
      blocks: [
        docsText(
          `Not any more. Until ${blogDate(BLOG_SES_PLANS_SINCE)} a new customer got 3,000 emails a month free for the first year, and many guides still say so. If you were on that offer, it goes on until your twelve months are over. New AWS customers get up to $200 in credits instead, which ${AMAZON_SES_NAME} uses up like any other service.`,
        ),
        docsText(
          `At this price it hardly matters: ${homepageCount(HOMEPAGE_COMPARE_RESEND.freeEmails)} emails cost ${loose(HOMEPAGE_COMPARE_RESEND.freeEmails)}. What a small project needs more than free email is permission to send at all, because a new account sits in <postSesSandbox>the sandbox</postSesSandbox>.`,
        ),
      ],
    },
    {
      id: 'cheapest',
      title: 'Is it the cheapest?',
      blocks: [
        docsText(
          'For the emails an app sends by itself, such as receipts, codes and alerts, this is the same month at six services.',
        ),
        docsTable(
          'The same month at six services',
          [
            'Service',
            ...BLOG_SES_PRICING_RIVAL_SIZES.map((emails) => `${homepageCount(emails)} emails`),
          ],
          [
            [`${AMAZON_SES_NAME}, no plan`, ...BLOG_SES_PRICING_RIVAL_SIZES.map(loose)],
            [
              CLOUDFLARE_EMAIL_NAME,
              ...BLOG_SES_PRICING_RIVAL_SIZES.map((emails) =>
                sendingBill(cloudflareEmailBill(emails)),
              ),
            ],
            ...BLOG_SES_PRICING_RIVALS.map((rival) => [
              rival.name,
              ...BLOG_SES_PRICING_RIVAL_SIZES.map((emails) => rivalCell(rival, emails)),
            ]),
          ],
        ),
        docsText(
          `Each cell is what a month costs with the cheapest option of that service at that size, as its price page had it on ${blogDate(HOMEPAGE_COMPARE_READ_ON)}. At ${sizesWhere((emails) => amazonSesLooseBill(emails) >= othersLeast(emails))} emails a month Resend and Mailgun are free, as long as you send no more than 100 a day. Above that, nobody here comes near Amazon.`,
        ),
        docsText(
          `Newsletters are another sum. Resend and SendGrid bill them by the contacts on your list, and Resend asks nothing for the first ${homepageCount(HOMEPAGE_COMPARE_RESEND.freeContacts)}. Amazon charges for each email, whatever is in it.`,
        ),
      ],
    },
    {
      id: 'what-it-leaves-out',
      title: 'What the price leaves out',
      blocks: [
        docsText('Amazon sells the sending. The rest is your work, or the work of whatever you put on top.'),
        docsList(
          '<b>Leaving the sandbox.</b> Until Amazon says yes you may send 200 emails a day, and only to addresses and domains you have verified, or to Amazon\'s test addresses. <postSesSandbox>How to get out</postSesSandbox>.',
          '<b>Bounces and complaints.</b> You have to handle them, and too many can stop your account. <postSesBounces>The limits, and code for it</postSesBounces>.',
          '<b>Seeing your emails.</b> Without the deliverability manager the console shows totals, rates and the addresses it blocks. A single email is then only in the archive, if you pay for one. <postSesDashboards>What the manager shows, and the dashboards that show more</postSesDashboards>.',
          '<b>Newsletters.</b> Through its API Amazon keeps one list of contacts for you, and a page where they unsubscribe. The editor, the schedule and the program that writes to everyone on the list are yours.',
        ),
        docsText(
          `${docsServerFrom(SITE_SERVER_AMAZON_SES_VERSION)}, ${PRODUCT_NAME} takes over all of it but the first, on your own AWS account: <amazonSes>${PRODUCT_NAME} with ${AMAZON_SES_NAME}</amazonSes>. You pay Amazon for the emails and your host for the server, and us nothing. Our cloud is a different thing, with <pricing>prices of its own</pricing>.`,
        ),
      ],
    },
    {
      id: 'which-price',
      title: 'Which price is yours',
      blocks: [
        docsList(
          '<b>You only send.</b> Leave the plan today. Nothing about your email changes.',
          '<b>You want to look up what became of an email.</b> Stay on Essentials, and turn the deliverability manager on.',
          `<b>You send fewer than ${homepageCount(HOMEPAGE_COMPARE_RESEND.freeEmails)} a month and are not on AWS yet.</b> If 100 a day are enough, a free plan elsewhere gets you there sooner.`,
          '<b>You send millions.</b> Work out Pro with the addresses it includes, and ask Amazon for an offer above 100 million.',
        ),
        docsText(
          `Still choosing? <postThreeServices>Resend, ${AMAZON_SES_NAME} and ${CLOUDFLARE_EMAIL_NAME} are compared here</postThreeServices> beyond their prices.`,
        ),
      ],
    },
  ],
  references: [
    { title: 'Amazon SES pricing', url: AMAZON_SES_PRICING_URL, publisher: 'Amazon' },
    { title: 'Pricing plans', url: AMAZON_SES_PLANS_URL, publisher: 'Amazon' },
    {
      title: 'Introducing Amazon SES pricing plans',
      url: 'https://aws.amazon.com/blogs/messaging-and-targeting/introducing-amazon-simple-email-service-ses-pricing-plans/',
      publisher: 'Amazon',
    },
    {
      title: 'put-account-pricing-attributes',
      url: 'https://docs.aws.amazon.com/cli/latest/reference/sesv2/put-account-pricing-attributes.html',
      publisher: 'Amazon',
    },
    {
      title: 'Production access and sending limits',
      url: 'https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html',
      publisher: 'Amazon',
    },
    {
      title: 'Email archiving',
      url: 'https://docs.aws.amazon.com/ses/latest/dg/eb-archiving.html',
      publisher: 'Amazon',
    },
    {
      title: 'Managing contact lists and topics',
      url: 'https://docs.aws.amazon.com/ses/latest/dg/sending-email-list-management.html',
      publisher: 'Amazon',
    },
    { title: 'Amazon SNS pricing', url: 'https://aws.amazon.com/sns/pricing/', publisher: 'Amazon' },
    { title: 'Amazon SQS pricing', url: 'https://aws.amazon.com/sqs/pricing/', publisher: 'Amazon' },
    { title: 'Email Service pricing', url: CLOUDFLARE_EMAIL_PRICING_URL, publisher: 'Cloudflare' },
    ...BLOG_SES_PRICING_RIVALS.map((rival) => ({
      title: `${rival.name} pricing`,
      url: rival.source,
      publisher: rival.name,
    })),
  ],
}
