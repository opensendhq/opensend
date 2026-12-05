import type {
  DashboardDesignBackgroundDefaults,
  DashboardDesignBorder,
  DashboardDesignBorderProperties,
  DashboardDesignBorderStyles,
  DashboardDesignBoxProperties,
  DashboardDesignFieldControls,
  DashboardDesignInspectorField,
  DashboardDesignInspectorSections,
  DashboardDesignOption,
  DashboardDesignTextAligns,
  DashboardDesignTextDecorations,
  DashboardDesignTextTransforms,
} from '@/types/interfaces/dashboard-design-panels'
import type {
  DashboardDesignBorderStyle,
  DashboardDesignFieldName,
  DashboardDesignInspectorSection,
  DashboardDesignTextAlign,
  DashboardDesignTextDecoration,
  DashboardDesignTextTransform,
} from '@/types/types/dashboard-design-panels'
import {
  TextAlignCenter,
  TextAlignJustify,
  TextAlignLeft,
  TextAlignRight,
  TextStrikethrough,
  TextUnderline,
} from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'
import {
  DASHBOARD_DESIGN_ALIGNS,
  DASHBOARD_DESIGN_ALT_MAX,
  DASHBOARD_DESIGN_CODE_LANGUAGES,
  DASHBOARD_DESIGN_CODE_THEME,
  DASHBOARD_DESIGN_CODE_THEMES,
  DASHBOARD_DESIGN_HEADINGS,
  DASHBOARD_DESIGN_KINDS,
  DASHBOARD_DESIGN_LENGTH_MAX,
  DASHBOARD_DESIGN_TARGETS,
  DASHBOARD_DESIGN_URL_MAX,
  DASHBOARD_DESIGN_VALIGNS,
} from '@repo/api/constants/dashboard-design'
import { valuesOf } from '@repo/api/constants/sets'
import type {
  DashboardDesignAlign,
  DashboardDesignCodeLanguage,
  DashboardDesignCodeTheme,
  DashboardDesignKind,
} from '@repo/api/types/types/dashboard-design'
import { FIELD_VALUE_KINDS } from '@repo/ui/constants/template-validation'
import type { FieldValueRule } from '@repo/ui/types/interfaces/templates'

export const DASHBOARD_DESIGN_UNSET: string = '__unset__'

export const DASHBOARD_DESIGN_DEFAULT_LABEL: string = 'Default'

export const DASHBOARD_DESIGN_FIELD_CONTROLS: DashboardDesignFieldControls = {
  TEXT: 'text',
  SELECT: 'select',
  SWITCH: 'switch',
}

export const DASHBOARD_DESIGN_ADDRESS_HINT: string =
  'A full address, or one variable alone. A variable filled with anything but a full http, https, mailto, tel or cid address is sent as #.'

export const DASHBOARD_DESIGN_ADDRESS_EMPTY: string = 'This cannot be empty.'

export const DASHBOARD_DESIGN_ADDRESS_PART: string =
  'A variable has to be the whole address, like {{URL}}, not a part of it.'

export const DASHBOARD_DESIGN_ADDRESS_FULL: string = 'Use a full address, like https://example.com.'

export const DASHBOARD_DESIGN_ADDRESS_SCHEME: string =
  'An address starts with http, https, mailto, tel or cid.'

export const DASHBOARD_DESIGN_ADDRESS_LONG: string = `Keep this to ${DASHBOARD_DESIGN_URL_MAX} characters.`

export const DASHBOARD_DESIGN_COLOUR_PROBLEM: string =
  'Use a hex colour like #1a1a1a, an rgb() colour with commas, or a colour name.'

