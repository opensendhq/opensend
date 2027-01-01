import {
  BLOG_VALIDATOR_ADDRESSES,
  BLOG_VALIDATOR_CHARTED,
  BLOG_VALIDATOR_COLUMNS,
  BLOG_VALIDATOR_IDS,
  BLOG_VALIDATORS,
  BLOG_VALIDATORS_ON,
} from '@/constants/blog-data-validators'
import {
  blogValidatorAccepts,
  blogValidatorAcceptsAt,
  blogValidatorAddresses,
  blogValidatorsAccepting,
  blogValidatorsAgreed,
} from '@/lib/blog-data'
import {
  DOCS_TS,
  docsCode,
  docsList,
  docsTable,
  docsTally,
  docsText,
  docsWideTable,
} from '@/constants/docs'
import { BLOG_COVER_STICKER_VALIDATORS } from '@/constants/blog-cover-stickers'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { BLOG_COVER_SCENES } from '@/constants/blog-cover-scenes'
import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import type { BlogPost } from '@/types/interfaces/blog'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { BLOG_LINKS } from '@/constants/blog-links'
import { ListChecks } from '@phosphor-icons/react'
import { blogDate } from '@/lib/blog'

const checks: number = BLOG_VALIDATORS.length

const addresses: number = BLOG_VALIDATOR_ADDRESSES.length

