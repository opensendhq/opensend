import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import { BLOG_COVER_SCENES } from '@/constants/blog-cover-scenes'
import { BLOG_COVER_STICKER_PRICING } from '@/constants/blog-cover-stickers'
import { BLOG_LINKS } from '@/constants/blog-links'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import { docsList, docsNote, docsTable, docsText } from '@/constants/docs'
import {
  HOMEPAGE_COMPARE_READ_ON,
  HOMEPAGE_COMPARE_RESEND,
  HOMEPAGE_COMPARE_SENDS,
} from '@/constants/homepage-compare'
import { SITE_OPERATIONS_LIST_FORMAT } from '@/constants/site-operations'
import { blogDate } from '@/lib/blog'
import { homepageComparedAt } from '@/lib/homepage-compare'
import { homepageCount, homepageLargestEmails, homepageMoney } from '@/lib/homepage-pricing'
import type { BlogPost } from '@/types/interfaces/blog'
import type { HomepageCompared } from '@/types/interfaces/homepage-compare'
import { CurrencyDollar } from '@phosphor-icons/react'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { getLocale } from '@repo/messages/paraglide/runtime'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export const BLOG_PRICING_SIZES: number[] = [10_000, 50_000, 100_000, 250_000, 500_000]

const compared = (): HomepageCompared[] =>
  homepageComparedAt(HOMEPAGE_COMPARE_RESEND, BLOG_PRICING_SIZES)

const wholeBill = (row: HomepageCompared): string =>
  row.billCents === null
    ? homepageMoney(row.theirsCents)
    : `${homepageMoney(row.billCents)} with ${homepageCount(row.contacts)} contacts`

const sizesOf = (rows: HomepageCompared[]): string =>
  new Intl.ListFormat(getLocale(), SITE_OPERATIONS_LIST_FORMAT).format(
    rows.map((row) => homepageCount(row.emails)),
  )

const verdicts = (): string[] => {
  const rows = compared()
  const less = rows.filter((row) => row.oursCents < row.theirsCents)
  const more = rows.filter((row) => row.oursCents > row.theirsCents)
  const same = rows.filter((row) => row.oursCents === row.theirsCents)

  return [
    ...(less.length > 0
      ? [`${PRODUCT_NAME} costs less for email alone at ${sizesOf(less)} emails a month.`]
      : []),
    ...(more.length > 0 ? [`Resend costs less for email alone at ${sizesOf(more)}.`] : []),
    ...(same.length > 0 ? [`The two cost the same at ${sizesOf(same)}.`] : []),
  ]
}

const paidPlans = (): string =>
  [...new Set(HOMEPAGE_COMPARE_RESEND.options.map((option) => option.plan))].join(' and ')