export const DASHBOARD_DESIGN_CODE_LANGUAGE_LABELS: Record<DashboardDesignCodeLanguage, string> = {
  [DASHBOARD_DESIGN_CODE_LANGUAGES.TEXT]: 'Plain text',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.BASH]: 'Bash',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.C]: 'C',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.CPP]: 'C++',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.CSHARP]: 'C#',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.CSS]: 'CSS',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.DIFF]: 'Diff',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.GO]: 'Go',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.GRAPHQL]: 'GraphQL',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.HTML]: 'HTML',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.HTTP]: 'HTTP',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.JAVA]: 'Java',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.JAVASCRIPT]: 'JavaScript',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.JSON]: 'JSON',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.JSX]: 'JSX',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.KOTLIN]: 'Kotlin',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.MARKDOWN]: 'Markdown',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.PHP]: 'PHP',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.PYTHON]: 'Python',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.RUBY]: 'Ruby',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.RUST]: 'Rust',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.SQL]: 'SQL',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.SWIFT]: 'Swift',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.TOML]: 'TOML',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.TSX]: 'TSX',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.TYPESCRIPT]: 'TypeScript',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.XML]: 'XML',
  [DASHBOARD_DESIGN_CODE_LANGUAGES.YAML]: 'YAML',
}

export const DASHBOARD_DESIGN_CODE_THEME_LABELS: Record<DashboardDesignCodeTheme, string> = {
  [DASHBOARD_DESIGN_CODE_THEMES.ONE_DARK]: 'One Dark',
  [DASHBOARD_DESIGN_CODE_THEMES.ONE_LIGHT]: 'One Light',
  [DASHBOARD_DESIGN_CODE_THEMES.DRACULA]: 'Dracula',
  [DASHBOARD_DESIGN_CODE_THEMES.NORD]: 'Nord',
  [DASHBOARD_DESIGN_CODE_THEMES.VSC_DARK_PLUS]: 'VS Code Dark+',
  [DASHBOARD_DESIGN_CODE_THEMES.VS]: 'Visual Studio',
  [DASHBOARD_DESIGN_CODE_THEMES.GHCOLORS]: 'GitHub',
  [DASHBOARD_DESIGN_CODE_THEMES.MATERIAL_LIGHT]: 'Material Light',
}

export const DASHBOARD_DESIGN_FIELD_DETAILS: Partial<
  Record<DashboardDesignFieldName, DashboardDesignInspectorField>
> = {
  href: {
    label: 'Link address',
    control: DASHBOARD_DESIGN_FIELD_CONTROLS.TEXT,
    placeholder: 'https://example.com',
    hint: DASHBOARD_DESIGN_ADDRESS_HINT,
    address: true,
    wide: true,
  },
  target: {
    label: 'Opens in',
    control: DASHBOARD_DESIGN_FIELD_CONTROLS.SELECT,
    options: [
      { value: '', label: DASHBOARD_DESIGN_DEFAULT_LABEL },
      { value: DASHBOARD_DESIGN_TARGETS.BLANK, label: 'A new tab' },
      { value: DASHBOARD_DESIGN_TARGETS.SELF, label: 'The same tab' },
    ],
  },
  src: {
    label: 'Image address',
    control: DASHBOARD_DESIGN_FIELD_CONTROLS.TEXT,
    placeholder: 'https://cdn.example.com/logo.png',
    hint: DASHBOARD_DESIGN_ADDRESS_HINT,
    address: true,
    wide: true,
  },
  alt: {
    label: 'Alt text',
    control: DASHBOARD_DESIGN_FIELD_CONTROLS.TEXT,
    hint: 'Read aloud, and shown when images are off.',
    wide: true,
  },
  width: {
    label: 'Width',
    control: DASHBOARD_DESIGN_FIELD_CONTROLS.TEXT,
    placeholder: '120',
  },
  height: {
    label: 'Height',
    control: DASHBOARD_DESIGN_FIELD_CONTROLS.TEXT,
    placeholder: '40',
  },
  valign: {
    label: 'Vertical align',
    control: DASHBOARD_DESIGN_FIELD_CONTROLS.SELECT,
    options: [
      { value: '', label: DASHBOARD_DESIGN_DEFAULT_LABEL },
      { value: DASHBOARD_DESIGN_VALIGNS.TOP, label: 'Top' },
      { value: DASHBOARD_DESIGN_VALIGNS.MIDDLE, label: 'Middle' },
      { value: DASHBOARD_DESIGN_VALIGNS.BOTTOM, label: 'Bottom' },
    ],
  },
  as: {
    label: 'Level',
    control: DASHBOARD_DESIGN_FIELD_CONTROLS.SELECT,
    options: [
      { value: '', label: 'Default (h1)' },
      ...valuesOf(DASHBOARD_DESIGN_HEADINGS).map((value) => ({ value, label: value })),
    ],
  },
  language: {
    label: 'Language',
    control: DASHBOARD_DESIGN_FIELD_CONTROLS.SELECT,
    options: valuesOf(DASHBOARD_DESIGN_CODE_LANGUAGES).map((value) => ({
      value: value === DASHBOARD_DESIGN_CODE_LANGUAGES.TEXT ? '' : value,
      label: DASHBOARD_DESIGN_CODE_LANGUAGE_LABELS[value],
    })),
  },
  theme: {
    label: 'Theme',
    control: DASHBOARD_DESIGN_FIELD_CONTROLS.SELECT,
    options: valuesOf(DASHBOARD_DESIGN_CODE_THEMES).map((value) => ({
      value: value === DASHBOARD_DESIGN_CODE_THEME ? '' : value,
      label: DASHBOARD_DESIGN_CODE_THEME_LABELS[value],
    })),
  },
  lineNumbers: {
    label: 'Line numbers',
    control: DASHBOARD_DESIGN_FIELD_CONTROLS.SWITCH,
  },
}

