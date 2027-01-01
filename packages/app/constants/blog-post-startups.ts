import {
  BLOG_STARTUP_DMARC,
  BLOG_STARTUP_SERVICES,
  BLOG_STARTUP_SERVICES_EACH,
  BLOG_STARTUP_YEARS,
  BLOG_STARTUPS,
  BLOG_STARTUPS_DIG,
  BLOG_STARTUPS_EARLY,
  BLOG_STARTUPS_GOOGLE_MAIL,
  BLOG_STARTUPS_LOOKUPS,
  BLOG_STARTUPS_MICROSOFT_MAIL,
  BLOG_STARTUPS_ON,
  BLOG_STARTUPS_RESEND_AND_SENDGRID,
  BLOG_STARTUPS_RESEND_AT_ROOT,
  BLOG_STARTUPS_RESEND_NAMES,
  BLOG_STARTUPS_RESEND_ON_SUBDOMAIN,
  BLOG_STARTUPS_SPF_MISSING,
  BLOG_STARTUPS_SPF_TOO_LONG,
  BLOG_STARTUPS_SPF_TWICE,
  BLOG_STARTUPS_UNANSWERED,
  BLOG_STARTUPS_WINTER_2027,
} from '@/constants/blog-data-startups'
import {
  DOCS_BASH,
  docsCode,
  docsList,
  docsNote,
  docsTable,
  docsTally,
  docsText,
  docsWideTable,
} from '@/constants/docs'
import { BLOG_COVER_STICKER_STARTUPS } from '@/constants/blog-cover-stickers'
import { blogPercent, blogShareRow, blogTotal } from '@/lib/blog-data'
import type { BlogStartupYear } from '@/types/interfaces/blog-data'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { BLOG_COVER_SCENES } from '@/constants/blog-cover-scenes'
import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import type { BlogPost } from '@/types/interfaces/blog'
import { homepageCount } from '@/lib/homepage-pricing'
import { BLOG_PERCENT } from '@/constants/blog-data'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { BLOG_LINKS } from '@/constants/blog-links'
import { ChartBar } from '@phosphor-icons/react'
import { blogDate } from '@/lib/blog'

const [resend, sendgrid] = BLOG_STARTUP_SERVICES

const [noService, oneService, twoServices, ...moreServices] = BLOG_STARTUP_SERVICES_EACH

const [dmarcMissing, dmarcNone, dmarcQuarantine, dmarcReject] = BLOG_STARTUP_DMARC

const yearRow = (year: BlogStartupYear): string[] => [
  year.label,
  homepageCount(year.startups),
  blogPercent(year.resend, year.startups),
  blogPercent(year.sendgrid, year.startups),
  blogPercent(year.ses, year.startups),
  blogPercent(year.postmark, year.startups),
  blogPercent(year.mailgun, year.startups),
  blogPercent(year.loops, year.startups),
]

