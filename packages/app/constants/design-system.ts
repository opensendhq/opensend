import type {
  DesignSystemBadgeVariant,
  DesignSystemButtonSize,
  DesignSystemButtonVariant,
  DesignSystemElevation,
  DesignSystemFigure,
  DesignSystemFontFamily,
  DesignSystemGroup,
  DesignSystemGroupIds,
  DesignSystemIconContext,
  DesignSystemInputSize,
  DesignSystemKbdExample,
  DesignSystemNoticeExample,
  DesignSystemOption,
  DesignSystemProgressExample,
  DesignSystemRadius,
  DesignSystemPageIds,
  DesignSystemSegmentedSize,
  DesignSystemSpacingStep,
  DesignSystemStatusColor,
  DesignSystemSwatchGroup,
  DesignSystemTypeRule,
  DesignSystemTypeStyle,
} from '@/types/interfaces/design-system'
import {
  ChartLine,
  Code,
  EnvelopeSimple,
  Eye,
  GearSix,
  Globe,
  Key,
  SquaresFour,
  WebhooksLogo,
} from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { PROGRESS_TONES, SEGMENTED_TABS_SIZES, STATUS_TONES } from '@repo/ui/constants/ui'
import type { CommandMenuHint } from '@repo/ui/types/interfaces/shell'
import type { PageTabItem, SegmentedTabItem } from '@repo/ui/types/types/ui'

export const DESIGN_SYSTEM_ICON_CONTEXT: DesignSystemIconContext = {
  weight: 'regular',
  size: '1em',
}

export const DESIGN_SYSTEM_TITLE: string = 'Design system'

export const DESIGN_SYSTEM_LEDE: string = 'The tokens and components every screen uses.'

export const DESIGN_SYSTEM_VERSION: string = 'v0.1'

export const DESIGN_SYSTEM_PAGE_IDS: DesignSystemPageIds = {
  COLORS: 'colors',
  TYPOGRAPHY: 'typography',
  SHAPE: 'shape',
  BUTTONS: 'buttons',
  BADGES: 'badges',
  INPUTS: 'inputs',
  PICKERS: 'pickers',
  SELECTION: 'selection',
  TABS: 'tabs',
  MENUS: 'menus',
  FILTERS: 'filters',
  DIALOGS: 'dialogs',
  FEEDBACK: 'feedback',
  DATA: 'data',
  CODE: 'code',
  MEDIA: 'media',
  TEXT: 'text',
  CHARTS: 'charts',
  LAYOUT: 'layout',
  SHELL: 'shell',
  DASHBOARD: 'dashboard',
  SITE: 'site',
  TONES: 'tones',
  BRAND: 'brand',
  FLOW: 'flow',
  EMAIL_EDITOR: 'email-editor',
  INVENTORY: 'inventory',
}

export const DESIGN_SYSTEM_GROUP_IDS: DesignSystemGroupIds = {
  FOUNDATIONS: 'foundations',
  FORMS: 'forms',
  OVERLAYS: 'overlays',
  CONTENT: 'content',
  STRUCTURE: 'structure',
  SITE: 'site',
  REFERENCE: 'reference',
}

export const DESIGN_SYSTEM_GROUPS: DesignSystemGroup[] = [
  { id: DESIGN_SYSTEM_GROUP_IDS.FOUNDATIONS, title: 'Foundations' },
  { id: DESIGN_SYSTEM_GROUP_IDS.FORMS, title: 'Actions and forms' },
  { id: DESIGN_SYSTEM_GROUP_IDS.OVERLAYS, title: 'Navigation and overlays' },
  { id: DESIGN_SYSTEM_GROUP_IDS.CONTENT, title: 'Content' },
  { id: DESIGN_SYSTEM_GROUP_IDS.STRUCTURE, title: 'Structure' },
  { id: DESIGN_SYSTEM_GROUP_IDS.SITE, title: 'Site' },
  { id: DESIGN_SYSTEM_GROUP_IDS.REFERENCE, title: 'Reference' },
]

export const DESIGN_SYSTEM_IMPORT_PREFIX: string = '@repo/ui/components/'