export const DASHBOARD_DESIGN_FIELD_PLACEHOLDERS: Partial<
  Record<DashboardDesignKind, Partial<Record<DashboardDesignFieldName, string>>>
> = {
  [DASHBOARD_DESIGN_KINDS.COLUMN]: { width: '50%' },
}

export const DASHBOARD_DESIGN_FIELD_RULES: Partial<Record<DashboardDesignFieldName, FieldValueRule>> =
  {
    alt: { kind: FIELD_VALUE_KINDS.TEXT, max: DASHBOARD_DESIGN_ALT_MAX },
    width: { kind: FIELD_VALUE_KINDS.SIZE, max: DASHBOARD_DESIGN_LENGTH_MAX },
    height: { kind: FIELD_VALUE_KINDS.SIZE, max: DASHBOARD_DESIGN_LENGTH_MAX },
  }

export const DASHBOARD_DESIGN_ALIGN_KINDS: DashboardDesignKind[] = [
  DASHBOARD_DESIGN_KINDS.SECTION,
  DASHBOARD_DESIGN_KINDS.ROW,
  DASHBOARD_DESIGN_KINDS.COLUMN,
  DASHBOARD_DESIGN_KINDS.CONTAINER,
  DASHBOARD_DESIGN_KINDS.TEXT,
  DASHBOARD_DESIGN_KINDS.HEADING,
  DASHBOARD_DESIGN_KINDS.IMG,
]

export const DASHBOARD_DESIGN_ALIGN_LABELS: Record<DashboardDesignAlign, string> = {
  [DASHBOARD_DESIGN_ALIGNS.LEFT]: 'Left',
  [DASHBOARD_DESIGN_ALIGNS.CENTER]: 'Centre',
  [DASHBOARD_DESIGN_ALIGNS.RIGHT]: 'Right',
}

export const DASHBOARD_DESIGN_ALIGN_ICONS: Record<DashboardDesignAlign, Icon> = {
  [DASHBOARD_DESIGN_ALIGNS.LEFT]: TextAlignLeft,
  [DASHBOARD_DESIGN_ALIGNS.CENTER]: TextAlignCenter,
  [DASHBOARD_DESIGN_ALIGNS.RIGHT]: TextAlignRight,
}

export const DASHBOARD_DESIGN_INSPECTOR_SECTIONS: DashboardDesignInspectorSections = {
  SPACING: 'spacing',
  SIZE: 'size',
  TYPOGRAPHY: 'typography',
  BACKGROUND: 'background',
  BORDER: 'border',
}

