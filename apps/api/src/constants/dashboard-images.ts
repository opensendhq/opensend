import { DASHBOARD_USER_AGENT_HEADER } from '#api/constants/dashboard'
import { DASHBOARD_BASE64_BYTES, DASHBOARD_BASE64_GROUP } from '#api/constants/dashboard-emails'
import {
  DASHBOARD_CALLS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_NAMESPACES,
} from '#api/constants/dashboard-sets'
import {
  IMAGE_FILE_EXTENSIONS,
  IMAGE_MIME_TYPES,
  IMAGE_UPLOAD_KINDS,
  IMAGE_UPLOAD_PRESETS,
  KIB,
  MIB,
} from '#api/constants/images'
import { APP_PATHS } from '#api/constants/app-paths'
import { fillPath } from '#api/constants/paths'
import type {
  DashboardFontTypes,
  DashboardHostedFont,
  DashboardHostedKinds,
  DashboardImageFaults,
  DashboardImageOrigins,
  DashboardImageStatuses,
  DashboardImageTypes,
} from '#api/types/interfaces/dashboard-images'
import type { DashboardDesignFontWeightRange } from '#api/types/types/dashboard-design'
import type {
  DashboardFontType,
  DashboardHostedKind,
  DashboardHostedType,
  DashboardImageFault,
  DashboardImageType,
} from '#api/types/types/dashboard-images'

export const DASHBOARD_IMAGE_STATUSES: DashboardImageStatuses = {
  PENDING: 'pending',
  READY: 'ready',
  FAILED: 'failed',
}

export const DASHBOARD_IMAGE_ORIGINS: DashboardImageOrigins = {
  ADDRESS: 'address',
  UPLOAD: 'upload',
}

export const DASHBOARD_IMAGE_TYPES: DashboardImageTypes = {
  PNG: IMAGE_MIME_TYPES.PNG,
  JPEG: IMAGE_MIME_TYPES.JPEG,
  GIF: IMAGE_MIME_TYPES.GIF,
  WEBP: IMAGE_MIME_TYPES.WEBP,
}

export const DASHBOARD_IMAGE_EXTENSIONS: Record<DashboardImageType, string> = {
  [DASHBOARD_IMAGE_TYPES.PNG]: IMAGE_FILE_EXTENSIONS[IMAGE_MIME_TYPES.PNG],
  [DASHBOARD_IMAGE_TYPES.JPEG]: IMAGE_FILE_EXTENSIONS[IMAGE_MIME_TYPES.JPEG],
  [DASHBOARD_IMAGE_TYPES.GIF]: IMAGE_FILE_EXTENSIONS[IMAGE_MIME_TYPES.GIF],
  [DASHBOARD_IMAGE_TYPES.WEBP]: IMAGE_FILE_EXTENSIONS[IMAGE_MIME_TYPES.WEBP],
}

export const DASHBOARD_FONT_TYPES: DashboardFontTypes = {
  WOFF2: 'font/woff2',
  WOFF: 'font/woff',
  TTF: 'font/ttf',
  OTF: 'font/otf',
}

export const DASHBOARD_HOSTED_KINDS: DashboardHostedKinds = {
  IMAGE: 'image',
  FONT: 'font',
}

export const DASHBOARD_HOSTED_EXTENSIONS: Record<DashboardHostedType, string> = {
  ...DASHBOARD_IMAGE_EXTENSIONS,
  [DASHBOARD_FONT_TYPES.WOFF2]: 'woff2',
  [DASHBOARD_FONT_TYPES.WOFF]: 'woff',
  [DASHBOARD_FONT_TYPES.TTF]: 'ttf',
  [DASHBOARD_FONT_TYPES.OTF]: 'otf',
}

export const DASHBOARD_FONT_SIGNATURES: Record<string, DashboardFontType> = {
  wOF2: DASHBOARD_FONT_TYPES.WOFF2,
  wOFF: DASHBOARD_FONT_TYPES.WOFF,
  OTTO: DASHBOARD_FONT_TYPES.OTF,
  true: DASHBOARD_FONT_TYPES.TTF,
  '\u0000\u0001\u0000\u0000': DASHBOARD_FONT_TYPES.TTF,
}

export const DASHBOARD_FONT_SIGNATURE_LENGTH: number = 4