export const DESIGN_SYSTEM_IMPORT_SAMPLE: string = `import { Button } from '@repo/ui/components/button'
import { DataTable } from '@repo/ui/components/data-table'
import { ShellPage } from '@repo/ui/components/shell/shell-page'

export function ApiKeysPage() {
  return (
    <ShellPage
      title="API keys"
      description="Keys that let your programs send."
      actions={<Button>Create key</Button>}
    >
      <DataTable items={keys} columns={KEY_COLUMNS} itemKey={keyId} empty={NO_KEYS} />
    </ShellPage>
  )
}`

export const DESIGN_SYSTEM_COMMAND_HOTKEY: string = 'mod+k'

export const DESIGN_SYSTEM_COMMAND_HINTS = (): CommandMenuHint[] => [
  {
    id: 'move',
    keys: ['up', 'down'],
    label: m['dashboard.designSystem.commandHints.move.label'](),
  },
  { id: 'open', keys: ['enter'], label: m['dashboard.designSystem.commandHints.open.label']() },
  { id: 'close', keys: ['esc'], label: m['dashboard.designSystem.commandHints.close.label']() },
]

export const DESIGN_SYSTEM_SHELL_CLASS: string = 'h-dvh w-full min-w-0 flex-1 text-sm'

export const DESIGN_SYSTEM_EXAMPLE_BODY_CLASS: string =
  'flex flex-wrap items-center gap-3 p-6 *:min-w-0 *:max-w-full'

export const DESIGN_SYSTEM_GRAY_SCALE: DesignSystemSwatchGroup = {
  title: 'Gray',
  note: 'Twelve steps. 1 and 2 are backgrounds, 3 to 5 are fills, 6 to 8 are borders, 9 and 10 are solid, 11 and 12 are text.',
  swatches: [
    { name: '1', variable: '--gray-1', utility: 'gray-1' },
    { name: '2', variable: '--gray-2', utility: 'gray-2' },
    { name: '3', variable: '--gray-3', utility: 'gray-3' },
    { name: '4', variable: '--gray-4', utility: 'gray-4' },
    { name: '5', variable: '--gray-5', utility: 'gray-5' },
    { name: '6', variable: '--gray-6', utility: 'gray-6' },
    { name: '7', variable: '--gray-7', utility: 'gray-7' },
    { name: '8', variable: '--gray-8', utility: 'gray-8' },
    { name: '9', variable: '--gray-9', utility: 'gray-9' },
    { name: '10', variable: '--gray-10', utility: 'gray-10' },
    { name: '11', variable: '--gray-11', utility: 'gray-11' },
    { name: '12', variable: '--gray-12', utility: 'gray-12' },
  ],
}

export const DESIGN_SYSTEM_GRAY_ALPHA_SCALE: DesignSystemSwatchGroup = {
  title: 'Gray alpha',
  note: 'The same ramp as transparency over any surface. Hover fills and hairlines use these, so they hold on a card as well as on the page.',
  swatches: [
    { name: 'a2', variable: '--gray-a2', utility: 'gray-a2' },
    { name: 'a3', variable: '--gray-a3', utility: 'gray-a3' },
    { name: 'a4', variable: '--gray-a4', utility: 'gray-a4' },
    { name: 'a5', variable: '--gray-a5', utility: 'gray-a5' },
    { name: 'a6', variable: '--gray-a6', utility: 'gray-a6' },
    { name: 'a7', variable: '--gray-a7', utility: 'gray-a7' },
    { name: 'a8', variable: '--gray-a8', utility: 'gray-a8' },
  ],
}

export const DESIGN_SYSTEM_SEMANTIC_COLORS: DesignSystemSwatchGroup = {
  title: 'Semantic',
  note: 'What components read. A screen names a role, never a step of the scale.',
  swatches: [
    { name: 'Background', variable: '--background', utility: 'background' },
    { name: 'Card', variable: '--card', utility: 'card' },
    { name: 'Popover', variable: '--popover', utility: 'popover' },
    { name: 'Secondary', variable: '--secondary', utility: 'secondary' },
    { name: 'Muted', variable: '--muted', utility: 'muted' },
    { name: 'Accent', variable: '--accent', utility: 'accent' },
    { name: 'Border', variable: '--border', utility: 'border' },
    { name: 'Input', variable: '--input', utility: 'input' },
    { name: 'Ring', variable: '--ring', utility: 'ring' },
    { name: 'Muted foreground', variable: '--muted-foreground', utility: 'muted-foreground' },
    { name: 'Foreground', variable: '--foreground', utility: 'foreground' },
    { name: 'Primary', variable: '--primary', utility: 'primary' },
  ],
}

