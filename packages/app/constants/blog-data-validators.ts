import type {
  BlogValidator,
  BlogValidatorAddress,
  BlogValidatorColumn,
  BlogValidatorIds,
} from '@/types/interfaces/blog-data'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import type { BlogValidatorId } from '@/types/types/blog-data'

export const BLOG_VALIDATORS_ON: string = '2026-12-22'

export const BLOG_VALIDATOR_IDS: BlogValidatorIds = {
  DJANGO: 'django',
  GO: 'go',
  JOI: 'joi',
  NPM: 'npm',
  ONE_LINE: 'one-line',
  OURS: 'ours',
  PHP: 'php',
  PYTHON: 'python',
  RUBY: 'ruby',
  VALIBOT: 'valibot',
  VALIDATOR_JS: 'validator-js',
  YUP: 'yup',
  ZOD: 'zod',
}

export const BLOG_VALIDATORS: BlogValidator[] = [
  { id: BLOG_VALIDATOR_IDS.ZOD, name: 'Zod', version: '4.6.7', call: 'z.email()' },
  { id: BLOG_VALIDATOR_IDS.OURS, name: PRODUCT_NAME, call: 'z.email()' },
  { id: BLOG_VALIDATOR_IDS.VALIBOT, name: 'Valibot', version: '1.6.0', call: 'v.email()' },
  { id: BLOG_VALIDATOR_IDS.JOI, name: 'Joi', version: '18.3.2', call: 'Joi.string().email()' },
  { id: BLOG_VALIDATOR_IDS.YUP, name: 'Yup', version: '1.7.1', call: 'yup.string().email()' },
  {
    id: BLOG_VALIDATOR_IDS.VALIDATOR_JS,
    name: 'validator.js',
    version: '13.15.35',
    call: 'validator.isEmail()',
  },
  {
    id: BLOG_VALIDATOR_IDS.NPM,
    name: 'email-validator on npm',
    version: '2.0.4',
    call: 'validate()',
  },
  {
    id: BLOG_VALIDATOR_IDS.ONE_LINE,
    name: 'The one-line regex',
    call: '/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/',
  },
  { id: BLOG_VALIDATOR_IDS.DJANGO, name: 'Django', version: '6.1.4', call: 'validate_email()' },
  {
    id: BLOG_VALIDATOR_IDS.PYTHON,
    name: 'email-validator on PyPI',
    version: '2.4.0',
    call: 'validate_email()',
  },
  {
    id: BLOG_VALIDATOR_IDS.RUBY,
    name: 'Ruby',
    version: 'uri 1.1.4',
    call: 'URI::MailTo::EMAIL_REGEXP',
  },
  { id: BLOG_VALIDATOR_IDS.GO, name: 'Go', version: '1.27.5', call: 'mail.ParseAddress()' },
  { id: BLOG_VALIDATOR_IDS.PHP, name: 'PHP', version: '8.5.13', call: 'filter_var()' },
]

export const BLOG_EVERY_VALIDATOR: BlogValidatorId[] = BLOG_VALIDATORS.map(
  (validator) => validator.id,
)

const everyoneBut = (...ids: BlogValidatorId[]): BlogValidatorId[] =>
  BLOG_EVERY_VALIDATOR.filter((id) => !ids.includes(id))

