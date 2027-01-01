import {
  BLOG_NOT_FOUND_ASK_THE_HOST,
  BLOG_NOT_FOUND_DAY,
  BLOG_NOT_FOUND_HALF_HOUR,
  BLOG_NOT_FOUND_HOSTS,
  BLOG_NOT_FOUND_HOUR,
  BLOG_NOT_FOUND_ON,
  BLOG_NOT_FOUND_READ_THE_TIMER,
  BLOG_NOT_FOUND_SQUARE_MINUTES,
  BLOG_NOT_FOUND_ZONES,
} from '@/constants/blog-data-not-found'
import {
  DOCS_BASH,
  DOCS_TEXT,
  docsCode,
  docsList,
  docsNote,
  docsSteps,
  docsTable,
  docsTally,
  docsText,
} from '@/constants/docs'
import { BLOG_COVER_STICKER_NOT_FOUND } from '@/constants/blog-cover-stickers'
import { blogMinutes, blogPercent, blogTotal } from '@/lib/blog-data'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { BLOG_COVER_SCENES } from '@/constants/blog-cover-scenes'
import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import type { BlogPost } from '@/types/interfaces/blog'
import { homepageCount } from '@/lib/homepage-pricing'
import { ClockCountdown } from '@phosphor-icons/react'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { BLOG_LINKS } from '@/constants/blog-links'
import { blogDate } from '@/lib/blog'

const squaresOf = (minutes: number): number => minutes / BLOG_NOT_FOUND_SQUARE_MINUTES

const hostsShown: number = blogTotal(BLOG_NOT_FOUND_HOSTS.map((host) => host.zones))