export const BLOG_POST_STARTUPS: BlogPost = {
  slug: BLOG_SLUGS.STARTUPS,
  title: () => `What ${homepageCount(BLOG_STARTUPS)} startups send their email with`,
  description: () =>
    `We read the public DNS records of ${homepageCount(BLOG_STARTUPS)} Y Combinator companies: which email services they send with, how that changed by year, and who set up DMARC.`,
  published: '2026-12-22',
  author: BLOG_AUTHOR_IDS.ARTA,
  topics: [BLOG_TOPIC_IDS.RESEARCH],
  tags: [BLOG_TAG_IDS.DNS, BLOG_TAG_IDS.DELIVERABILITY],
  cover: {
    tone: FEATURE_TONES.BLUE,
    scene: BLOG_COVER_SCENES.TALLY,
    icons: [ChartBar],
    words: [],
    counts: BLOG_STARTUP_SERVICES.slice(0, 5).map((service) =>
      Math.round((service.startups / BLOG_STARTUPS) * BLOG_PERCENT),
    ),
    stickers: [BLOG_COVER_STICKER_STARTUPS],
  },
  links: BLOG_LINKS,
  tldr: () => [
    `Resend has a record at ${blogPercent(resend.startups, BLOG_STARTUPS)} of the ${homepageCount(BLOG_STARTUPS)} companies and SendGrid at ${blogPercent(sendgrid.startups, BLOG_STARTUPS)}. Amazon SES and Postmark follow, and both are undercounted.`,
    'The year a company joined the program decides most of it. SendGrid leads up to 2022, and Resend in every year from 2023 on.',
    'Older companies seem to stay with what they chose first.',
    'Almost half have no DMARC policy, or one that asks receivers to do nothing.',
    'You can check any domain in the same way, with four commands.',
  ],
  sections: () => [
    {
      id: 'shares',
      title: 'Which services they send with',
      blocks: [
        docsText(
          `An email service asks you to publish a few DNS records before it sends for your domain, and DNS is public. So for most services there is a name anyone can look up that says whether a company has set it up. On ${blogDate(BLOG_STARTUPS_ON)} we looked up those names for every company Y Combinator lists as active or gone public: ${homepageCount(BLOG_STARTUPS)} domains that answered.`,
        ),
        docsTally({
          caption: `Share of ${homepageCount(BLOG_STARTUPS)} startups with a record for each service`,
          unit: 'One square is 1% of the companies.',
          head: ['Service', 'Share of the companies'],
          groups: [
            {
              id: 'services',
              rows: BLOG_STARTUP_SERVICES.map((service) =>
                blogShareRow({
                  id: service.id,
                  label: service.name,
                  part: service.startups,
                  whole: BLOG_STARTUPS,
                }),
              ),
            },
          ],
        }),
        docsText(
          `The shares add up to more than 100% because services pile up. ${homepageCount(oneService.count)} companies have records for one of the eight, ${homepageCount(twoServices.count)} for two and ${homepageCount(blogTotal(moreServices.map((entry) => entry.count)))} for three or more. ${homepageCount(BLOG_STARTUPS_RESEND_AND_SENDGRID)} have both Resend and SendGrid.`,
        ),
        docsText(
          `The other ${homepageCount(noService.count)} show none of them. They send through a service we did not look for, through one that leaves no fixed name behind, or not at all.`,
        ),
      ],
    },
    {
      id: 'by-year',
      title: 'The year they joined decides',
      blocks: [
        docsText(
          'Sort the companies by the year they joined the program and the list splits in two.',
        ),
        docsTally({
          caption: 'Share of each year with a record for Resend, and for SendGrid',
          unit: 'One square is 2% of the companies that joined that year.',
          head: ['Year', 'Share of the companies'],
          groups: [
            {
              id: 'resend',
              label: resend.name,
              rows: BLOG_STARTUP_YEARS.map((year) =>
                blogShareRow({
                  id: year.id,
                  label: year.label,
                  part: year.resend,
                  whole: year.startups,
                  square: 2,
                }),
              ),
            },
            {
              id: 'sendgrid',
              label: sendgrid.name,
              rows: BLOG_STARTUP_YEARS.map((year) =>
                blogShareRow({
                  id: year.id,
                  label: year.label,
                  part: year.sendgrid,
                  whole: year.startups,
                  square: 2,
                }),
              ),
            },
          ],
        }),
        docsText(
          'The two change places between 2022 and 2023, which is also when Resend went through the program itself. Among the companies of 2025 and 2026, about half have it.',
        ),
        docsText(
          `The year says when a company joined. It does not say when it set up its email, and that makes the gap more telling. Nothing stops a company from 2015 from moving, and few have: of the ${homepageCount(BLOG_STARTUPS_EARLY.startups)} from before 2018, ${homepageCount(BLOG_STARTUPS_EARLY.sendgrid)} have SendGrid and ${homepageCount(BLOG_STARTUPS_EARLY.resend)} have Resend. It reads like a choice made once, in the first weeks, and then kept.`,
        ),
        docsWideTable(
          'Share of the companies with each service, by the year they joined',
          ['Joined', 'Companies', 'Resend', 'SendGrid', 'SES', 'Postmark', 'Mailgun', 'Loops'],
          [BLOG_STARTUPS_EARLY, ...BLOG_STARTUP_YEARS].map(yearRow),
        ),
      ],
    },
    {
      id: 'dmarc',
      title: 'Almost half ask for nothing when their name is forged',
      blocks: [
        docsText(
          'DMARC is the record that tells a receiver what to do with mail that uses your domain and fails its checks: nothing (`p=none`), the spam folder (`p=quarantine`) or a refusal (`p=reject`).',
        ),
        docsTally({
          caption: 'The DMARC policy of the same companies',
          unit: 'One square is 1% of the companies.',
          head: ['Policy', 'Share of the companies'],
          code: true,
          groups: [
            {
              id: 'dmarc',
              rows: BLOG_STARTUP_DMARC.map((policy) =>
                blogShareRow({
                  id: policy.id,
                  label: policy.label,
                  part: policy.count,
                  whole: BLOG_STARTUPS,
                }),
              ),
            },
          ],
        }),
        docsText(
          `Google asks everyone who sends more than 5,000 messages a day to Gmail to have the record, and \`p=none\` is enough for that. It is meant as the first step: read the reports, fix what fails, then tighten the policy. ${blogPercent(dmarcNone.count, BLOG_STARTUPS)} of these companies are at that step, and ${blogPercent(dmarcMissing.count, BLOG_STARTUPS)} have not taken it. The other ${blogPercent(dmarcQuarantine.count + dmarcReject.count, BLOG_STARTUPS)} ask for forged mail to be kept out of the inbox.`,
        ),
        docsText(
          `SPF, the older record, is nearly everywhere and broken here and there. ${homepageCount(BLOG_STARTUPS_SPF_MISSING)} companies have none. ${homepageCount(BLOG_STARTUPS_SPF_TWICE)} publish two, and ${homepageCount(BLOG_STARTUPS_SPF_TOO_LONG)} need more than ten lookups to read theirs. The standard calls both a permanent error, so a receiver can treat the record as if it failed.`,
        ),
      ],
    },
    {
      id: 'where',
      title: 'Where they put the key',
      blocks: [
        docsText(
          `Resend's key sits on the company's main domain at ${homepageCount(BLOG_STARTUPS_RESEND_AT_ROOT)} of the ${homepageCount(resend.startups)}. ${homepageCount(BLOG_STARTUPS_RESEND_ON_SUBDOMAIN)} have one on a subdomain, and the three most used names are ${BLOG_STARTUPS_RESEND_NAMES.map((name) => `\`${name.label}\` (${homepageCount(name.count)})`).join(', ')}.`,
        ),
        docsText(
          "A subdomain is the calmer choice for mail a program sends. It keeps that mail's reputation apart from the main domain, so a bad week of notifications does not follow the messages your team writes by hand.",
        ),
      ],
    },
    {
      id: 'any-domain',
      title: 'How to tell for any domain',
      blocks: [
        docsText(
          'These are the names that give each service away. They work for any domain you are curious about, a competitor or a customer included.',
        ),
        docsTable(
          'The record that gives each service away',
          ['Service', 'What to look for'],
          BLOG_STARTUP_SERVICES.map((service) => [service.name, service.record]),
        ),
        docsCode(DOCS_BASH, BLOG_STARTUPS_DIG),
        docsText(
          'An answer means the service was set up. No answer means less, because the record may sit on a subdomain. Try the same names with `mail.`, `updates.` and `notifications.` in front of the domain.',
        ),
      ],
    },
    {
      id: 'limits',
      title: 'What this survey misses',
      blocks: [
        docsList(
          'A record says that a service was set up. It does not say how much is sent through it, or whether it is still in use. Old records stay.',
          'Amazon SES signs with names nobody can guess, so we see it only where it also handles the bounces or stands in SPF. Its real share is higher. Postmark is undercounted for the same reason.',
          'We looked at the main domain and at eight common subdomains. A service on any other name is missed.',
          'These companies do not stand for every startup. Most are young, many write software, and two of the eight services, Resend and Loops, went through the same program.',
          `We make an email service, so we compete with all eight. We did not look for records of ${PRODUCT_NAME}.`,
        ),
      ],
    },
    {
      id: 'method',
      title: 'How we counted',
      blocks: [
        docsText(
          `The companies come from a public copy of Y Combinator's own directory. We kept those listed as active or public with a website of their own, took each domain once, and asked for ${homepageCount(BLOG_STARTUPS_LOOKUPS)} records in all. The website's domain stands for the company, so one that sends from another domain is missed.`,
        ),
        docsList(
          'A domain that answers every name with the same record was asked for a random name too, and answers that matched it were thrown away.',
          `${homepageCount(BLOG_STARTUPS_UNANSWERED)} companies had at least one lookup that failed. They are counted with what did answer.`,
          `The ${homepageCount(BLOG_STARTUPS_WINTER_2027)} companies of the Winter 2027 batch are in the totals and not in the table by year.`,
          `Incoming mail is less of a contest: ${blogPercent(BLOG_STARTUPS_GOOGLE_MAIL, BLOG_STARTUPS)} receive theirs at Google Workspace and ${blogPercent(BLOG_STARTUPS_MICROSOFT_MAIL, BLOG_STARTUPS)} at Microsoft 365.`,
        ),
        docsNote(
          'We name no company here. Everything in this post is a count, and each record behind it is public.',
        ),
      ],
    },
  ],
  references: [
    {
      title: 'A public copy of the Y Combinator directory',
      url: 'https://github.com/yc-oss/api',
      publisher: 'yc-oss on GitHub',
    },
    {
      title: 'Resend: domain records on Cloudflare',
      url: 'https://resend.com/docs/guides/dns/cloudflare',
      publisher: 'Resend',
    },
    {
      title: 'SendGrid: how to set up domain authentication',
      url: 'https://www.twilio.com/docs/sendgrid/ui/account-and-settings/how-to-set-up-domain-authentication',
      publisher: 'Twilio',
    },
    {
      title: 'Loops: setting up your domain',
      url: 'https://loops.so/docs/sending-domain',
      publisher: 'Loops',
    },
    {
      title: 'Resend in the Y Combinator directory, Winter 2023',
      url: 'https://www.ycombinator.com/companies/resend',
      publisher: 'Y Combinator',
    },
    {
      title: 'Loops in the Y Combinator directory, Winter 2022',
      url: 'https://www.ycombinator.com/companies/loops',
      publisher: 'Y Combinator',
    },
    {
      title: 'Email sender guidelines',
      url: 'https://support.google.com/mail/answer/81126',
      publisher: 'Google Workspace',
    },
    {
      title: 'RFC 7208: Sender Policy Framework',
      url: 'https://www.rfc-editor.org/rfc/rfc7208.html',
      publisher: 'IETF',
    },
    {
      title: 'RFC 9989: DMARC',
      url: 'https://www.rfc-editor.org/rfc/rfc9989.html',
      publisher: 'IETF',
    },
  ],
}
