import type {
  DesignSystemTonesBand,
  DesignSystemTonesPattern,
  DesignSystemTonesRow,
  DesignSystemTonesStage,
  DesignSystemTonesSticker,
  DesignSystemTonesStrip,
  DesignSystemTonesStripCard,
  DesignSystemTonesSwatch,
  DesignSystemTonesTag,
  DesignSystemTonesView,
} from '@/types/interfaces/design-system-tones'
import {
  AppWindow,
  ArrowsClockwise,
  ChartLine,
  EnvelopeSimple,
  Globe,
  Key,
  Layout,
  Megaphone,
  PaperPlaneTilt,
  SealCheck,
  ShieldCheck,
} from '@phosphor-icons/react'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'
import { PIXEL_PATTERNS } from '@repo/ui/constants/pixel'
import {
  FEATURE_TONES,
  STICKER_SIZES,
  STICKER_TILTS,
  TONE_TAG_SIZES,
} from '@repo/ui/constants/tones'
import type { StepListItem } from '@repo/ui/types/interfaces/tones'
import type { FeatureTone } from '@repo/ui/types/types/tones'

export const DESIGN_SYSTEM_TONES_ROWS: DesignSystemTonesRow[] = [
  {
    tone: FEATURE_TONES.NEUTRAL,
    usage: 'The default. Anything with no tone of its own.',
    icon: AppWindow,
    tag: 'Console',
    stickerLabel: 'Workspace',
    sticker: 'example.com',
  },
  {
    tone: FEATURE_TONES.BLUE,
    usage: 'On the homepage: the hero and sending.',
    icon: PaperPlaneTilt,
    tag: 'Sending',
    stickerLabel: 'Sent today',
    sticker: '28,410 emails',
  },
  {
    tone: FEATURE_TONES.VIOLET,
    usage: 'On the homepage: agents.',
    icon: BRAND_ICONS.MCP,
    tag: 'Agents',
    stickerLabel: 'Connected',
    sticker: 'MCP server',
  },
  {
    tone: FEATURE_TONES.GREEN,
    usage: 'On the homepage: broadcasts.',
    icon: Megaphone,
    tag: 'Broadcasts',
    stickerLabel: 'Delivered',
    sticker: '99.2%',
  },
  {
    tone: FEATURE_TONES.AMBER,
    usage: 'On the homepage: templates.',
    icon: Layout,
    tag: 'Templates',
    stickerLabel: 'Saved',
    sticker: '12 templates',
  },
  {
    tone: FEATURE_TONES.CLOUDFLARE,
    usage: 'The colour of Cloudflare. Only on the pages about sending through it.',
    icon: Globe,
    tag: 'Cloudflare Email',
    stickerLabel: 'Records',
    sticker: 'Written for you',
  },
  {
    tone: FEATURE_TONES.AMAZON_SES,
    usage: 'The colour of Amazon. Only on the pages about sending through it.',
    icon: EnvelopeSimple,
    tag: 'Amazon SES',
    stickerLabel: 'Quota',
    sticker: '50,000 a day',
  },
  {
    tone: FEATURE_TONES.PLATFORM,
    usage: 'The colour of the platform. Only on the pages about sending through it.',
    icon: PaperPlaneTilt,
    tag: 'Platform',
    stickerLabel: 'Key',
    sticker: 'One for the server',
  },
]

export const DESIGN_SYSTEM_TONES_SWATCHES: DesignSystemTonesSwatch[] = [
  {
    id: 'solid',
    name: 'Solid',
    className: 'bg-tone text-tone-on',
    utilities: ['bg-tone', 'text-tone-on'],
  },
  {
    id: 'soft',
    name: 'Soft',
    className: 'bg-tone-soft text-tone-ink',
    utilities: ['bg-tone-soft', 'text-tone-ink'],
  },
  {
    id: 'line',
    name: 'Line',
    className: 'border-tone-line border-2',
    utilities: ['border-tone-line'],
  },
  {
    id: 'edge',
    name: 'Edge',
    className: 'border-tone-edge border-2',
    utilities: ['border-tone-edge'],
  },
  {
    id: 'band',
    name: 'Band',
    className: 'bg-tone-band text-tone-band-ink',
    utilities: ['bg-tone-band', 'text-tone-band-ink'],
  },
  {
    id: 'field',
    name: 'Field',
    className: 'text-tone-field',
    utilities: ['text-tone-field'],
  },
  {
    id: 'deep',
    name: 'Deep',
    className: 'text-[var(--tone-deep)]',
    utilities: ['--tone-deep'],
  },
]