export const DASHBOARD_DESIGN_BOX_SECTIONS: DashboardDesignInspectorSection[] = [
  DASHBOARD_DESIGN_INSPECTOR_SECTIONS.TYPOGRAPHY,
  DASHBOARD_DESIGN_INSPECTOR_SECTIONS.SPACING,
  DASHBOARD_DESIGN_INSPECTOR_SECTIONS.SIZE,
  DASHBOARD_DESIGN_INSPECTOR_SECTIONS.BACKGROUND,
  DASHBOARD_DESIGN_INSPECTOR_SECTIONS.BORDER,
]

export const DASHBOARD_DESIGN_MEDIA_SECTIONS: DashboardDesignInspectorSection[] = [
  DASHBOARD_DESIGN_INSPECTOR_SECTIONS.SPACING,
  DASHBOARD_DESIGN_INSPECTOR_SECTIONS.SIZE,
  DASHBOARD_DESIGN_INSPECTOR_SECTIONS.BORDER,
]

export const DASHBOARD_DESIGN_KIND_SECTIONS: Record<
  DashboardDesignKind,
  DashboardDesignInspectorSection[]
> = {
  [DASHBOARD_DESIGN_KINDS.SECTION]: DASHBOARD_DESIGN_BOX_SECTIONS,
  [DASHBOARD_DESIGN_KINDS.ROW]: DASHBOARD_DESIGN_BOX_SECTIONS,
  [DASHBOARD_DESIGN_KINDS.COLUMN]: DASHBOARD_DESIGN_BOX_SECTIONS,
  [DASHBOARD_DESIGN_KINDS.CONTAINER]: DASHBOARD_DESIGN_BOX_SECTIONS,
  [DASHBOARD_DESIGN_KINDS.TEXT]: DASHBOARD_DESIGN_BOX_SECTIONS,
  [DASHBOARD_DESIGN_KINDS.HEADING]: DASHBOARD_DESIGN_BOX_SECTIONS,
  [DASHBOARD_DESIGN_KINDS.BUTTON]: DASHBOARD_DESIGN_BOX_SECTIONS,
  [DASHBOARD_DESIGN_KINDS.LINK]: DASHBOARD_DESIGN_BOX_SECTIONS,
  [DASHBOARD_DESIGN_KINDS.IMG]: DASHBOARD_DESIGN_MEDIA_SECTIONS,
  [DASHBOARD_DESIGN_KINDS.HR]: DASHBOARD_DESIGN_MEDIA_SECTIONS,
  [DASHBOARD_DESIGN_KINDS.MARKDOWN]: DASHBOARD_DESIGN_BOX_SECTIONS,
  [DASHBOARD_DESIGN_KINDS.CODE_BLOCK]: DASHBOARD_DESIGN_BOX_SECTIONS,
  [DASHBOARD_DESIGN_KINDS.CODE_INLINE]: DASHBOARD_DESIGN_BOX_SECTIONS,
  [DASHBOARD_DESIGN_KINDS.HTML]: DASHBOARD_DESIGN_BOX_SECTIONS,
}

export const DASHBOARD_DESIGN_MARGINLESS_KINDS: DashboardDesignKind[] = [
  DASHBOARD_DESIGN_KINDS.COLUMN,
]

export const DASHBOARD_DESIGN_LINE_KINDS: DashboardDesignKind[] = [DASHBOARD_DESIGN_KINDS.HR]

export const DASHBOARD_DESIGN_BOX_PROPERTIES: DashboardDesignBoxProperties = {
  PADDING: 'padding',
  MARGIN: 'margin',
}

export const DASHBOARD_DESIGN_BOX_SUFFIXES: string[] = ['Top', 'Right', 'Bottom', 'Left']

export const DASHBOARD_DESIGN_BOX_SHORTHAND: RegExp =
  /^(?:(?:-?[\d.]+(?:px|pt|em|rem|%)?|auto)\s+){0,3}(?:-?[\d.]+(?:px|pt|em|rem|%)?|auto)$/i

export const DASHBOARD_DESIGN_BOX_ZERO: string = '0'

