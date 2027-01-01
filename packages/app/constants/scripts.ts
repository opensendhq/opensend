import type {
  BlogCheckProblems,
  BrandDotsLevels,
  BrandIcon,
  HeadlessBrowserMedia,
  HeadlessBrowserView,
  SiteMarkdownGroup,
  TemplateCheckProblems,
} from '@/types/interfaces/scripts'
import {
  DASHBOARD_SYSTEM_LOGO_HEIGHT,
  DASHBOARD_SYSTEM_LOGO_WIDTH,
} from '@repo/api/constants/dashboard-system-mail'
import type { BrandDotsLook } from '@/types/interfaces/gif'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_ENV_PREFIX } from '@repo/api/constants/product-config'
import { SITE_MOVED_PAGES, SITE_PAGE_SHAPES, SYSTEM_PATHS } from '@/constants/system-paths'
import { m } from '@repo/messages/paraglide/messages'

export const ROUTE_STUB_PACKAGE: string = '@repo/app'

export const ROUTE_STUB_ENTRIES: string[] = ['root.tsx', 'entry.client.tsx', 'entry.server.tsx']

export const ROUTE_STUB_EXTENSION: RegExp = /\.tsx?$/

export const ROUTE_STUB_SHAPE: RegExp = /^export \{[^{}]*\} from '[^']+'$/

export const ROUTE_STUB_CHECK_FLAG: string = '--check'

export const ROUTE_STUB_ROUTES_COMMAND: string[] = ['bunx', 'react-router', 'routes', '--json']

export const SHARED_PUBLIC_SOURCE: string = '../web/public'

export const SHARED_PUBLIC_FILES: string[] = [
  '_headers',
  'apple-touch-icon.png',
  'favicon.ico',
  'favicon.svg',
  'site.webmanifest',
  'brand/dots-dark.gif',
  'brand/dots.gif',
  'brand/geist-mono.woff2',
  'brand/geist.woff2',
  'brand/OFL.txt',
  'brand/icon-192.png',
  'brand/icon-512.png',
  'brand/logo-dark.png',
  'brand/logo.png',
  'fonts/geist-mono.woff2',
  'fonts/geist-mono-OFL.txt',
  'fonts/geist.woff2',
  'fonts/geist-OFL.txt',
  'fonts/inter.woff2',
  'fonts/inter-OFL.txt',
  'fonts/nunito.woff2',
  'fonts/nunito-OFL.txt',
  'fonts/playfair-display.woff2',
  'fonts/playfair-display-OFL.txt',
  'fonts/work-sans.woff2',
  'fonts/work-sans-OFL.txt',
]

export const PRERENDER_SKIPPED: string[] = []

export const PRERENDER_CHECK_FLAG: string = '--check'

export const PRERENDER_COMMAND: string = 'bun run prerender:paths'

export const SITE_RELEASES_HEAD: string = [
  "import type { SiteReleaseFact } from '@/types/interfaces/site-changelog'",
  "import type { SiteChangelogTrack } from '@/types/types/site-changelog'",
  '',
  'export const SITE_RELEASES: Partial<Record<SiteChangelogTrack, SiteReleaseFact[]>> = ',
].join('\n')

export const SITE_SHARE_PATHS_HEAD: string = 'export const SITE_SHARE_PATHS: string[] = '

export const BLOG_HEADS_HEAD: string = [
  "import type { BlogPostHead } from '@/types/interfaces/blog'",
  '',
  'export const BLOG_HEADS: BlogPostHead[] = ',
].join('\n')

export const BLOG_CHECK_SLUG: RegExp = /^[a-z0-9]+(-[a-z0-9]+)*$/

export const BLOG_CHECK_DAY: RegExp = /^\d{4}-\d{2}-\d{2}$/

export const BLOG_CHECK_EM_DASH: string = '\u2014'

export const BLOG_CHECK_TAG: RegExp = /<([a-z][a-zA-Z0-9]*)>/g

export const BLOG_CHECK_PLAIN_TAGS: string[] = ['b', 'c']

export const BLOG_CHECK_RESERVED_SLUGS: string[] = [
  'authors',
  'covers',
  'cover-sheet',
  'rss.xml',
  'tags',
  'topics',
]

export const BLOG_CHECK_GROUP_POSTS: number = 2