export const DESIGN_SYSTEM_TONES_TAGS: DesignSystemTonesTag[] = [
  { id: 'small', size: TONE_TAG_SIZES.SM, tilted: false, text: 'Small' },
  { id: 'medium', size: TONE_TAG_SIZES.MD, tilted: false, text: 'Medium' },
  { id: 'auto', size: TONE_TAG_SIZES.AUTO, tilted: false, text: 'Small on a phone' },
  { id: 'tilted', size: TONE_TAG_SIZES.MD, tilted: true, text: 'Tilted' },
  { id: 'brand', size: TONE_TAG_SIZES.MD, tilted: false, brand: 'replit', text: 'Replit' },
]

export const DESIGN_SYSTEM_TONES_STICKERS: DesignSystemTonesSticker[] = [
  {
    id: 'large',
    size: STICKER_SIZES.LG,
    tilt: STICKER_TILTS.LEFT,
    icon: SealCheck,
    label: 'Size',
    text: 'Large, for the main one',
  },
  { id: 'none', tilt: STICKER_TILTS.NONE, icon: SealCheck, label: 'Tilt', text: 'None' },
  { id: 'left', tilt: STICKER_TILTS.LEFT, icon: SealCheck, label: 'Tilt', text: 'Left' },
  { id: 'right', tilt: STICKER_TILTS.RIGHT, icon: SealCheck, label: 'Tilt', text: 'Right' },
  { id: 'plain', tilt: STICKER_TILTS.LEFT, label: 'No icon', text: 'A label and a line' },
  { id: 'bare', tilt: STICKER_TILTS.RIGHT, icon: SealCheck, text: 'No label' },
]

export const DESIGN_SYSTEM_TONES_FIELD_NOTE: string =
  'A field paints in the text colour of its box, so a tone colours it. With alive, a mosaic pattern twinkles while it is on screen, a stepped pattern drifts and a dither pattern stays still. The cell here is smaller than the default, so a short box shows the whole pattern.'

export const DESIGN_SYSTEM_TONES_FIELD_TONES: FeatureTone[] = [
  FEATURE_TONES.NEUTRAL,
  FEATURE_TONES.BLUE,
  FEATURE_TONES.GREEN,
]

export const DESIGN_SYSTEM_TONES_FIELD_CELL: number = 8

export const DESIGN_SYSTEM_TONES_FIELD_ROW_CLASS: string =
  'grid grid-cols-3 items-center gap-3 md:grid-cols-[12rem_repeat(3,minmax(0,1fr))] md:gap-x-4'

export const DESIGN_SYSTEM_TONES_PATTERNS: DesignSystemTonesPattern[] = [
  {
    pattern: PIXEL_PATTERNS.HERO,
    detail: 'Dense on the right, open in the middle. In a narrow box, dense at the top right.',
  },
  { pattern: PIXEL_PATTERNS.STRIP, detail: 'An even field, as a divider.' },
  { pattern: PIXEL_PATTERNS.FRAME, detail: 'A border five cells deep.' },
  { pattern: PIXEL_PATTERNS.EDGE_LEFT, detail: 'Crumbles away to the left.' },
  { pattern: PIXEL_PATTERNS.EDGE_RIGHT, detail: 'Crumbles away to the right.' },
  { pattern: PIXEL_PATTERNS.RISE, detail: 'Fades out toward the top.' },
  { pattern: PIXEL_PATTERNS.FALL, detail: 'Fades out toward the bottom.' },
  { pattern: PIXEL_PATTERNS.SCATTER, detail: 'About one cell in six, at random.' },
  { pattern: PIXEL_PATTERNS.CLOUD, detail: 'Soft patches with gaps between them.' },
]

export const DESIGN_SYSTEM_TONES_GROUND_CLASS: string =
  'bg-background rounded-b-surface relative isolate grid h-80 content-center overflow-hidden px-8'

export const DESIGN_SYSTEM_TONES_GROUND_TITLE: string = 'The ground of a hero'

export const DESIGN_SYSTEM_TONES_GROUND_LINE: string =
  'It is as wide as the window, and what sits on it stays in its column.'

export const DESIGN_SYSTEM_TONES_STRIPS: DesignSystemTonesStrip[] = [
  { id: 'default', caption: '<PixelStrip />' },
  { id: 'tall', className: 'h-7', caption: '<PixelStrip className="h-7" />' },
]

export const DESIGN_SYSTEM_TONES_STRIP_ABOVE: string = 'One part of a page ends here.'

export const DESIGN_SYSTEM_TONES_STRIP_BELOW: string = 'The next part starts under the strip.'

export const DESIGN_SYSTEM_TONES_PROGRESS_START: number = 42

export const DESIGN_SYSTEM_TONES_PROGRESS_FULL: number = 100