export const DASHBOARD_FONT_ADDRESS: RegExp = /\.(?:woff2?|ttf|otf)(?:[?#]|$)/i

export const DASHBOARD_HOSTED_KIND_OF: Record<DashboardHostedType, DashboardHostedKind> = {
  [DASHBOARD_IMAGE_TYPES.PNG]: DASHBOARD_HOSTED_KINDS.IMAGE,
  [DASHBOARD_IMAGE_TYPES.JPEG]: DASHBOARD_HOSTED_KINDS.IMAGE,
  [DASHBOARD_IMAGE_TYPES.GIF]: DASHBOARD_HOSTED_KINDS.IMAGE,
  [DASHBOARD_IMAGE_TYPES.WEBP]: DASHBOARD_HOSTED_KINDS.IMAGE,
  [DASHBOARD_FONT_TYPES.WOFF2]: DASHBOARD_HOSTED_KINDS.FONT,
  [DASHBOARD_FONT_TYPES.WOFF]: DASHBOARD_HOSTED_KINDS.FONT,
  [DASHBOARD_FONT_TYPES.TTF]: DASHBOARD_HOSTED_KINDS.FONT,
  [DASHBOARD_FONT_TYPES.OTF]: DASHBOARD_HOSTED_KINDS.FONT,
}

export const DASHBOARD_HOSTED_FONT_WEIGHTS: DashboardDesignFontWeightRange = '100 900'

export const DASHBOARD_HOSTED_FONTS: DashboardHostedFont[] = [
  {
    family: 'Inter',
    file: 'inter.woff2',
    fallback: 'Helvetica, Arial, sans-serif',
    weight: DASHBOARD_HOSTED_FONT_WEIGHTS,
  },
  {
    family: 'Geist',
    file: 'geist.woff2',
    fallback: 'Helvetica, Arial, sans-serif',
    weight: DASHBOARD_HOSTED_FONT_WEIGHTS,
  },
  {
    family: 'Work Sans',
    file: 'work-sans.woff2',
    fallback: 'Helvetica, Arial, sans-serif',
    weight: DASHBOARD_HOSTED_FONT_WEIGHTS,
  },
  {
    family: 'Nunito',
    file: 'nunito.woff2',
    fallback: 'Helvetica, Arial, sans-serif',
    weight: '200 900',
  },
  {
    family: 'Playfair Display',
    file: 'playfair-display.woff2',
    fallback: "Georgia, 'Times New Roman', serif",
    weight: '400 900',
  },
  {
    family: 'Geist Mono',
    file: 'geist-mono.woff2',
    fallback: "'SFMono-Regular', Menlo, Consolas, monospace",
    weight: DASHBOARD_HOSTED_FONT_WEIGHTS,
  },
]

export const DASHBOARD_FONT_STACK_SPLIT: RegExp = /,/

export const DASHBOARD_FONT_STACK_QUOTES: RegExp = /^["']|["']$/g

export const DASHBOARD_HOSTED_FONT_PATHS: Map<string, DashboardHostedFont> = new Map(
  DASHBOARD_HOSTED_FONTS.map((font) => [fillPath(APP_PATHS.HOSTED_FONT, { file: font.file }), font]),
)

export const DASHBOARD_HOSTED_FONT_URL: RegExp = new RegExp(
  `(url\\(\\s*["']?)(https?:\\/\\/[^"'()\\s/]+)?(${[...DASHBOARD_HOSTED_FONT_PATHS.keys()]
    .map((path) => path.replaceAll('.', '\\.'))
    .join('|')})(["']?\\s*\\))`,
  'gi',
)

export const DASHBOARD_IMAGE_MAX_MEGABYTES: number = 5

export const DASHBOARD_IMAGE_MAX_BYTES: number = DASHBOARD_IMAGE_MAX_MEGABYTES * MIB

export const DASHBOARD_IMAGE_CONTENT_MAX: number =
  Math.ceil(DASHBOARD_IMAGE_MAX_BYTES / DASHBOARD_BASE64_BYTES) * DASHBOARD_BASE64_GROUP

export const DASHBOARD_IMAGES_PER_SAVE: number = 50

export const DASHBOARD_IMAGES_SEEN_MAX: number = 500

export const DASHBOARD_IMAGES_SWEEP_MAX: number = 200

export const DASHBOARD_IMAGE_URL_MAX: number = 2048

export const DASHBOARD_IMAGE_REDIRECTS_MAX: number = 3

export const DASHBOARD_IMAGE_REDIRECT_STATUSES: readonly number[] = [301, 302, 303, 307, 308]

export const DASHBOARD_IMAGE_TIMEOUT_MS: number = 10_000

export const DASHBOARD_IMAGE_TIMEOUT_SECONDS: number = 10

export const DASHBOARD_IMAGE_ATTEMPTS_MAX: number = 3

export const DASHBOARD_IMAGE_RETRY_MS: readonly number[] = [60_000, 300_000]

export const DASHBOARD_IMAGE_LEASE_MS: number = 300_000

export const DASHBOARD_IMAGES_PER_TICK: number = 10

export const DASHBOARD_IMAGE_LANES: number = 3

export const DASHBOARD_IMAGE_TICK_MS: number = 20_000

export const DASHBOARD_IMAGE_ID_LENGTH: number = 24

export const DASHBOARD_IMAGE_ID_SEPARATOR: string = '\n'

export const DASHBOARD_IMAGE_UPLOAD_MARK: string = `upload${DASHBOARD_IMAGE_ID_SEPARATOR}`

export const DASHBOARD_IMAGE_KEY_SEPARATOR: string = '.'

export const DASHBOARD_PICTURE_MARK: string = `picture${DASHBOARD_IMAGE_ID_SEPARATOR}`

export const DASHBOARD_PICTURE_BINARY_CHUNK: number = 8192

export const DASHBOARD_PICTURE_EDGE_MAX: number =
  IMAGE_UPLOAD_PRESETS[IMAGE_UPLOAD_KINDS.USER_AVATAR].maxWidth

export const DASHBOARD_PICTURE_MAX_BYTES: number =
  IMAGE_UPLOAD_PRESETS[IMAGE_UPLOAD_KINDS.USER_AVATAR].maxOutputBytes

export const DASHBOARD_PICTURE_CONTENT_MAX: number =
  Math.ceil(DASHBOARD_PICTURE_MAX_BYTES / DASHBOARD_BASE64_BYTES) * DASHBOARD_BASE64_GROUP

export const DASHBOARD_PICTURE_RULE: string = `the content of a square WebP file in base64, at most ${DASHBOARD_PICTURE_EDGE_MAX} by ${DASHBOARD_PICTURE_EDGE_MAX} pixels and ${DASHBOARD_PICTURE_MAX_BYTES / KIB} KB`

export const DASHBOARD_PICTURE_MESSAGE: string = `image has to be ${DASHBOARD_PICTURE_RULE}.`

export const DASHBOARD_IMAGE_KEY: RegExp = new RegExp(
  `^${DASHBOARD_ID_PREFIXES.IMAGE}_[0-9a-f]{${DASHBOARD_IMAGE_ID_LENGTH}}\\.(?:${Object.values(DASHBOARD_HOSTED_EXTENSIONS).join('|')})$`,
)

export const DASHBOARD_FILES_REMOVE_CHUNK: number = 1000

export const DASHBOARD_FILE_LENGTH_MESSAGE: string =
  'The file is not as long as it was announced to be.'

export const DASHBOARD_FIXED_STREAM: string = 'FixedLengthStream'

export const DASHBOARD_FILE_HEADERS: Record<string, string> = {
  'cache-control': 'public, max-age=31536000, immutable',
  'x-content-type-options': 'nosniff',
  'access-control-allow-origin': '*',
}

export const DASHBOARD_EDGE_CACHES: string = 'caches'

export const DASHBOARD_FILE_COPY_SECONDS: number = 3_600

export const DASHBOARD_FILE_COPY_HEADERS: Record<string, string> = {
  'cache-control': `public, max-age=${DASHBOARD_FILE_COPY_SECONDS}`,
}

export const DASHBOARD_FILE_COPY_WORK: string = 'file_copy'

export const DASHBOARD_FILE_COPIES_DROPPED_MAX: number = 100

export const DASHBOARD_FILE_COPY_LANES: number = 6

export const DASHBOARD_IMAGE_USER_AGENT: string = 'image-copy/1'

export const DASHBOARD_IMAGE_REQUEST_HEADERS: Record<string, string> = {
  accept: [...Object.values(DASHBOARD_IMAGE_TYPES), ...Object.values(DASHBOARD_FONT_TYPES)].join(', '),
  [DASHBOARD_USER_AGENT_HEADER]: DASHBOARD_IMAGE_USER_AGENT,
}

export const DASHBOARD_IMAGE_TAG: RegExp = /<img\b[^<>]*?\ssrc\s*=\s*(["'])([^"'<>]*)\1/gi

export const DASHBOARD_MARKDOWN_IMAGE: RegExp =
  /!\[[^\]\n]*(?:\]\(\s*<?([^\s<>()]+)>?(?:\s+(?:"[^"\n]*"|'[^'\n]*'|\([^)\n]{0,1000}\)))?\s*\))?/g

export const DASHBOARD_MARKDOWN_IMAGE_REFERENCE: RegExp =
  /!\[([^\]\n]*)(?:(\])(?:\[([^\]\n]*)\])?(?![(:]))?/g

export const DASHBOARD_MARKDOWN_DEFINITION: RegExp =
  /^ {0,3}\[([^\]\n\r\u2028\u2029]+)\]:[ \t]*<?([^\s<>]+)>?/gm

export const DASHBOARD_MARKDOWN_LABEL_SPACES: RegExp = /\s+/g

export const DASHBOARD_IMAGE_SRC: RegExp =
  /(<[a-z][^<>]*?\ssrc\s*=\s*)(["'])(https:\/\/[^"'<>\s]+)\2/gi

export const DASHBOARD_IMAGE_URL: RegExp =
  /(url\(\s*(?:["']|&quot;|&#x27;|&#39;|&apos;)?)(https:\/\/[^"'()<>\s]+?)((?:["']|&quot;|&#x27;|&#39;|&apos;)?\s*\))/gi

export const DASHBOARD_IMAGE_SET: RegExp = /image-set\((?:&[a-z#0-9]+;|[^;{}])*/gi

export const DASHBOARD_IMAGE_SET_TEXT: RegExp =
  /([(,\s](?:["']|&quot;|&#x27;|&#39;|&apos;))(https:\/\/[^"'()<>\s]+?)(["']|&quot;|&#x27;|&#39;|&apos;)/gi

export const DASHBOARD_IMAGE_BACKGROUND_TAG: RegExp =
  /(<[a-z][^<>]*?\sbackground\s*=\s*)(["'])([^"'<>]*)\2/gi

export const DASHBOARD_IMAGE_STYLE_ATTRIBUTE: RegExp =
  /(<[a-z][^<>]*?\sstyle\s*=\s*)("[^"]*"|'[^']*')/gi

export const DASHBOARD_IMAGE_STYLE_ELEMENT: RegExp = /(<style\b[^<>]*>)([\s\S]*?)(<\/style\s*>|$)/gi

export const DASHBOARD_FONT_FACE: RegExp = /@font-face\s*\{[^{}]*\}/gi

export const DASHBOARD_IMAGE_ATTRIBUTE_TAIL: RegExp = /\s(?:src|background)\s*=\s*$/i

export const DASHBOARD_IMAGE_DROPPED: string = 'none'

export const DASHBOARD_IMAGE_CSS_COMMENT: RegExp = /\/\*[\s\S]*?(?:\*\/|$)/g

export const DASHBOARD_IMAGE_CSS_DECLARATION: RegExp =
  /(?:^|[{;\s])((?:-[a-z]+-)?(?:background(?:-image)?|border-image(?:-source)?|list-style(?:-image)?|content))\s*:([^;{}]*)/gi

export const DASHBOARD_IMAGE_DOUBLE_QUOTE: RegExp = /&(?:quot|#0*34|#x0*22);/gi

export const DASHBOARD_IMAGE_SINGLE_QUOTE: RegExp = /&(?:apos|#0*39|#x0*27);/gi

export const DASHBOARD_IMAGE_AMPERSAND: RegExp = /&(?:amp|#38|#x26);/gi

export const DASHBOARD_IMAGE_SLOT_START: string = '{{'

export const DASHBOARD_IMAGE_BACKGROUND: string = 'backgroundImage'

export const DASHBOARD_IMAGE_SWEEP_FIELD: string = 'imageSweep'

export const DASHBOARD_IMAGE_SWEEP_DUE: string = 'due'

export const DASHBOARD_IMAGE_SWEEP_DONE: string = 'done'

export const DASHBOARD_IMAGE_FAULTS: DashboardImageFaults = {
  ADDRESS: 'address',
  REDIRECT: 'redirect',
  REDIRECTS: 'redirects',
  UNREACHABLE: 'unreachable',
  SLOW: 'slow',
  TYPE: 'type',
  SVG: 'svg',
  LARGE: 'large',
  EMPTY: 'empty',
  MISMATCH: 'mismatch',
  STORAGE: 'storage',
  FULL: 'full',
}

export const DASHBOARD_IMAGE_REASONS: Record<DashboardImageFault, string> = {
  [DASHBOARD_IMAGE_FAULTS.ADDRESS]: 'The address is not a public https address.',
  [DASHBOARD_IMAGE_FAULTS.REDIRECT]:
    'The address redirects to one that is not a public https address.',
  [DASHBOARD_IMAGE_FAULTS.REDIRECTS]: `The address redirects more than ${DASHBOARD_IMAGE_REDIRECTS_MAX} times.`,
  [DASHBOARD_IMAGE_FAULTS.UNREACHABLE]: 'The address did not answer.',
  [DASHBOARD_IMAGE_FAULTS.SLOW]: `The file took longer than ${DASHBOARD_IMAGE_TIMEOUT_SECONDS} seconds to load.`,
  [DASHBOARD_IMAGE_FAULTS.TYPE]:
    'The address does not answer with a PNG, JPEG, GIF or WebP image, or a WOFF2, WOFF, TrueType or OpenType font.',
  [DASHBOARD_IMAGE_FAULTS.SVG]:
    'SVG images are not copied, because most mail apps do not show them. Upload the file in the editor instead, which turns it into a PNG.',
  [DASHBOARD_IMAGE_FAULTS.LARGE]: `The file is larger than ${DASHBOARD_IMAGE_MAX_MEGABYTES} MB.`,
  [DASHBOARD_IMAGE_FAULTS.EMPTY]: 'The address answered with an empty file.',
  [DASHBOARD_IMAGE_FAULTS.MISMATCH]:
    'The file is not the kind of image the address says it is.',
  [DASHBOARD_IMAGE_FAULTS.STORAGE]: 'The copy could not be stored. Try again.',
  [DASHBOARD_IMAGE_FAULTS.FULL]:
    'The storage of the workspace is full, so no copy was made. Emails leave the file out until there is room.',
}

export const dashboardImageRefused = (status: number): string =>
  `The address answered ${status}.`

export const DASHBOARD_IMAGE_HOSTED_MESSAGE: string =
  'url: that address is already an image kept here. To copy an image, give the address it came from.'

export const DASHBOARD_IMAGE_CONTENT_MESSAGE: string =
  'content: it has to be the file itself, encoded as Base64.'

export const DASHBOARD_IMAGE_NAME_MESSAGE: string =
  'It has to be the name of a file, such as logo.png, not an address.'

export const DASHBOARD_IMAGE_SAVING_METHODS: readonly string[] = [
  `${DASHBOARD_NAMESPACES.TEMPLATES}.${DASHBOARD_CALLS.CREATE}`,
  `${DASHBOARD_NAMESPACES.TEMPLATES}.${DASHBOARD_CALLS.UPDATE}`,
  `${DASHBOARD_NAMESPACES.TEMPLATES}.${DASHBOARD_CALLS.EDIT}`,
  `${DASHBOARD_NAMESPACES.TEMPLATES}.${DASHBOARD_CALLS.DUPLICATE}`,
  `${DASHBOARD_NAMESPACES.TEMPLATES}.${DASHBOARD_CALLS.RESTORE}`,
  `${DASHBOARD_NAMESPACES.BROADCASTS}.${DASHBOARD_CALLS.CREATE}`,
  `${DASHBOARD_NAMESPACES.BROADCASTS}.${DASHBOARD_CALLS.UPDATE}`,
  `${DASHBOARD_NAMESPACES.BROADCASTS}.${DASHBOARD_CALLS.EDIT}`,
  `${DASHBOARD_NAMESPACES.BROADCASTS}.${DASHBOARD_CALLS.DUPLICATE}`,
  `${DASHBOARD_NAMESPACES.AUTOMATIONS}.${DASHBOARD_CALLS.CREATE}`,
  `${DASHBOARD_NAMESPACES.AUTOMATIONS}.${DASHBOARD_CALLS.UPDATE}`,
  `${DASHBOARD_NAMESPACES.AUTOMATIONS}.${DASHBOARD_CALLS.DUPLICATE}`,
  `${DASHBOARD_NAMESPACES.AUTOMATIONS}.${DASHBOARD_CALLS.RESTORE}`,
]

export const DASHBOARD_IMAGE_SAMPLE_URL: string = 'https://cdn.example.com/logo.png'

export const DASHBOARD_IMAGE_SAMPLE_ID: string = 'img_366370f5fd51b418111aa30a'

export const DASHBOARD_IMAGE_SAMPLE_NAME: string = 'logo.png'

export const DASHBOARD_IMAGE_SAMPLE_CONTENT: string =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