export const BLOG_POST_NOT_FOUND: BlogPost = {
  slug: BLOG_SLUGS.NOT_FOUND,
  title: () => 'Why your DNS record still says not found',
  description: () =>
    `You looked before the record was there, and that answer is remembered. We timed it on ${homepageCount(BLOG_NOT_FOUND_ZONES)} domains: five minutes at one DNS host, three hours at another.`,
  published: '2026-12-22',
  author: BLOG_AUTHOR_IDS.ARTA,
  topics: [BLOG_TOPIC_IDS.RESEARCH, BLOG_TOPIC_IDS.GUIDES],
  tags: [BLOG_TAG_IDS.DNS, BLOG_TAG_IDS.DELIVERABILITY],
  cover: {
    tone: FEATURE_TONES.GREEN,
    scene: BLOG_COVER_SCENES.TALLY,
    icons: [ClockCountdown],
    words: [],
    counts: [5, 10, 15, 30, 60].map(squaresOf),
    total: squaresOf(60),
    stickers: [BLOG_COVER_STICKER_NOT_FOUND],
  },
  links: {
    ...BLOG_LINKS,
    flushGoogle: 'https://developers.google.com/speed/public-dns/cache',
    flushCloudflare: 'https://one.one.one.one/purge-cache/',
  },
  tldr: () => [
    'Look for a record before it exists and the answer "not found" is kept. The record you add a minute later stays hidden until that answer runs out.',
    'Your DNS host decides how long that takes: 5 minutes at Google Cloud DNS, 10 at GoDaddy, 15 at Route 53, 30 at Cloudflare, an hour at Namecheap.',
    "Google's public resolver never keeps it for more than 30 minutes, whatever the host says.",
    "To see the truth now, ask your host's own name server. It remembers nothing.",
    'Publish first and look second, and you never meet this.',
  ],
  sections: () => [
    {
      id: 'remembered',
      title: 'A missing record is remembered too',
      blocks: [
        docsText(
          'You add a domain, open the page that lists the DNS records, press Verify to see what happens, and it says not found. Of course: you have not added them yet. So you add them, press Verify again, and it still says not found. Ten minutes later, the same.',
        ),
        docsText(
          'Nothing is wrong with your records. The resolver that was asked the first time wrote down that there was nothing there, and it repeats that note until it runs out. People call this waiting for DNS to propagate, but a new record does not travel anywhere. It is there the moment your host serves it. What you are waiting for is an old answer to be forgotten.',
        ),
      ],
    },
    {
      id: 'hosts',
      title: 'Your DNS host decides how long',
      blocks: [
        docsText(
          `Every zone says for how long a missing answer may be kept, and nearly everyone leaves that number as their host set it. We read it from ${homepageCount(BLOG_NOT_FOUND_ZONES)} domains.`,
        ),
        docsTally({
          caption: 'How long "not found" is kept, by DNS host',
          unit: 'One square is five minutes.',
          head: ['DNS host', 'Kept for'],
          groups: [
            {
              id: 'hosts',
              rows: BLOG_NOT_FOUND_HOSTS.map((host) => ({
                id: host.id,
                label: host.name,
                value: blogMinutes(host.minutes),
                count: squaresOf(host.minutes),
              })),
            },
          ],
        }),
        docsText(
          `Half an hour is the middle of the field. At ${blogPercent(BLOG_NOT_FOUND_HALF_HOUR, BLOG_NOT_FOUND_ZONES)} of the domains a missing answer may be kept for at least that long, and at ${blogPercent(BLOG_NOT_FOUND_HOUR, BLOG_NOT_FOUND_ZONES)} for at least an hour. ${homepageCount(BLOG_NOT_FOUND_DAY)} allow a whole day.`,
        ),
      ],
    },
    {
      id: 'resolvers',
      title: 'Whom you ask matters as much',
      blocks: [
        docsText(
          'The number in the zone is a ceiling, and a resolver may set a lower one of its own. So the same missing record comes back at different times for different people.',
        ),
        docsTable(
          'How long a resolver keeps a missing answer',
          ['Resolver', 'Keeps "not found" for', 'How we know'],
          [
            ['Google, `8.8.8.8`', '30 minutes at most', 'Measured'],
            ['OpenDNS, `208.67.222.222`', '1 hour at most', 'Measured'],
            ['Cloudflare, `1.1.1.1`', 'As long as the zone says. We saw a whole day', 'Measured'],
            ['Unbound, as it comes', '1 hour at most', 'Its manual'],
            ['BIND, as it comes', '3 hours at most', 'Its manual'],
          ],
        ),
        docsText(
          'BIND and Unbound are the programs many companies and internet providers run as their own resolver. The standard behind all of this, RFC 2308 from 1998, found that one to three hours works well and that more than a day causes trouble.',
        ),
      ],
    },
    {
      id: 'now',
      title: 'See the truth now',
      blocks: [
        docsSteps(
          'Ask who serves your domain, then ask one of them for the record. A name server of your own host answers from the zone and remembers nothing.',
          'If the record is there, you are done and only have to wait. If you cannot, empty the note yourself: <flushGoogle>Google</flushGoogle> and <flushCloudflare>Cloudflare</flushCloudflare> each have a page for it.',
          'If it is not there, the record is wrong and waiting will not help. The usual slip is a name written twice: many hosts add the domain for you, so a full name becomes `resend._domainkey.example.com.example.com`. Paste only the part before the domain. Our <dns>DNS guides</dns> say what each host wants.',
        ),
        docsCode(DOCS_BASH, BLOG_NOT_FOUND_ASK_THE_HOST),
        docsText(
          'To see your own number, ask the same server for a name that does not exist. The answer carries a line like this one. The first number and the last are both in seconds, and the smaller one counts.',
        ),
        docsCode(DOCS_TEXT, BLOG_NOT_FOUND_READ_THE_TIMER),
      ],
    },
    {
      id: 'avoid',
      title: 'How to never meet it',
      blocks: [
        docsList(
          '<b>Publish first, look second.</b> Add every record, then press Verify for the first time.',
          '<b>Do not delete and add again.</b> It gives the resolver a new chance to look at the wrong moment.',
          '<b>If you build the check yourself</b>, do not look the moment you show the records. That first look is the one that plants the wrong answer. Ask the name servers of the zone, or a resolver with a low ceiling, and tell people when you will look again.',
        ),
        docsText(
          `For a domain on Cloudflare, ${PRODUCT_NAME} can do it in the right order for you. Connect Cloudflare from Domains and publish the records from the page of the domain: they are written first and checked after. <domains>The domains page</domains> has the rest.`,
        ),
      ],
    },
    {
      id: 'method',
      title: 'How we timed it',
      blocks: [
        docsText(
          `On ${blogDate(BLOG_NOT_FOUND_ON)} we asked a name server of each domain for a name that does not exist and read the two numbers in its answer. The domains are those of <postStartups>our survey of startups</postStartups>, so the hosts are the ones young software companies choose. The chart covers ${homepageCount(hostsShown)} of them, at ten hosts that use one number for nearly every customer.`,
        ),
        docsText(
          'For the resolvers we asked each for new missing names in zones that allow a long time, and read how much time was left on the answer.',
        ),
        docsNote(
          'A host can change its number, and you can change your own in most of them. Look for the last field of the SOA record.',
        ),
      ],
    },
  ],
  references: [
    {
      title: 'RFC 2308: Negative Caching of DNS Queries',
      url: 'https://www.rfc-editor.org/rfc/rfc2308.html',
      publisher: 'IETF',
    },
    {
      title: 'BIND 9 configuration reference: max-ncache-ttl',
      url: 'https://bind9.readthedocs.io/en/latest/reference.html',
      publisher: 'ISC',
    },
    {
      title: 'unbound.conf: cache-max-negative-ttl',
      url: 'https://unbound.docs.nlnetlabs.nl/en/latest/manpages/unbound.conf.html',
      publisher: 'NLnet Labs',
    },
    {
      title: 'Flush Cache',
      url: 'https://developers.google.com/speed/public-dns/cache',
      publisher: 'Google Public DNS',
    },
    {
      title: 'Purge Cache',
      url: 'https://one.one.one.one/purge-cache/',
      publisher: 'Cloudflare',
    },
    {
      title: 'Resend: domain records on Cloudflare',
      url: 'https://resend.com/docs/guides/dns/cloudflare',
      publisher: 'Resend',
    },
  ],
}