export const BLOG_POST_PRICING: BlogPost = {
  slug: BLOG_SLUGS.PRICING,
  title: () => 'Resend pricing, explained with real numbers',
  description: () =>
    `What Resend costs at each size, how its email and marketing prices add up, and what the same month costs on ${PRODUCT_NAME}.`,
  published: '2026-12-05',
  updated: '2027-01-01',
  author: BLOG_AUTHOR_IDS.BENJAMIN,
  topics: [BLOG_TOPIC_IDS.COMPARISONS, BLOG_TOPIC_IDS.RESEND],
  tags: [BLOG_TAG_IDS.PRICING],
  cover: {
    tone: FEATURE_TONES.AMBER,
    scene: BLOG_COVER_SCENES.BARS,
    icons: [CurrencyDollar],
    words: [],
    stickers: [BLOG_COVER_STICKER_PRICING],
  },
  links: BLOG_LINKS,
  tldr: () => [
    `Resend's free plan covers ${homepageCount(HOMEPAGE_COMPARE_RESEND.freeEmails)} emails a month and ${homepageCount(HOMEPAGE_COMPARE_RESEND.freeContacts)} contacts.`,
    `Its paid plans for email are ${paidPlans()}, priced by how many emails a month you choose.`,
    'Marketing is a second bill, priced by the number of contacts you hold.',
    `On ${PRODUCT_NAME}, marketing email is part of every plan and the contacts a plan holds are included.`,
    'For email alone, which of the two costs less depends on your size. The table has each one.',
  ],
  sections: () => [
    {
      id: 'how-it-is-priced',
      title: 'How Resend prices email',
      blocks: [
        docsText(
          `Resend sells email by the month. You choose a plan and a size, and each email past that size is billed by the thousand, once pay-as-you-go is switched on. These are the options its pricing page offered on ${blogDate(HOMEPAGE_COMPARE_READ_ON)}.`,
        ),
        docsTable(
          "Resend's email plans",
          ['Plan', 'Price a month', 'Emails included', 'Each extra 1,000'],
          HOMEPAGE_COMPARE_RESEND.options.map((option) => [
            option.plan,
            homepageMoney(option.cents),
            homepageCount(option.emails),
            option.extraCents === null ? 'Not published' : homepageMoney(option.extraCents),
          ]),
        ),
        docsText(
          `Below those is a free plan of ${homepageCount(HOMEPAGE_COMPARE_RESEND.freeEmails)} emails a month.`,
        ),
      ],
    },
    {
      id: 'marketing',
      title: 'Marketing is a second bill',
      blocks: [
        docsText(
          `Broadcasts to a list are priced apart from the email plans, by the number of contacts you hold. The first ${homepageCount(HOMEPAGE_COMPARE_RESEND.freeContacts)} contacts are free.`,
        ),
        docsTable(
          "Resend's marketing prices",
          ['Contacts', 'Price a month'],
          HOMEPAGE_COMPARE_RESEND.contacts.map((tier) => [
            homepageCount(tier.contacts),
            homepageMoney(tier.cents),
          ]),
        ),
        docsText(
          'So a team that sends receipts and sends its newsletter as broadcasts pays two prices, and the second one grows with the list, however rarely the list is written to.',
        ),
      ],
    },
    {
      id: 'by-size',
      title: 'What a month costs, by size',
      blocks: [
        docsText(
          `Here is the cheapest option at each size, at Resend and at ${PRODUCT_NAME}, with extra emails where they make a smaller plan the cheaper one. The first two prices are for email alone. The last two add as many marketing emails again: Resend bills those by the contact, taken here at ${HOMEPAGE_COMPARE_SENDS} emails a month to each, and with us the same plan counts them.`,
        ),
        docsTable(
          'A month of email, by size',
          [
            'Emails a month',
            'Resend, email alone',
            `${PRODUCT_NAME}, email alone`,
            'Resend, with marketing',
            `${PRODUCT_NAME}, with marketing`,
          ],
          compared().map((row) => [
            homepageCount(row.emails),
            homepageMoney(row.theirsCents),
            homepageMoney(row.oursCents),
            wholeBill(row),
            homepageMoney(row.oursBillCents),
          ]),
        ),
        docsList(...verdicts()),
      ],
    },
    {
      id: 'how-to-read',
      title: 'How to read these numbers',
      blocks: [
        docsList(
          'Each row takes the cheapest option at that size on both sides, which is sometimes a smaller plan with extra emails on top.',
          `The table ends at ${homepageLargestEmails()} emails a month, which is what our largest plan holds. It goes on past that at its price for extra emails, and for much more we agree on a price with you.`,
          'The prices are by the month, before tax. Resend sells its plans by the month only. Ours are also sold by the year.',
          'Nothing here covers add-ons such as a dedicated IP address.',
          'With a short list, the marketing bill at Resend is smaller or nothing.',
        ),
        docsNote(
          `Prices change, theirs and ours. Ours come from the plans on the <pricing>pricing page</pricing>, and Resend's from its own page on the day named above. Check both before you decide.`,
        ),
      ],
    },
    {
      id: 'which-fits',
      title: 'Which one fits',
      blocks: [
        docsList(
          'You only send transactional email, at a size where Resend costs less: there is no reason in the price to move.',
          'You send to a list as well: add the contacts to the comparison, because that is where the two differ most.',
          `You want to run it yourself: <postSelfHosted>${PRODUCT_NAME} runs on your own server</postSelfHosted>, with no plan to buy. You pay your host, and the service you send through, if you choose one.`,
        ),
        docsText(
          'Price is one reason among several. <postAlternatives>Seven alternatives are compared here</postAlternatives>, <postThreeServices>Amazon SES and Cloudflare Email have a comparison of their own</postThreeServices>, and <postMigration>moving takes six steps</postMigration>.',
        ),
      ],
    },
  ],
  references: [
    { title: 'Resend pricing', url: HOMEPAGE_COMPARE_RESEND.source, publisher: 'Resend' },
  ],
}