export const BLOG_CHECK_GROUP_LINE_SHORTEST: number = 110

export const BLOG_CHECK_GROUP_LINE_LONGEST: number = 144

export const BLOG_CHECK_SECURE: string = 'https://'

export const BLOG_CHECK_INSIDE: string = '/'

export const SITE_FILES_ROBOTS_BLOCKED: string[] = [
  APP_PATHS.DESIGN_SYSTEM,
  APP_PATHS.BLOG_COVER_SHEET,
  APP_PATHS.SHARE_SHEET,
]

export const SITE_FILES_ORIGIN_ENV: string = 'APP_URL'

export const SITE_FILES_BACKEND_ENV: string = 'VITE_PUBLIC_BACKEND_URL'

export const SITE_FILES_PICTURE: RegExp = /<meta property="og:image" content="([^"]+)"/

export const SITE_FILES_PICTURE_SHOWN: number = 8

export const SITE_FILES_FEED_LIMIT: number = 50

export const BLOG_CHECK_PROBLEMS: BlogCheckProblems = {
  slug: 'the slug is not kebab-case',
  reserved: 'the slug is a reserved word',
  shared: 'two posts share this slug',
  published: 'published is not a day written YYYY-MM-DD',
  updated: 'updated is not a day written YYYY-MM-DD',
  order: 'updated is before published',
  author: 'the author is not in BLOG_AUTHORS',
  topics: 'the post names a topic twice',
  tags: 'the post names a tag twice',
  summary: 'the summary is empty',
  emDash: 'an em dash in the copy (rule 4)',
  tag: (tag) => `<${tag}> is used in the text and is not one of the links`,
  target: (target) => `${target} is neither a page of the site nor an https address`,
  cover: (cover) => `the cover ${cover} is not in public. Run: bun run blog:covers`,
  photo: (photo) => `the photo ${photo} is not in public`,
  groupPosts: (count) =>
    `${count} posts are filed here, and a page of its own needs ${BLOG_CHECK_GROUP_POSTS}`,
  groupLine: (length) =>
    `the line has ${length} characters, and a search result and the picture of a shared link show ${BLOG_CHECK_GROUP_LINE_SHORTEST} to ${BLOG_CHECK_GROUP_LINE_LONGEST}`,
  groupLabel: 'a topic and a tag share this name, so a reader cannot tell the two pages apart',
}

export const HEADLESS_BROWSER_ENV: string = 'CHROME_PATH'

export const HEADLESS_BROWSER_PATHS: string[] = [
  SYSTEM_PATHS.CHROME_MAC,
  SYSTEM_PATHS.CHROMIUM_MAC,
  SYSTEM_PATHS.CHROME_LINUX,
  SYSTEM_PATHS.CHROMIUM_LINUX,
]

export const HEADLESS_BROWSER_FLAGS: string[] = [
  '--headless=new',
  '--remote-debugging-port=0',
  '--no-first-run',
  '--no-default-browser-check',
  '--hide-scrollbars',
]

export const HEADLESS_BROWSER_PROFILE_FLAG: string = '--user-data-dir='

export const HEADLESS_BROWSER_PROFILE_PREFIX: string = 'headless-browser-'

export const HEADLESS_BROWSER_BLANK: string = 'about:blank'

export const HEADLESS_BROWSER_SOCKET: RegExp = /DevTools listening on (ws:\S+)/

export const HEADLESS_BROWSER_WALK: string =
  "(async () => { const drawn = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))); for (let top = 0; top < document.documentElement.scrollHeight; top += window.innerHeight) { window.scrollTo({ top, behavior: 'instant' }); await drawn() } window.scrollTo({ top: 0, behavior: 'instant' }); await drawn() })()"

export const BLOG_COVERS_COMMAND: string = 'bun run blog:covers'

export const BLOG_COVERS_ORIGIN_FLAG: string = '--origin='

export const BLOG_COVERS_PORT_ENV: string = 'SITE_PORT'

export const BLOG_COVERS_LOCAL_ORIGIN: string = 'http://localhost:'

export const BLOG_COVERS_FILE_TYPE: string = 'png'

export const BLOG_COVERS_FILE_SUFFIX: string = '.png'

export const BLOG_COVERS_ENCODING: BufferEncoding = 'base64'