export const DASHBOARD_DESIGN_PIXELS: string = 'px'

export const DASHBOARD_DESIGN_BORDER_PROPERTIES: DashboardDesignBorderProperties = {
  BORDER: 'border',
  BORDER_TOP: 'borderTop',
}

export const DASHBOARD_DESIGN_BORDER_STYLES: DashboardDesignBorderStyles = {
  SOLID: 'solid',
  DASHED: 'dashed',
  DOTTED: 'dotted',
  DOUBLE: 'double',
}

export const DASHBOARD_DESIGN_BORDER_STYLE_LABELS: Record<DashboardDesignBorderStyle, string> = {
  [DASHBOARD_DESIGN_BORDER_STYLES.SOLID]: 'Solid',
  [DASHBOARD_DESIGN_BORDER_STYLES.DASHED]: 'Dashed',
  [DASHBOARD_DESIGN_BORDER_STYLES.DOTTED]: 'Dotted',
  [DASHBOARD_DESIGN_BORDER_STYLES.DOUBLE]: 'Double',
}

export const DASHBOARD_DESIGN_BORDER_NONE: string = 'none'

export const DASHBOARD_DESIGN_BORDER_NONE_LABEL: string = 'None'

export const DASHBOARD_DESIGN_BORDER_SHORTHAND: RegExp =
  /^([\d.]+)px\s+(solid|dashed|dotted|double)\s+(.+)$/i

export const DASHBOARD_DESIGN_BORDER: DashboardDesignBorder = {
  width: '1px',
  style: DASHBOARD_DESIGN_BORDER_STYLES.SOLID,
  colour: '#d4d4d4',
}

export const DASHBOARD_DESIGN_TEXT_ALIGNS: DashboardDesignTextAligns = {
  LEFT: 'left',
  CENTER: 'center',
  RIGHT: 'right',
  JUSTIFY: 'justify',
}

export const DASHBOARD_DESIGN_TEXT_ALIGN_LABELS: Record<DashboardDesignTextAlign, string> = {
  [DASHBOARD_DESIGN_TEXT_ALIGNS.LEFT]: 'Left',
  [DASHBOARD_DESIGN_TEXT_ALIGNS.CENTER]: 'Centre',
  [DASHBOARD_DESIGN_TEXT_ALIGNS.RIGHT]: 'Right',
  [DASHBOARD_DESIGN_TEXT_ALIGNS.JUSTIFY]: 'Justify',
}

export const DASHBOARD_DESIGN_TEXT_ALIGN_ICONS: Record<DashboardDesignTextAlign, Icon> = {
  [DASHBOARD_DESIGN_TEXT_ALIGNS.LEFT]: TextAlignLeft,
  [DASHBOARD_DESIGN_TEXT_ALIGNS.CENTER]: TextAlignCenter,
  [DASHBOARD_DESIGN_TEXT_ALIGNS.RIGHT]: TextAlignRight,
  [DASHBOARD_DESIGN_TEXT_ALIGNS.JUSTIFY]: TextAlignJustify,
}

export const DASHBOARD_DESIGN_TEXT_DECORATIONS: DashboardDesignTextDecorations = {
  UNDERLINE: 'underline',
  LINE_THROUGH: 'line-through',
}

export const DASHBOARD_DESIGN_TEXT_DECORATION_LABELS: Record<DashboardDesignTextDecoration, string> =
  {
    [DASHBOARD_DESIGN_TEXT_DECORATIONS.UNDERLINE]: 'Underline',
    [DASHBOARD_DESIGN_TEXT_DECORATIONS.LINE_THROUGH]: 'Strikethrough',
  }

export const DASHBOARD_DESIGN_TEXT_DECORATION_ICONS: Record<DashboardDesignTextDecoration, Icon> = {
  [DASHBOARD_DESIGN_TEXT_DECORATIONS.UNDERLINE]: TextUnderline,
  [DASHBOARD_DESIGN_TEXT_DECORATIONS.LINE_THROUGH]: TextStrikethrough,
}