export const DESIGN_SYSTEM_CHART_COLORS: DesignSystemSwatchGroup = {
  title: 'Chart',
  note: 'Five series colours, in the order a chart assigns them.',
  swatches: [
    { name: '1', variable: '--chart-1', utility: 'chart-1' },
    { name: '2', variable: '--chart-2', utility: 'chart-2' },
    { name: '3', variable: '--chart-3', utility: 'chart-3' },
    { name: '4', variable: '--chart-4', utility: 'chart-4' },
    { name: '5', variable: '--chart-5', utility: 'chart-5' },
  ],
}

export const DESIGN_SYSTEM_STATUS_COLORS: DesignSystemStatusColor[] = [
  {
    name: 'Success',
    usage: 'Delivered, verified, healthy',
    surfaceClass: 'border-success-border bg-success-surface text-success-text',
    dotClass: 'bg-success',
  },
  {
    name: 'Warning',
    usage: 'Pending, delayed, needs a look',
    surfaceClass: 'border-warning-border bg-warning-surface text-warning-text',
    dotClass: 'bg-warning',
  },
  {
    name: 'Danger',
    usage: 'Bounced, failed, destructive',
    surfaceClass: 'border-danger-border bg-danger-surface text-danger-text',
    dotClass: 'bg-danger',
  },
  {
    name: 'Info',
    usage: 'Opened, clicked, neutral news',
    surfaceClass: 'border-info-border bg-info-surface text-info-text',
    dotClass: 'bg-info',
  },
]

export const DESIGN_SYSTEM_FONT_FAMILIES: DesignSystemFontFamily[] = [
  {
    name: 'Sans',
    role: 'Every label, heading and paragraph, in Geist.',
    className: 'font-sans',
    sample: 'Aa Bb Cc 0123456789',
  },
  {
    name: 'Geist Mono',
    role: 'Code, keys, IDs and tabular figures.',
    className: 'font-mono',
    sample: 'Aa Bb Cc 0123456789',
  },
]

export const DESIGN_SYSTEM_TYPE_STYLES: DesignSystemTypeStyle[] = [
  {
    name: 'Display',
    spec: '52 / 56, semibold, -0.04em',
    className: 'text-[52px] leading-[56px] font-semibold tracking-[-0.04em]',
    sample: 'Email for builders',
  },
  {
    name: 'Page title',
    spec: '26 / 32, semibold, -0.02em',
    className: 'text-[26px] leading-8 font-semibold tracking-[-0.02em]',
    sample: 'Domains and addresses',
  },
  {
    name: 'Heading',
    spec: '16 / 24, medium',
    className: 'text-base font-medium',
    sample: 'Add a sending domain',
  },
  {
    name: 'Body',
    spec: '14 / 20, regular',
    className: 'text-sm',
    sample: 'Every send is signed, tracked and stored, so a reply lands in the right thread.',
  },
  {
    name: 'Control',
    spec: '14 / 20, medium',
    className: 'text-sm font-medium',
    sample: 'Send email',
  },
  {
    name: 'Supporting',
    spec: '13 / 20, regular, muted',
    className: 'text-muted-foreground text-support leading-5',
    sample: 'Records usually verify within a few minutes.',
  },
  {
    name: 'Label',
    spec: '12 / 16, medium, sentence case',
    className: 'text-muted-foreground text-xs font-medium',
    sample: 'Sending status',
  },
  {
    name: 'Caption',
    spec: '12 / 16, regular, muted',
    className: 'text-muted-foreground text-xs',
    sample: 'Last checked 2 minutes ago',
  },
  {
    name: 'Code',
    spec: '13 / 20, mono',
    className: 'font-mono text-support leading-5',
    sample: 'curl -X POST /emails -H "Authorization: Bearer key_123"',
  },
]