export const BLOG_COVERS_VIEW: HeadlessBrowserView = { width: 1320, height: 800 }

export const BLOG_COVERS_MEDIA: HeadlessBrowserMedia[] = [
  { name: 'prefers-reduced-motion', value: 'reduce' },
  { name: 'prefers-color-scheme', value: 'light' },
]

export const BLOG_COVERS_WAIT_MS: number = 40000

export const BLOG_COVERS_POLL_MS: number = 150

export const BLOG_COVERS_SETTLE_MS: number = 700

export const BLOG_COVERS_READY: string =
  "document.fonts.status === 'loaded' ? document.querySelectorAll('[data-blog-cover]').length : 0"

export const BLOG_COVERS_BOXES: string =
  "JSON.stringify([...document.querySelectorAll('[data-blog-cover]')].map((node) => { const box = node.getBoundingClientRect(); return { slug: node.getAttribute('data-blog-cover'), x: box.left + window.scrollX, y: box.top + window.scrollY } }))"

export const SHARE_PICTURES_COMMAND: string = 'bun run share:pictures'

export const SHARE_PICTURES_READY: string =
  "(() => { const sheet = document.querySelector('[data-share-count]'); const shown = document.querySelectorAll('[data-share-card]').length; return document.fonts.status === 'loaded' && sheet && shown === Number(sheet.getAttribute('data-share-count')) ? shown : 0 })()"

export const SHARE_PICTURES_BOXES: string =
  "JSON.stringify([...document.querySelectorAll('[data-share-card]')].map((node) => { const box = node.getBoundingClientRect(); return { slug: node.getAttribute('data-share-card'), x: box.left + window.scrollX, y: box.top + window.scrollY } }))"

export const TEMPLATE_SHOTS_THUMB_TYPE: string = 'webp'

export const TEMPLATE_SHOTS_THUMB_QUALITY: number = 82

export const TEMPLATE_SHOTS_CARD_TYPE: string = 'jpeg'

export const TEMPLATE_SHOTS_CARD_QUALITY: number = 86

export const TEMPLATE_SHOTS_READY: string = "document.readyState === 'complete'"

export const TEMPLATE_SHOTS_SETTLE_MS: number = 120

export const TEMPLATE_SHOTS_WAIT_MS: number = 15000

export const TEMPLATE_SHOTS_DIGEST: string = 'sha256'

export const TEMPLATE_SHOTS_DIGEST_LENGTH: number = 16

export const TEMPLATE_SHOTS_DRAWN_HEAD: string =
  'export const TEMPLATE_SHOTS_DRAWN: Record<string, string> = '

export const TEMPLATE_SHOTS_RESERVED: string[] = ['preview', 'code', 'thumbs', 'cards', 'category']

export const TEMPLATE_CHECK_PROBLEMS: TemplateCheckProblems = {
  reserved: 'the id is a folder of the templates pages',
  preview: (file) =>
    `the preview ${file} is not in public. Run: bun run site:templates in apps/api`,
  picture: (file) => `the picture ${file} is not in public. Run: bun run templates:shots`,
}

export const SITE_FILES_XML_HEAD: string = '<?xml version="1.0" encoding="UTF-8"?>'

export const SITE_FILES_SITEMAP_OPEN: string =
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'

export const SITE_FILES_SITEMAP_CLOSE: string = '</urlset>'

export const SITE_FILES_REDIRECTS: string[] = [
  ...SITE_PAGE_SHAPES.map((shape) => `${shape}/ ${shape} 301`),
  ...SITE_MOVED_PAGES.map(([from, to]) => `${from} ${to} 301`),
]

export const SITE_FILES_FEED_OPEN: string =
  '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">'

export const SITE_FILES_FEED_CLOSE: string = '</rss>'

export const SITE_FILES_XML_UNSAFE: RegExp = /[&<>"']/g

export const SITE_FILES_XML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
}

export const SITE_FILES_ROBOTS_SIGNAL: string =
  'Content-Signal: search=yes, ai-input=yes, ai-train=yes'

export const SITE_FILES_ROBOTS_ALLOW: string = 'Allow: /'

export const SITE_FILES_ROBOTS_HEAD: string[] = [
  'User-agent: *',
  SITE_FILES_ROBOTS_SIGNAL,
  SITE_FILES_ROBOTS_ALLOW,
]