export const DASHBOARD_DESIGN_TEXT_TRANSFORMS: DashboardDesignTextTransforms = {
  UPPERCASE: 'uppercase',
  LOWERCASE: 'lowercase',
  CAPITALIZE: 'capitalize',
}

export const DASHBOARD_DESIGN_TEXT_TRANSFORM_SAMPLES: Record<DashboardDesignTextTransform, string> =
  {
    [DASHBOARD_DESIGN_TEXT_TRANSFORMS.UPPERCASE]: 'AA',
    [DASHBOARD_DESIGN_TEXT_TRANSFORMS.LOWERCASE]: 'aa',
    [DASHBOARD_DESIGN_TEXT_TRANSFORMS.CAPITALIZE]: 'Aa',
  }

export const DASHBOARD_DESIGN_TEXT_TRANSFORM_LABELS: Record<DashboardDesignTextTransform, string> =
  {
    [DASHBOARD_DESIGN_TEXT_TRANSFORMS.UPPERCASE]: 'Uppercase',
    [DASHBOARD_DESIGN_TEXT_TRANSFORMS.LOWERCASE]: 'Lowercase',
    [DASHBOARD_DESIGN_TEXT_TRANSFORMS.CAPITALIZE]: 'Capitalise',
  }

export const DASHBOARD_DESIGN_ITALIC: string = 'italic'

export const DASHBOARD_DESIGN_ITALIC_LABEL: string = 'Italic'

export const DASHBOARD_DESIGN_WEIGHTS: DashboardDesignOption[] = [
  { value: '100', label: 'Thin' },
  { value: '200', label: 'Extra light' },
  { value: '300', label: 'Light' },
  { value: '400', label: 'Regular' },
  { value: '500', label: 'Medium' },
  { value: '600', label: 'Semibold' },
  { value: '700', label: 'Bold' },
  { value: '800', label: 'Extra bold' },
  { value: '900', label: 'Black' },
]

export const DASHBOARD_DESIGN_WEIGHT_ALIASES: Record<string, string> = {
  normal: '400',
  bold: '700',
}

export const DASHBOARD_DESIGN_FONT_STACKS: DashboardDesignOption[] = [
  {
    value: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    label: 'System',
  },
  { value: 'Arial, Helvetica, sans-serif', label: 'Arial' },
  { value: "'Helvetica Neue', Helvetica, Arial, sans-serif", label: 'Helvetica' },
  { value: 'Verdana, Geneva, sans-serif', label: 'Verdana' },
  { value: 'Tahoma, Geneva, sans-serif', label: 'Tahoma' },
  { value: "'Trebuchet MS', Helvetica, sans-serif", label: 'Trebuchet MS' },
  { value: "Georgia, 'Times New Roman', Times, serif", label: 'Georgia' },
  { value: "'Times New Roman', Times, serif", label: 'Times New Roman' },
  { value: "'Courier New', Courier, monospace", label: 'Courier New' },
]

export const DASHBOARD_DESIGN_FONT_SEPARATOR: string = ','

export const DASHBOARD_DESIGN_FONT_NOTE: string =
  'Email-safe fonts only: they are on every device already.'

export const DASHBOARD_DESIGN_FONT_ALONE_NOTE: string =
  'No fallback named. Pick one from the list.'

export const DASHBOARD_DESIGN_SIZE_UNITS: string[] = ['px', '%', 'em']

export const DASHBOARD_DESIGN_AUTO_KEYWORDS: string[] = ['auto']

export const DASHBOARD_DESIGN_FONT_SIZE_UNITS: string[] = ['px', 'em', '%']

export const DASHBOARD_DESIGN_LINE_HEIGHT_UNITS: string[] = ['', 'px', 'em', '%']

export const DASHBOARD_DESIGN_LINE_HEIGHT_KEYWORDS: string[] = ['normal']

export const DASHBOARD_DESIGN_LETTER_SPACING_UNITS: string[] = ['px', 'em']

export const DASHBOARD_DESIGN_RADIUS_UNITS: string[] = ['px', '%']