export const DESIGN_SYSTEM_TYPE_RULES: DesignSystemTypeRule[] = [
  {
    id: 'size',
    title: 'Fourteen for what is read or clicked',
    detail:
      'Rows, buttons, fields, tabs and menus are 14px. Supporting text is 13px, labels and captions 12px. Nothing is smaller than 11px.',
  },
  {
    id: 'spacing',
    title: 'Loosen the small sizes',
    detail:
      'Geist is drawn for screens, so running text keeps its own spacing. Titles tighten, by 2% to 4%.',
  },
  {
    id: 'case',
    title: 'Sentence case, never small capitals',
    detail:
      'A label is 12px medium in sentence case. Small capitals at 11px are the hardest text on a page to read.',
  },
  {
    id: 'leading',
    title: 'Line height follows the size',
    detail:
      'A 20px line for 14px and 13px text, 16px for captions, 32px for a page title. A paragraph never inherits a looser line.',
  },
  {
    id: 'contrast',
    title: 'Grey text still has contrast',
    detail:
      'Secondary text keeps at least 6 to 1 against its ground in light and in dark. Colour alone never carries a meaning.',
  },
  {
    id: 'figures',
    title: 'Numbers line up',
    detail: 'Figures in tables and meters are tabular. Keys, IDs and code are set in the mono.',
  },
]

export const DESIGN_SYSTEM_RADII: DesignSystemRadius[] = [
  { name: 'Small', utility: 'rounded-sm', value: '4px', className: 'rounded-sm' },
  { name: 'Medium', utility: 'rounded-md', value: '6px', className: 'rounded-md' },
  { name: 'Control', utility: 'rounded-control', value: '8px', className: 'rounded-control' },
  { name: 'Surface', utility: 'rounded-surface', value: '12px', className: 'rounded-surface' },
  { name: 'Large surface', utility: 'rounded-2xl', value: '16px', className: 'rounded-2xl' },
  { name: 'Full', utility: 'rounded-full', value: '9999px', className: 'rounded-full' },
]

export const DESIGN_SYSTEM_ELEVATIONS: DesignSystemElevation[] = [
  {
    name: 'Flat',
    utility: 'border',
    usage: 'Cards and panels. A hairline does the work.',
    className: 'bg-card border',
  },
  {
    name: 'Raised',
    utility: 'shadow-raised',
    usage: 'Controls that sit above their row.',
    className: 'bg-card shadow-raised border',
  },
  {
    name: 'Overlay',
    utility: 'shadow-overlay',
    usage: 'Menus, popovers and dialogs.',
    className: 'bg-popover shadow-overlay border',
  },
]

export const DESIGN_SYSTEM_SPACING: DesignSystemSpacingStep[] = [
  { utility: '1', pixels: 4, className: 'w-1' },
  { utility: '2', pixels: 8, className: 'w-2' },
  { utility: '3', pixels: 12, className: 'w-3' },
  { utility: '4', pixels: 16, className: 'w-4' },
  { utility: '6', pixels: 24, className: 'w-6' },
  { utility: '8', pixels: 32, className: 'w-8' },
  { utility: '12', pixels: 48, className: 'w-12' },
  { utility: '16', pixels: 64, className: 'w-16' },
  { utility: '24', pixels: 96, className: 'w-24' },
]

export const DESIGN_SYSTEM_BUTTON_VARIANTS: DesignSystemButtonVariant[] = [
  { variant: 'default', label: 'Primary' },
  { variant: 'secondary', label: 'Secondary' },
  { variant: 'outline', label: 'Outline' },
  { variant: 'frame', label: 'Frame' },
  { variant: 'ghost', label: 'Ghost' },
  { variant: 'quiet', label: 'Quiet' },
  { variant: 'link', label: 'Link' },
  { variant: 'destructive', label: 'Destructive' },
  { variant: 'destructiveOutline', label: 'Destructive outline' },
]

export const DESIGN_SYSTEM_BUTTON_SIZES: DesignSystemButtonSize[] = [
  { size: 'tiny', label: 'Tiny' },
  { size: 'sm', label: 'Small' },
  { size: 'md', label: 'Medium' },
  { size: 'lg', label: 'Large' },
]