export const DESIGN_SYSTEM_TONES_PROGRESS_HEAD: string = 'The header of the site'

export const DESIGN_SYSTEM_TONES_PROGRESS_LINE: string =
  'The text passes behind it. The front crumbles, and the bar is full once the end of the text is on the screen.'

export const DESIGN_SYSTEM_TONES_PROGRESS_LABEL: string = 'How far the page is read'

export const DESIGN_SYSTEM_TONES_STAGES: DesignSystemTonesStage[] = [
  {
    tone: FEATURE_TONES.BLUE,
    dotted: false,
    icon: PaperPlaneTilt,
    title: 'Welcome to the team',
    detail: 'Delivered to ada@example.com',
    caption: 'tone="blue"',
  },
  {
    tone: FEATURE_TONES.AMBER,
    dotted: true,
    icon: Layout,
    title: 'Order receipt',
    detail: 'A template with four blocks',
    caption: 'tone="amber" dotted',
  },
]

export const DESIGN_SYSTEM_TONES_VIEWS: DesignSystemTonesView[] = [
  {
    value: 'emails',
    label: 'Emails',
    icon: EnvelopeSimple,
    detail: 'Every message this workspace has sent.',
  },
  {
    value: 'metrics',
    label: 'Metrics',
    icon: ChartLine,
    detail: 'Delivered, opened and bounced, day by day.',
  },
  {
    value: 'domains',
    label: 'Domains',
    icon: Globe,
    detail: 'The domains this workspace sends from.',
  },
]

export const DESIGN_SYSTEM_TONES_VIEW_DEFAULT: string = 'emails'

export const DESIGN_SYSTEM_TONES_VIEWS_LABEL: string = 'Sample views'

export const DESIGN_SYSTEM_TONES_STEPS: StepListItem[] = [
  {
    id: 'domain',
    icon: Globe,
    title: 'Add a domain',
    description: 'Name the domain you send from. It gets DNS records of its own.',
  },
  {
    id: 'verify',
    icon: SealCheck,
    title: 'Verify it',
    description: 'Publish the records. Most domains verify within a few minutes.',
  },
  {
    id: 'key',
    icon: Key,
    title: 'Create a key',
    description: 'The key is shown once, so copy it when it is made.',
  },
  {
    id: 'send',
    icon: PaperPlaneTilt,
    title: 'Send an email',
    description: 'One request sends the message and returns its ID.',
  },
]

export const DESIGN_SYSTEM_TONES_STEP_DEFAULT: string = 'domain'

export const DESIGN_SYSTEM_TONES_STEP_MS: number = 4000

export const DESIGN_SYSTEM_TONES_STEPS_LABEL: string = 'Sample steps'

export const DESIGN_SYSTEM_TONES_STEPS_NOTE: string =
  'The list draws the line and nothing more. The screen that holds it opens the next step, as this card does on a timer.'

export const DESIGN_SYSTEM_TONES_STEPS_PLAY: string = 'Play'

export const DESIGN_SYSTEM_TONES_STEPS_PAUSE: string = 'Pause'

export const DESIGN_SYSTEM_TONES_STEPS_PLAYING_NOTE: string =
  'Playing. The line fills, then the next step opens.'

export const DESIGN_SYSTEM_TONES_STEPS_HELD_NOTE: string =
  'Not playing. The line is full and the step stays open.'

export const DESIGN_SYSTEM_TONES_STRIP_CARDS: DesignSystemTonesStripCard[] = [
  {
    id: 'signed',
    label: 'Signed',
    mark: ShieldCheck,
    text: 'Every message carries a DKIM signature from your own domain.',
    ticks: true,
  },
  {
    id: 'verified',
    label: 'Verified',
    figure: { icon: SealCheck, label: 'Domain', text: 'mail.example.com' },
    title: 'Four records, checked for you',
    tone: FEATURE_TONES.GREEN,
    text: 'Publish the DNS records once. The domain is checked until they match.',
    ticks: false,
  },
  {
    id: 'retried',
    label: 'Retried',
    mark: ArrowsClockwise,
    title: 'Deferred is not lost',
    text: 'A message that a server defers is tried again until it is taken.',
    ticks: true,
  },
]

export const DESIGN_SYSTEM_TONES_BANDS: DesignSystemTonesBand[] = [
  {
    tone: FEATURE_TONES.VIOLET,
    title: 'One API at every volume',
    text: 'The request you write on day one still works at a million sends.',
  },
  {
    tone: FEATURE_TONES.AMBER,
    title: 'Write it once',
    text: 'A template is written once and filled in for each recipient.',
  },
]

export const DESIGN_SYSTEM_TONES_CODES: string[] = ['404', '500', '503']