export const DASHBOARD_DESIGN_BORDER_WIDTH_UNITS: string[] = ['px']

export const DASHBOARD_DESIGN_COLOUR_KEYS: string[] = [
  'color',
  'backgroundColor',
  'background',
  'borderColor',
]

export const DASHBOARD_DESIGN_BORDER_KEYS: string[] = [
  'border',
  'borderTop',
  'borderRight',
  'borderBottom',
  'borderLeft',
]

export const DASHBOARD_DESIGN_NON_SWATCHES: string[] = [
  'transparent',
  'inherit',
  'initial',
  'unset',
  'currentcolor',
]

export const DASHBOARD_DESIGN_SWATCHES_MAX: number = 12

export const DASHBOARD_DESIGN_SWATCHES_LABEL: string = 'Used in this email'

export const DASHBOARD_DESIGN_CSS_URL: RegExp = /^url\(\s*(['"]?)(.*?)\1\s*\)$/

export const DASHBOARD_DESIGN_IMAGE_ADDRESS: RegExp = /^https?:\/\/[^'")\s]{1,1024}$/i

export const DASHBOARD_DESIGN_BACKGROUND_DEFAULTS: DashboardDesignBackgroundDefaults = {
  size: 'cover',
  repeat: 'no-repeat',
  position: 'center',
}

export const DASHBOARD_DESIGN_BACKGROUND_IMAGE_KEYS: string[] = [
  'backgroundImage',
  'backgroundSize',
  'backgroundRepeat',
  'backgroundPosition',
]

export const DASHBOARD_DESIGN_BACKGROUND_IMAGE_PLACEHOLDER: string =
  'https://example.com/background.png'

export const DASHBOARD_DESIGN_BACKGROUND_IMAGE_HINT: string =
  'A full https address. Outlook on Windows shows the colour instead.'

export const DASHBOARD_DESIGN_BACKGROUND_IMAGE_PROBLEM: string =
  'Use a full address that starts with https://.'

export const DASHBOARD_DESIGN_INSPECTOR_ROOT_CLASS: string =
  'flex h-full min-h-0 min-w-0 flex-col'

export const DASHBOARD_DESIGN_INSPECTOR_HEAD_CLASS: string = 'shrink-0 border-b px-3 py-3'

export const DASHBOARD_DESIGN_INSPECTOR_BODY_CLASS: string = 'relative flex-1'

export const DASHBOARD_DESIGN_INSPECTOR_SELECT_CLASS: string =
  'h-8 w-full min-w-0 rounded-lg px-2.5 text-caption'

export const DASHBOARD_DESIGN_INSPECTOR_INPUT_CLASS: string =
  'h-8 rounded-lg px-2.5 text-caption md:text-caption'

export const DASHBOARD_DESIGN_INSPECTOR_TEXTAREA_CLASS: string =
  'resize-y rounded-lg px-2.5 py-2 text-caption leading-relaxed md:text-caption'

export const DASHBOARD_DESIGN_INSPECTOR_LABEL_CLASS: string =
  'text-muted-foreground text-[11px] leading-tight'

export const DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS: string =
  'text-muted-foreground text-[11px] leading-snug'

export const DASHBOARD_DESIGN_INSPECTOR_CRUMB_CLASS: string =
  'text-muted-foreground hover:text-foreground focus-visible:ring-ring rounded px-1 py-0.5 outline-none hover:bg-[var(--glass-fill)] focus-visible:ring-2'

export const DASHBOARD_DESIGN_INSPECTOR_SECTION_CLASS: string =
  'group/section border-b last:border-b-0'

export const DASHBOARD_DESIGN_INSPECTOR_TRIGGER_CLASS: string =
  'text-muted-foreground hover:text-foreground focus-visible:ring-ring flex w-full items-center gap-1.5 px-3 py-2.5 text-left text-[11px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-inset'

export const DASHBOARD_DESIGN_INSPECTOR_ROW_CLASS: string =
  'grid grid-cols-[5rem_minmax(0,1fr)] items-center gap-2'

export const DASHBOARD_DESIGN_TOGGLE_GROUP_CLASS: string = 'justify-start gap-0.5'

export const DASHBOARD_DESIGN_INSPECTOR_LABEL: string = 'Settings of the selected block'

export const DASHBOARD_DESIGN_PAGE_TITLE: string = 'Page'

export const DASHBOARD_DESIGN_PAGE_HINT: string = 'Click a block to edit it.'

export const DASHBOARD_DESIGN_PAGE_WIDTH_PLACEHOLDER: string = '600'

export const DASHBOARD_DESIGN_PREVIEW_LABEL: string = 'Preview text'

export const DASHBOARD_DESIGN_PREVIEW_HINT: string = 'The line a mail app shows after the subject.'

export const DASHBOARD_DESIGN_PREVIEW_ROWS: number = 2

export const DASHBOARD_DESIGN_CONTENT_ROWS: number = 5

export const DASHBOARD_DESIGN_PATH_LABEL: string = 'Where this block sits'

export const DASHBOARD_DESIGN_SECTION_ELEMENT: string = 'Block'

export const DASHBOARD_DESIGN_SECTION_CONTENT: string = 'Content'

export const DASHBOARD_DESIGN_SECTION_LAYOUT: string = 'Layout'

export const DASHBOARD_DESIGN_SECTION_SPACING: string = 'Spacing'

export const DASHBOARD_DESIGN_SECTION_SIZE: string = 'Size'

export const DASHBOARD_DESIGN_SECTION_TYPOGRAPHY: string = 'Typography'

export const DASHBOARD_DESIGN_SECTION_BACKGROUND: string = 'Background'

export const DASHBOARD_DESIGN_SECTION_BORDER: string = 'Border'

export const DASHBOARD_DESIGN_SECTION_ACTIONS: string = 'Actions'

export const DASHBOARD_DESIGN_LABEL_ALIGN: string = 'Align'

export const DASHBOARD_DESIGN_LABEL_COLOUR: string = 'Colour'

export const DASHBOARD_DESIGN_LABEL_IMAGE: string = 'Image'

export const DASHBOARD_DESIGN_LABEL_FONT: string = 'Font'

export const DASHBOARD_DESIGN_LABEL_WEIGHT: string = 'Weight'

export const DASHBOARD_DESIGN_LABEL_FONT_SIZE: string = 'Font size'

export const DASHBOARD_DESIGN_LABEL_LINE_HEIGHT: string = 'Line height'

export const DASHBOARD_DESIGN_LABEL_LETTER_SPACING: string = 'Letter spacing'

export const DASHBOARD_DESIGN_LABEL_STYLE: string = 'Style'

export const DASHBOARD_DESIGN_LABEL_CASE: string = 'Case'

export const DASHBOARD_DESIGN_LABEL_WIDTH: string = 'Width'

export const DASHBOARD_DESIGN_LABEL_MAX_WIDTH: string = 'Max width'

export const DASHBOARD_DESIGN_LABEL_HEIGHT: string = 'Height'

export const DASHBOARD_DESIGN_LABEL_PADDING: string = 'Padding'

export const DASHBOARD_DESIGN_LABEL_MARGIN: string = 'Margin'

export const DASHBOARD_DESIGN_LABEL_RADIUS: string = 'Radius'

export const DASHBOARD_DESIGN_CONVERT: string = 'Change to'

export const DASHBOARD_DESIGN_VARIABLES: string = 'Insert a variable'

export const DASHBOARD_DESIGN_VARIABLE_USE: string = 'Use a variable'

export const DASHBOARD_DESIGN_VARIABLES_HINT: string = 'Type {{NAME}} to add a variable.'

export const DASHBOARD_DESIGN_VARIABLES_HEADING: string = 'Variables of this template'

export const DASHBOARD_BROADCAST_VARIABLES_HEADING: string = 'Variables of this broadcast'

export const DASHBOARD_DESIGN_SLOT_OPEN: string = '{{'

export const DASHBOARD_DESIGN_SLOT_CLOSE: string = '}}'