export const DESIGN_SYSTEM_ICON_BUTTON_SIZES: DesignSystemButtonSize[] = [
  { size: 'iconTiny', label: 'Tiny' },
  { size: 'iconCompact', label: 'Compact' },
  { size: 'icon', label: 'Default' },
]

export const DESIGN_SYSTEM_STATUS_BADGES: DesignSystemBadgeVariant[] = [
  { variant: 'success', label: 'Delivered' },
  { variant: 'info', label: 'Opened' },
  { variant: 'warning', label: 'Delayed' },
  { variant: 'danger', label: 'Bounced' },
  { variant: 'neutral', label: 'Queued' },
]

export const DESIGN_SYSTEM_OUTLINE_BADGES: DesignSystemBadgeVariant[] = [
  { variant: 'default', label: 'Default' },
  { variant: 'secondary', label: 'Secondary' },
  { variant: 'outlineGood', label: 'Verified' },
  { variant: 'outlineWarn', label: 'Pending' },
  { variant: 'outlineBad', label: 'Failed' },
  { variant: 'outlineMuted', label: 'Paused' },
]

export const DESIGN_SYSTEM_CATEGORY_BADGES: DesignSystemBadgeVariant[] = [
  { variant: 'important', label: 'Important' },
  { variant: 'personal', label: 'Personal' },
  { variant: 'updates', label: 'Updates' },
  { variant: 'promotions', label: 'Promotions' },
  { variant: 'social', label: 'Social' },
  { variant: 'forums', label: 'Forums' },
  { variant: 'notes', label: 'Notes' },
  { variant: 'starred', label: 'Starred' },
]

export const DESIGN_SYSTEM_METHODS: string[] = ['GET', 'POST', 'PATCH', 'PUT', 'DELETE']

export const DESIGN_SYSTEM_SCOPES: string[] = ['emails:send', 'domains:read', 'webhooks:write']

export const DESIGN_SYSTEM_KBD_EXAMPLES: DesignSystemKbdExample[] = [
  { keys: ['mod', 'k'], label: 'Open search' },
  { keys: ['shift', 'enter'], label: 'Send later' },
  { keys: ['g', 'i'], label: 'Go to inbox' },
  { keys: '/', label: 'Focus the filter' },
  { keys: 'esc', label: 'Close' },
]

export const DESIGN_SYSTEM_INPUT_SIZES: DesignSystemInputSize[] = [
  { size: 'sm', label: 'Small, 32' },
  { size: 'md', label: 'Medium, 36' },
  { size: 'lg', label: 'Large, 44' },
]

export const DESIGN_SYSTEM_UNITS: string[] = ['px', 'rem', '%']

export const DESIGN_SYSTEM_SAMPLE_KEY: string = 'key_live_8f2c41d09b7e45a1'

export const DESIGN_SYSTEM_SAMPLE_WORKSPACE_ID: string = 'ws_7fa0613c28231f46'

export const DESIGN_SYSTEM_SAMPLE_TOTP_URI: string =
  'otpauth://totp/Example:ada%40example.com?secret=JBSWY3DPEHPK3PXP&issuer=Example&algorithm=SHA1&digits=6&period=30'

export const DESIGN_SYSTEM_SAMPLE_TOTP_SECRET: string = 'JBSWY3DPEHPK3PXP'

export const DESIGN_SYSTEM_SAMPLE_RECORD: string = 'v=spf1 include:send.example.com ~all'

export const DESIGN_SYSTEM_SLIDER_DEFAULT: number[] = [40]

export const DESIGN_SYSTEM_REGIONS: DesignSystemOption[] = [
  { value: 'us-east-1', label: 'North Virginia', description: 'us-east-1' },
  { value: 'eu-west-1', label: 'Ireland', description: 'eu-west-1' },
  { value: 'ap-northeast-1', label: 'Tokyo', description: 'ap-northeast-1' },
  { value: 'sa-east-1', label: 'Sao Paulo', description: 'sa-east-1' },
]

export const DESIGN_SYSTEM_DEFAULT_REGION: string = 'us-east-1'

export const DESIGN_SYSTEM_FREQUENCIES: DesignSystemOption[] = [
  { value: 'instant', label: 'Instant', description: 'One email for every event.' },
  { value: 'daily', label: 'Daily digest', description: 'One summary each morning.' },
  { value: 'never', label: 'Never', description: 'Nothing leaves the dashboard.' },
]