export const SITE_FILES_ROBOTS_AGENTS: string[] = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'Amazonbot',
  'CCBot',
  'DuckAssistBot',
  'MistralAI-User',
  'meta-externalagent',
]

export const SITE_FILES_LINE: string = '\n'

export const SITE_FILES_JSON_INDENT: number = 2

export const SITE_MARKDOWN_ROOT_TAG: string = 'root'

export const SITE_MARKDOWN_MAIN_TAGS: string[] = ['main', 'body']

export const SITE_MARKDOWN_SKIPPED_TAGS: string[] = [
  'script',
  'style',
  'svg',
  'noscript',
  'template',
  'canvas',
  'iframe',
  'video',
  'audio',
  'input',
  'select',
  'textarea',
  'nav',
  'head',
  'link',
  'meta',
  'dialog',
]

export const SITE_MARKDOWN_SKIPPED_ROLES: string[] = ['tablist', 'tab', 'slider', 'tooltip', 'menu']

export const SITE_MARKDOWN_BLOCK_TAGS: string[] = [
  'address',
  'article',
  'aside',
  'blockquote',
  'caption',
  'dd',
  'details',
  'div',
  'dl',
  'dt',
  'fieldset',
  'figcaption',
  'figure',
  'footer',
  'form',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'header',
  'hr',
  'li',
  'main',
  'ol',
  'p',
  'pre',
  'section',
  'summary',
  'table',
  'ul',
]

export const SITE_MARKDOWN_HEADINGS: Record<string, number> = {
  h1: 1,
  h2: 2,
  h3: 3,
  h4: 4,
  h5: 5,
  h6: 6,
}

export const SITE_MARKDOWN_STRONG_TAGS: string[] = ['strong', 'b']

export const SITE_MARKDOWN_EMPHASIS_TAGS: string[] = ['em', 'i']

export const SITE_MARKDOWN_CODE_TAGS: string[] = ['code', 'kbd', 'samp']

export const SITE_MARKDOWN_LIST_TAGS: string[] = ['ul', 'ol']

export const SITE_MARKDOWN_CELL_TAGS: string[] = ['th', 'td']

export const SITE_MARKDOWN_TERM_TAGS: string[] = ['dt', 'dd']

export const SITE_MARKDOWN_ENTITY: RegExp = /&(#[xX][0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g

export const SITE_MARKDOWN_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  copy: '\u00a9',
  rarr: '\u2192',
  larr: '\u2190',
  hellip: '...',
}

export const SITE_MARKDOWN_HEX_ENTITY: string = '#x'

export const SITE_MARKDOWN_NUMBER_ENTITY: string = '#'

export const SITE_MARKDOWN_SPACES: RegExp = /\s+/g

export const SITE_MARKDOWN_ENDS_SPACED: RegExp = /\s$/

export const SITE_MARKDOWN_STARTS_SPACED: RegExp = /^\s/

export const SITE_MARKDOWN_BREAKPOINTS: string[] = ['', 'sm:', 'md:', 'lg:', 'xl:']

export const SITE_MARKDOWN_HIDDEN_CLASS: string = 'hidden'

export const SITE_MARKDOWN_SHOWN_CLASSES: string[] = [
  'block',
  'flex',
  'grid',
  'inline',
  'inline-flex',
  'inline-block',
  'inline-grid',
  'contents',
  'table',
  'table-cell',
  'table-row',
]

export const SITE_MARKDOWN_DATA_ADDRESS: string = 'data:'

export const SITE_MARKDOWN_HASH: string = '#'

export const SITE_MARKDOWN_LANGUAGE_CLASS: RegExp = /language-([a-z0-9]+)/

export const SITE_MARKDOWN_TITLE: RegExp = /^# (.+)$/m

export const SITE_MARKDOWN_PLAIN_START: RegExp = /^[A-Za-z0-9"'(]/

export const SITE_MARKDOWN_DESCRIPTION_MAX: number = 220

export const SITE_MARKDOWN_LINK: RegExp = /\[([^\]]*)\]\([^)]*\)/g

export const SITE_MARKDOWN_RULE: string = '---'

export const SITE_MARKDOWN_SKIP_ATTRIBUTE: string = 'data-markdown'

export const SITE_MARKDOWN_SKIP_VALUE: string = 'skip'