export const BLOG_VALIDATOR_ADDRESSES: BlogValidatorAddress[] = [
  {
    id: 'plain',
    address: 'ada@example.com',
    acceptedBy: BLOG_EVERY_VALIDATOR,
    browser: true,
  },
  {
    id: 'plus',
    address: 'ada+news@example.com',
    acceptedBy: BLOG_EVERY_VALIDATOR,
    browser: true,
  },
  {
    id: 'apostrophe',
    address: "ada.o'brien@example.com",
    acceptedBy: everyoneBut(BLOG_VALIDATOR_IDS.VALIBOT),
    browser: true,
  },
  {
    id: 'slash',
    address: 'ada/sales@example.com',
    acceptedBy: everyoneBut(
      BLOG_VALIDATOR_IDS.ZOD,
      BLOG_VALIDATOR_IDS.VALIBOT,
      BLOG_VALIDATOR_IDS.OURS,
    ),
    browser: true,
  },
  {
    id: 'equals',
    address: 'bounce+ada=example.org@example.com',
    acceptedBy: everyoneBut(
      BLOG_VALIDATOR_IDS.ZOD,
      BLOG_VALIDATOR_IDS.VALIBOT,
      BLOG_VALIDATOR_IDS.OURS,
    ),
    browser: true,
  },
  {
    id: 'bang',
    address: 'ada!work@example.com',
    acceptedBy: everyoneBut(
      BLOG_VALIDATOR_IDS.ZOD,
      BLOG_VALIDATOR_IDS.VALIBOT,
      BLOG_VALIDATOR_IDS.OURS,
    ),
    browser: true,
  },
  {
    id: 'underscore-first',
    address: '_ada@example.com',
    acceptedBy: BLOG_EVERY_VALIDATOR,
    browser: true,
  },
  {
    id: 'hyphen-last',
    address: 'ada-@example.com',
    acceptedBy: BLOG_EVERY_VALIDATOR,
    browser: true,
  },
  {
    id: 'long-ending',
    address: 'ada@example.photography',
    acceptedBy: BLOG_EVERY_VALIDATOR,
    browser: true,
  },
  {
    id: 'punycode',
    address: 'ada@xn--bcher-kva.example',
    acceptedBy: everyoneBut(BLOG_VALIDATOR_IDS.VALIBOT),
    browser: true,
  },
  {
    id: 'unicode-domain',
    address: 'ada@bücher.example',
    acceptedBy: [
      BLOG_VALIDATOR_IDS.VALIDATOR_JS,
      BLOG_VALIDATOR_IDS.JOI,
      BLOG_VALIDATOR_IDS.ONE_LINE,
      BLOG_VALIDATOR_IDS.DJANGO,
      BLOG_VALIDATOR_IDS.PYTHON,
      BLOG_VALIDATOR_IDS.GO,
    ],
    browser: true,
  },
  {
    id: 'unicode-local',
    address: 'adä@example.com',
    acceptedBy: [
      BLOG_VALIDATOR_IDS.VALIDATOR_JS,
      BLOG_VALIDATOR_IDS.JOI,
      BLOG_VALIDATOR_IDS.ONE_LINE,
      BLOG_VALIDATOR_IDS.PYTHON,
      BLOG_VALIDATOR_IDS.GO,
    ],
    browser: false,
  },
  {
    id: 'quoted',
    address: '"ada lovelace"@example.com',
    acceptedBy: [BLOG_VALIDATOR_IDS.VALIDATOR_JS, BLOG_VALIDATOR_IDS.GO],
    browser: false,
  },
  {
    id: 'literal',
    address: 'ada@[192.0.2.1]',
    acceptedBy: [
      BLOG_VALIDATOR_IDS.ONE_LINE,
      BLOG_VALIDATOR_IDS.DJANGO,
      BLOG_VALIDATOR_IDS.GO,
      BLOG_VALIDATOR_IDS.PHP,
    ],
    browser: false,
  },
  {
    id: 'localhost',
    address: 'ada@localhost',
    acceptedBy: [
      BLOG_VALIDATOR_IDS.YUP,
      BLOG_VALIDATOR_IDS.DJANGO,
      BLOG_VALIDATOR_IDS.RUBY,
      BLOG_VALIDATOR_IDS.GO,
    ],
    browser: true,
  },
  {
    id: 'comment',
    address: 'ada(work)@example.com',
    acceptedBy: [BLOG_VALIDATOR_IDS.ONE_LINE],
    browser: false,
  },
  {
    id: 'two-dots',
    address: 'ada..lovelace@example.com',
    acceptedBy: [BLOG_VALIDATOR_IDS.YUP, BLOG_VALIDATOR_IDS.ONE_LINE, BLOG_VALIDATOR_IDS.RUBY],
    browser: true,
  },
  {
    id: 'dot-first',
    address: '.ada@example.com',
    acceptedBy: [BLOG_VALIDATOR_IDS.YUP, BLOG_VALIDATOR_IDS.ONE_LINE, BLOG_VALIDATOR_IDS.RUBY],
    browser: true,
  },
  {
    id: 'dot-last',
    address: 'ada.@example.com',
    acceptedBy: [BLOG_VALIDATOR_IDS.YUP, BLOG_VALIDATOR_IDS.ONE_LINE, BLOG_VALIDATOR_IDS.RUBY],
    browser: true,
  },
  {
    id: 'domain-hyphen',
    address: 'ada@-example.com',
    acceptedBy: [BLOG_VALIDATOR_IDS.ONE_LINE, BLOG_VALIDATOR_IDS.GO],
    browser: false,
  },
  {
    id: 'domain-underscore',
    address: 'ada@exa_mple.com',
    acceptedBy: [BLOG_VALIDATOR_IDS.ONE_LINE, BLOG_VALIDATOR_IDS.GO],
    browser: false,
  },
  {
    id: 'domain-two-dots',
    address: 'ada@example..com',
    acceptedBy: [BLOG_VALIDATOR_IDS.ONE_LINE],
    browser: false,
  },
  {
    id: 'domain-dot-last',
    address: 'ada@example.com.',
    acceptedBy: [BLOG_VALIDATOR_IDS.ONE_LINE],
    browser: false,
  },
  {
    id: 'one-letter-ending',
    address: 'ada@example.c',
    acceptedBy: [
      BLOG_VALIDATOR_IDS.YUP,
      BLOG_VALIDATOR_IDS.ONE_LINE,
      BLOG_VALIDATOR_IDS.PYTHON,
      BLOG_VALIDATOR_IDS.RUBY,
      BLOG_VALIDATOR_IDS.GO,
      BLOG_VALIDATOR_IDS.PHP,
    ],
    browser: true,
  },
  {
    id: 'number-ending',
    address: 'ada@example.123',
    acceptedBy: [
      BLOG_VALIDATOR_IDS.YUP,
      BLOG_VALIDATOR_IDS.ONE_LINE,
      BLOG_VALIDATOR_IDS.RUBY,
      BLOG_VALIDATOR_IDS.GO,
    ],
    browser: true,
  },
  {
    id: 'local-65',
    address: `${'a'.repeat(65)}@example.com`,
    acceptedBy: everyoneBut(
      BLOG_VALIDATOR_IDS.VALIDATOR_JS,
      BLOG_VALIDATOR_IDS.JOI,
      BLOG_VALIDATOR_IDS.NPM,
      BLOG_VALIDATOR_IDS.PHP,
    ),
    browser: true,
  },
  {
    id: 'label-64',
    address: `ada@${'a'.repeat(64)}.com`,
    acceptedBy: [
      BLOG_VALIDATOR_IDS.ZOD,
      BLOG_VALIDATOR_IDS.VALIBOT,
      BLOG_VALIDATOR_IDS.ONE_LINE,
      BLOG_VALIDATOR_IDS.OURS,
      BLOG_VALIDATOR_IDS.GO,
    ],
    browser: false,
  },
  {
    id: 'total-255',
    address: `ada@${'b'.repeat(63)}.${'b'.repeat(63)}.${'b'.repeat(63)}.${'b'.repeat(56)}.com`,
    acceptedBy: everyoneBut(
      BLOG_VALIDATOR_IDS.VALIDATOR_JS,
      BLOG_VALIDATOR_IDS.JOI,
      BLOG_VALIDATOR_IDS.NPM,
      BLOG_VALIDATOR_IDS.PYTHON,
      BLOG_VALIDATOR_IDS.PHP,
    ),
    browser: true,
  },
  {
    id: 'name-and-address',
    address: 'Ada <ada@example.com>',
    acceptedBy: [BLOG_VALIDATOR_IDS.GO],
    browser: false,
  },
  {
    id: 'space-before',
    address: ' ada@example.com',
    acceptedBy: [BLOG_VALIDATOR_IDS.GO],
    browser: true,
  },
  {
    id: 'space-after',
    address: 'ada@example.com ',
    acceptedBy: [BLOG_VALIDATOR_IDS.GO],
    browser: true,
  },
  {
    id: 'newline',
    address: 'ada@example.com\n',
    acceptedBy: [],
    browser: true,
  },
  {
    id: 'header',
    address: 'ada@example.com\nBcc: eve@example.org',
    acceptedBy: [],
    browser: false,
  },
  {
    id: 'two',
    address: 'ada@example.com,eve@example.org',
    acceptedBy: [],
    browser: false,
  },
]

export const BLOG_VALIDATOR_CHARTED: string[] = [
  'plus',
  'apostrophe',
  'punycode',
  'slash',
  'one-letter-ending',
  'unicode-domain',
  'unicode-local',
  'localhost',
  'two-dots',
  'quoted',
  'name-and-address',
  'two',
]

export const BLOG_VALIDATOR_COLUMNS: BlogValidatorColumn[] = [
  { id: 'apostrophe', label: "o'brien" },
  { id: 'slash', label: 'ada/sales' },
  { id: 'unicode-domain', label: 'bücher' },
  { id: 'two-dots', label: 'ada..love' },
  { id: 'localhost', label: 'localhost' },
]