export const DESIGN_SYSTEM_DEFAULT_FREQUENCY: string = 'daily'

export const DESIGN_SYSTEM_DEFAULT_ALIGNMENT: string = 'left'

export const DESIGN_SYSTEM_DEFAULT_FORMATS: string[] = ['bold']

export const DESIGN_SYSTEM_DEFAULT_TAGS: string[] = ['delivered', 'opened']

export const DESIGN_SYSTEM_TAB_DEFAULT: string = 'overview'

export const DESIGN_SYSTEM_SEGMENTED_ITEMS: SegmentedTabItem[] = [
  { value: 'overview', label: 'Overview', icon: SquaresFour },
  { value: 'emails', label: 'Emails', icon: EnvelopeSimple },
  { value: 'metrics', label: 'Metrics', icon: ChartLine },
  { value: 'settings', label: 'Settings', icon: GearSix },
]

export const DESIGN_SYSTEM_VIEW_ITEMS: SegmentedTabItem[] = [
  { value: 'preview', label: 'Preview', icon: Eye },
  { value: 'code', label: 'Code', icon: Code },
]

export const DESIGN_SYSTEM_VIEW_DEFAULT: string = 'preview'

export const DESIGN_SYSTEM_SEGMENTED_SIZES: DesignSystemSegmentedSize[] = [
  { size: SEGMENTED_TABS_SIZES.COMPACT, label: 'Compact, 28' },
  { size: SEGMENTED_TABS_SIZES.PANEL, label: 'Panel, 32' },
  { size: SEGMENTED_TABS_SIZES.TOOLBAR, label: 'Toolbar, 36' },
  { size: SEGMENTED_TABS_SIZES.DEFAULT, label: 'Default, 40' },
  { size: SEGMENTED_TABS_SIZES.LARGE, label: 'Large, 44' },
]

export const DESIGN_SYSTEM_PAGE_TAB_ITEMS: PageTabItem[] = [
  { value: 'overview', label: 'Overview', icon: SquaresFour },
  { value: 'domains', label: 'Domains', icon: Globe },
  { value: 'keys', label: 'API keys', icon: Key },
  { value: 'webhooks', label: 'Webhooks', icon: WebhooksLogo },
  { value: 'settings', label: 'Settings', icon: GearSix, disabled: true },
]

export const DESIGN_SYSTEM_PAGINATION_TOTAL: number = 1284

export const DESIGN_SYSTEM_CONFIRM_WORD: string = 'mail.example.com'

export const DESIGN_SYSTEM_TOAST_DELAY_MS: number = 1600

export const DESIGN_SYSTEM_NOTICES: DesignSystemNoticeExample[] = [
  { tone: STATUS_TONES.MUTED, text: 'This domain has no sending history yet.' },
  { tone: STATUS_TONES.GOOD, text: 'All four DNS records are verified.' },
  { tone: STATUS_TONES.WARN, text: 'DKIM is still propagating. This can take up to an hour.' },
  {
    tone: STATUS_TONES.BAD,
    text: 'The MX record points somewhere else, so replies will not arrive.',
  },
]

export const DESIGN_SYSTEM_PROGRESS: DesignSystemProgressExample[] = [
  { label: 'Sends this month', value: 32, tone: PROGRESS_TONES.DEFAULT },
  { label: 'Delivered', value: 96, tone: PROGRESS_TONES.SUCCESS },
  { label: 'Storage', value: 78, tone: PROGRESS_TONES.WARN },
  { label: 'Bounce budget', value: 100, tone: PROGRESS_TONES.ERROR },
]

export const DESIGN_SYSTEM_FIGURES: DesignSystemFigure[] = [
  { id: 'emails', before: '20,000', after: '500,000' },
  { id: 'price', before: '$20', after: '$200' },
  { id: 'delivered', before: '98.4%', after: '99.7%' },
  { id: 'storage', before: '512 MB', after: '1.5 GB' },
]

export const DESIGN_SYSTEM_FIGURE_LINE: DesignSystemFigure = {
  id: 'line',
  before: 'Stops at 20,000 emails a month.',
  after: 'Covers 500,000 emails a month.',
}