export const SITE_MARKDOWN_SKIP: Record<string, string> = {
  [SITE_MARKDOWN_SKIP_ATTRIBUTE]: SITE_MARKDOWN_SKIP_VALUE,
}

export const SITE_MARKDOWN_ROW_TAGS: string[] = ['tr']

export const SITE_MARKDOWN_CAPTION_TAGS: string[] = ['caption']

export const SITE_MARKDOWN_TRAILING_LINES: RegExp = /\n+$/

export const SITE_MARKDOWN_DOCS_PREFIX: string = `${APP_PATHS.DOCS}/`

export const SITE_MARKDOWN_BLOG_PREFIX: string = `${APP_PATHS.BLOG}/`

export const SITE_MARKDOWN_TEMPLATES_PREFIX: string = `${APP_PATHS.TEMPLATES}/`

export const SITE_MARKDOWN_ADDRESS: string = `$${PRODUCT_ENV_PREFIX}_API_URL`

export const SITE_MARKDOWN_DEPTH_SPLIT: string = '/'

export const SITE_MARKDOWN_GUIDE_DEPTH: number = 2

export const SITE_MARKDOWN_REFERENCE_FACE: string = 'api'

const depthOf = (path: string): number =>
  path.split(SITE_MARKDOWN_DEPTH_SPLIT).filter((piece) => piece !== '').length

const inDocs = (path: string): boolean =>
  path === APP_PATHS.DOCS || path.startsWith(SITE_MARKDOWN_DOCS_PREFIX)

const inBlog = (path: string): boolean =>
  path === APP_PATHS.BLOG || path.startsWith(SITE_MARKDOWN_BLOG_PREFIX)

const inTemplates = (path: string): boolean => path.startsWith(SITE_MARKDOWN_TEMPLATES_PREFIX)

export const SITE_MARKDOWN_GROUPS: SiteMarkdownGroup[] = [
  {
    id: 'docs',
    title: () => m['site.llms.docs'](),
    holds: (path) => inDocs(path) && depthOf(path) <= SITE_MARKDOWN_GUIDE_DEPTH,
  },
  {
    id: 'pages',
    title: () => m['site.llms.pages'](),
    holds: (path) => !inDocs(path) && !inBlog(path) && !inTemplates(path),
  },
  {
    id: 'blog',
    title: () => m['site.llms.blog'](),
    holds: (path) => inBlog(path),
  },
  {
    id: 'reference',
    title: () => m['site.llms.reference'](),
    holds: (path) =>
      inDocs(path) &&
      depthOf(path) > SITE_MARKDOWN_GUIDE_DEPTH &&
      path.split(SITE_MARKDOWN_DEPTH_SPLIT).filter((piece) => piece !== '')[1] ===
        SITE_MARKDOWN_REFERENCE_FACE,
  },
  {
    id: 'templates',
    title: () => m['site.llms.templates'](),
    holds: inTemplates,
  },
]

export const SITE_MARKDOWN_FULL_GROUPS: string[] = ['docs', 'reference']

export const SITE_MARKDOWN_PAGE_BREAK: string = '\n\n---\n\n'

export const SITE_MARKDOWN_COMMENT_TAG: string = '#comment'

export const SITE_MARKDOWN_BOUNDARY_PREFIX: string = 'B:'

export const SITE_MARKDOWN_SEGMENT_PREFIX: string = 'S:'

export const SITE_MARKDOWN_BOUNDARY_END: string = `${SITE_MARKDOWN_DEPTH_SPLIT}$`

export const SITE_MARKDOWN_LINE_CLASS: string = 'block'

export const SITE_MARKDOWN_LINE_TAGS: string[] = ['div', 'p', 'br']

export const SITE_MARKDOWN_OPENERS: string = '([{"\'$#@/-'

export const SITE_MARKDOWN_CLOSERS: string = '.,;:!?)]}%"\'/-'

export const SITE_MARKDOWN_PICTURE_ROLE: string = 'img'

export const SITE_MARKDOWN_WORDED: RegExp = /[A-Za-z0-9]/

export const BRAND_MARK_FILE_TYPE: string = 'png'

export const BRAND_MARK_CLEAR: Record<string, number> = { r: 0, g: 0, b: 0, a: 0 }

export const BRAND_ASSETS_SETTLE_MS: number = 400