export const BLOG_POST_VALIDATORS: BlogPost = {
  slug: BLOG_SLUGS.VALIDATORS,
  title: () =>
    `${checks} email validators agree on ${blogValidatorsAgreed().length} of ${addresses} addresses`,
  description: () =>
    `We gave the same ${addresses} addresses to Zod, Yup, Joi, Django, Go, PHP and seven other checks. What each one lets through, and the rule to use in your own form.`,
  published: '2026-12-22',
  author: BLOG_AUTHOR_IDS.ARTA,
  topics: [BLOG_TOPIC_IDS.RESEARCH],
  tags: [BLOG_TAG_IDS.EMAIL_ADDRESSES, BLOG_TAG_IDS.SECURITY],
  cover: {
    tone: FEATURE_TONES.VIOLET,
    scene: BLOG_COVER_SCENES.TALLY,
    icons: [ListChecks],
    words: [],
    counts: blogValidatorAddresses(['plus', 'slash', 'unicode-domain', 'two-dots', 'quoted']).map(
      (entry) => entry.acceptedBy.length,
    ),
    total: checks,
    stickers: [BLOG_COVER_STICKER_VALIDATORS],
  },
  links: BLOG_LINKS,
  tldr: () => [
    `${checks} checks give the same answer for only ${blogValidatorsAgreed().length} of ${addresses} addresses.`,
    "The strictest one turns away everyone with an apostrophe in their address, such as `ada.o'brien@example.com`.",
    'Yup, Ruby and the email field of your browser accept `ada..lovelace@example.com`, because the rule in the HTML standard does.',
    "Go's `mail.ParseAddress` accepts `Ada <ada@example.com>`. It reads mail headers and was never a form check.",
    'Use one rule in the form and in the API, keep it loose, and let a message with a code do the rest.',
  ],
  sections: () => [
    {
      id: 'agree',
      title: 'What they agree on, and what they do not',
      blocks: [
        docsText(
          `Checking an email address looks like a solved problem. So we took ${checks} checks, our own among them, in five languages, and gave each the same ${addresses} addresses: ordinary ones, odd ones the standards allow and broken ones they do not.`,
        ),
        docsText(
          `They agree on ${blogValidatorsAgreed().length}. All ${checks} accept a plain address, a plus sign, a leading underscore, a trailing hyphen and a long ending such as \`.photography\`. All ${checks} refuse two addresses in one, a line break at the end and a line break with a header behind it. On the other ${addresses - blogValidatorsAgreed().length} it depends on whom you ask.`,
        ),
        docsTally({
          caption: `How many of the ${checks} checks accept each address`,
          unit: 'One square is one check. A filled one accepts the address.',
          head: ['Address', 'Accepted by'],
          total: checks,
          lines: 1,
          code: true,
          groups: [
            {
              id: 'addresses',
              rows: blogValidatorAddresses(BLOG_VALIDATOR_CHARTED).map((entry) => ({
                id: entry.id,
                label: entry.address,
                value: `${entry.acceptedBy.length} of ${checks}`,
                count: entry.acceptedBy.length,
              })),
            },
          ],
        }),
      ],
    },
    {
      id: 'who',
      title: 'Who lets what through',
      blocks: [
        docsText(
          `The strictest accepts ${blogValidatorAccepts(BLOG_VALIDATOR_IDS.VALIBOT)} of the ${addresses} and the loosest ${blogValidatorAccepts(BLOG_VALIDATOR_IDS.ONE_LINE)}. These five cases tell most of the story: \`ada.o'brien@example.com\`, \`ada/sales@example.com\`, \`ada@bücher.example\`, \`ada..lovelace@example.com\` and \`ada@localhost\`.`,
        ),
        docsWideTable(
          'What each check accepts',
          [
            'Check',
            ...BLOG_VALIDATOR_COLUMNS.map((column) => column.label),
            `Of ${addresses}`,
          ],
          BLOG_VALIDATORS.map((validator) => [
            validator.name,
            ...BLOG_VALIDATOR_COLUMNS.map((column) =>
              blogValidatorAcceptsAt(validator.id, column.id) ? 'Yes' : 'No',
            ),
            String(blogValidatorAccepts(validator.id)),
          ]),
        ),
        docsList(
          '<b>Valibot</b> is the only one that refuses an apostrophe, and the only one that refuses `ada@xn--bcher-kva.example`, the plain-letter form every domain with an accent has.',
          '<b>validator.js</b> and <b>Go</b> are the only two that accept a quoted name with a space in it, `"ada lovelace"@example.com`. It is valid, and we have never met one.',
          '<b>Joi</b> checks the ending against the list of endings that exist. It refuses `ada@example.c`, and it would also refuse a new ending until you update the package.',
          '<b>Go</b> accepts `Ada <ada@example.com>` and a space on either side, because `mail.ParseAddress` reads the headers of a message. If you use it on a form, save the address it gives back and never the text it was given.',
          '<b>The one-line regex</b> everybody copies accepts `ada@example..com`. It does keep out spaces and line breaks, which is worth more than it looks.',
        ),
      ],
    },
    {
      id: 'why',
      title: 'Why the answers differ',
      blocks: [
        docsText(
          'There are two kinds of rule, and they disagree on purpose. The mail standards, RFC 5321 and RFC 5322, allow quoted names and even comments inside an address. The HTML standard has a rule of its own for `<input type="email">`, and it says plainly that this is a "willful violation" of the other, which it calls too strict, too vague and too lax "to be of practical use".',
        ),
        docsText(
          'That HTML rule is where the double dots come from. It checks which characters stand before the @ and does not mind their order. Yup and Ruby use it, and so does your browser: Chrome 159 accepts `ada..lovelace@example.com` and `ada@localhost`. It also tidies up as you type, so spaces around an address disappear and `ada@bücher.example` reaches your server as `ada@xn--bcher-kva.example`.',
        ),
        docsText(
          'Ruby shows how hard it is to settle. One release of its URI library began to refuse dots at the start, at the end and in a row. A later one let them back in.',
        ),
      ],
    },
    {
      id: 'cost',
      title: 'What a wrong answer costs',
      blocks: [
        docsText(
          'A check that is too strict loses you a person. Few people write to support because a form refused their name. They leave. An apostrophe is part of many Irish and Italian names, and a plus sign is how careful people find out who sold their address.',
        ),
        docsText(
          'A check that is too loose costs you one bounced message. There is a single exception, and it is about safety: a line break. When an address goes straight into the header of a message, a line break lets a stranger add headers of their own, such as a Bcc to a thousand people. That is the one thing a check must refuse, and all of these do.',
        ),
      ],
    },
    {
      id: 'use',
      title: 'The rule we would use',
      blocks: [
        docsList(
          '<b>One rule in both places.</b> When the form is looser than the API, people see an error after they press the button. When it is stricter, they never get in.',
          "<b>Loose before the @.</b> Letters, digits and `. _ - + '` are the least to allow. Refuse spaces, line breaks and a second @.",
          '<b>Turn the domain into plain letters first</b>, then check it. Your language can do that already.',
          `<b>Cut at 64 and 254.</b> The name may have 64 characters and the whole address 254. ${blogValidatorsAccepting('local-65')} of the ${checks} checks accept a name of 65, and ${blogValidatorsAccepting('total-255')} accept an address that is too long to deliver to.`,
          '<b>Then send a code.</b> No pattern knows whether an address exists or who reads it. A message does.',
        ),
        docsCode(
          DOCS_TS,
          `const plainDomain = (domain: string): string => new URL(\`https://\${domain}\`).hostname

plainDomain('bücher.example')
plainDomain('EXAMPLE.com')`,
        ),
        docsText(
          `Ours is no better than the rest. ${PRODUCT_NAME} uses the pattern Zod does, in the form and in the API alike. It refuses a slash, an equals sign and an exclamation mark, which the standards allow, and it lets three addresses through that are too long. A mistyped domain passes every check on this page, so also read <postLookalikes>who gets the email you send to gmial.com</postLookalikes>.`,
        ),
      ],
    },
    {
      id: 'method',
      title: 'How we tested',
      blocks: [
        docsText(
          `We ran each check on ${blogDate(BLOG_VALIDATORS_ON)} with its default rule, and asked it not to trim or change the text first. The Python package was also told not to look the domain up and to allow names reserved for examples. The two addresses at bücher were tested with a real ending, because Joi knows that \`.example\` is not one.`,
        ),
        docsTable(
          'The checks and how each was called',
          ['Check', 'Call'],
          BLOG_VALIDATORS.map((validator) => [
            [validator.name, validator.version].filter(Boolean).join(' '),
            `\`${validator.call}\``,
          ]),
        ),
      ],
    },
  ],
  references: [
    {
      title: 'HTML: valid email address',
      url: 'https://html.spec.whatwg.org/multipage/input.html#valid-e-mail-address',
      publisher: 'WHATWG',
    },
    {
      title: 'RFC 5322: Internet Message Format',
      url: 'https://www.rfc-editor.org/rfc/rfc5322.html',
      publisher: 'IETF',
    },
    {
      title: 'RFC 5321: Simple Mail Transfer Protocol',
      url: 'https://www.rfc-editor.org/rfc/rfc5321.html',
      publisher: 'IETF',
    },
    {
      title: 'RFC 6531: email addresses beyond plain letters',
      url: 'https://www.rfc-editor.org/rfc/rfc6531.html',
      publisher: 'IETF',
    },
    {
      title: 'Erratum 1690 of RFC 3696: why the limit is 254',
      url: 'https://errata.rfc-editor.org/eid1690/',
      publisher: 'RFC Editor',
    },
    {
      title: "Releases of Ruby's URI library",
      url: 'https://github.com/ruby/uri/releases',
      publisher: 'Ruby on GitHub',
    },
  ],
}