export const BRAND_MARK_PAGE_PREFIX: string = 'data:text/html,'

export const BRAND_ICONS: BrandIcon[] = [
  { path: APP_PATHS.BRAND_ICON, pixels: 512 },
  { path: APP_PATHS.BRAND_ICON_SMALL, pixels: 192 },
  { path: APP_PATHS.TOUCH_ICON, pixels: 180 },
]

export const BRAND_MANIFEST_ICONS: BrandIcon[] = [
  { path: APP_PATHS.BRAND_ICON_SMALL, pixels: 192 },
  { path: APP_PATHS.BRAND_ICON, pixels: 512 },
]

export const BRAND_FAVICON_PIXELS: number = 48

export const BRAND_ICON_MARK_SHARE: number = 0.56

export const BRAND_ICON_PLATE: string = '#ffffff'

export const BRAND_ICON_MIME: string = 'image/png'

export const BRAND_MANIFEST_DISPLAY: string = 'standalone'

export const BRAND_MANIFEST_COLOR: string = '#0a0a0a'

export const BRAND_MANIFEST_INDENT: number = 2

export const BRAND_ICO_HEAD_BYTES: number = 22

export const BRAND_ICO_BITS: number = 32

export const brandMarkSvg = (viewBox: string, path: string, colour: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"><path fill="${colour}" d="${path}"/></svg>`

export const brandIconDocument = (
  viewBox: string,
  path: string,
  colour: string,
  pixels: number,
): string =>
  `<!doctype html><html><body style="margin:0"><div style="width:${pixels}px;height:${pixels}px;background:${BRAND_ICON_PLATE};display:flex;align-items:center;justify-content:center"><svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${Math.round(pixels * BRAND_ICON_MARK_SHARE)}" height="${Math.round(pixels * BRAND_ICON_MARK_SHARE)}"><path d="${path}" fill="${colour}"/></svg></div></body></html>`

export const brandFaviconDocument = (viewBox: string, path: string, colour: string): string =>
  `<!doctype html><html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${BRAND_FAVICON_PIXELS}" height="${BRAND_FAVICON_PIXELS}"><path d="${path}" fill="${colour}"/></svg></body></html>`

export const BRAND_DOTS_SCALE: number = 2

export const BRAND_DOTS_PITCH: number = 24

export const BRAND_DOTS_SIZE: number = 6

export const BRAND_DOTS_INSET: number = (BRAND_DOTS_PITCH - BRAND_DOTS_SIZE) / 2

export const BRAND_DOTS_SWEEP_FRAMES: number = 28

export const BRAND_DOTS_FRAME_DELAY: number = 6

export const BRAND_DOTS_REST_DELAY: number = 150

export const BRAND_DOTS_WAVE: number = 0.14

export const BRAND_DOTS_CORE: number = 0.4

export const BRAND_DOTS_TILT: number = 0.3

export const BRAND_DOTS_LEVELS: BrandDotsLevels = {
  CLEAR: 0,
  DOT: 1,
  BLUE: 2,
  SOFT: 3,
}

export const BRAND_DOTS_LIGHT: BrandDotsLook = {
  palette: [
    [250, 250, 250],
    [205, 207, 214],
    [47, 82, 224],
    [151, 169, 240],
  ],
}

export const BRAND_DOTS_DARK: BrandDotsLook = {
  palette: [
    [0, 0, 0],
    [52, 54, 60],
    [74, 107, 240],
    [37, 57, 140],
  ],
}

export const BRAND_LOGO_SCALE: number = 2

export const BRAND_LOGO_PIXEL_WIDTH: number = DASHBOARD_SYSTEM_LOGO_WIDTH * BRAND_LOGO_SCALE

export const BRAND_LOGO_PIXEL_HEIGHT: number = DASHBOARD_SYSTEM_LOGO_HEIGHT * BRAND_LOGO_SCALE

export const brandLogoDocument = (
  viewBox: string,
  markPath: string,
  lettersPath: string,
  markColour: string,
  inkColour: string,
  width: number,
  height: number,
): string =>
  `<!doctype html><html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${width}" height="${height}" preserveAspectRatio="xMinYMid meet"><path fill="${markColour}" d="${markPath}"/><path fill="${inkColour}" d="${lettersPath}"/></svg></body></html>`

