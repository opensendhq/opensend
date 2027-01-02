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
import { m } from '@repo/messages/paraglide/messages'
import { FIELD_VALUE_KINDS } from '@repo/ui/constants/template-validation'
import type { FieldValueRule } from '@repo/ui/types/interfaces/templates'

export const DASHBOARD_DESIGN_UNSET: string = '__unset__'

export const DASHBOARD_DESIGN_DEFAULT_LABEL = (): string =>
  m['dashboard.designPanelsInspector.designDefaultLabel']()

export const DASHBOARD_DESIGN_FIELD_CONTROLS: DashboardDesignFieldControls = {
  TEXT: 'text',
  SELECT: 'select',
  SWITCH: 'switch',
}

export const DASHBOARD_DESIGN_ADDRESS_HINT = (): string =>
  m['dashboard.designPanelsInspector.designAddressHint']()

export const DASHBOARD_DESIGN_ADDRESS_EMPTY = (): string =>
  m['dashboard.designPanelsInspector.designAddressEmpty']()

export const DASHBOARD_DESIGN_ADDRESS_PART = (): string =>
  m['dashboard.designPanelsInspector.designAddressPart']()

export const DASHBOARD_DESIGN_ADDRESS_FULL = (): string =>
  m['dashboard.designPanelsInspector.designAddressFull']()

export const DASHBOARD_DESIGN_ADDRESS_SCHEME = (): string =>
  m['dashboard.designPanelsInspector.designAddressScheme']()

export const DASHBOARD_DESIGN_ADDRESS_LONG = (): string =>
  m['dashboard.designPanelsInspector.designAddressLong']({ designUrlMax: DASHBOARD_DESIGN_URL_MAX })

export const DASHBOARD_DESIGN_COLOUR_PROBLEM = (): string =>
  m['dashboard.designPanelsInspector.designColourProblem']()

export const DASHBOARD_DESIGN_CODE_LANGUAGE_LABELS = (): Record<
  DashboardDesignCodeLanguage,
  string
> => ({
  [DASHBOARD_DESIGN_CODE_LANGUAGES.TEXT]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.text'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.BASH]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.bash'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.C]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.c'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.CPP]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.cpp'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.CSHARP]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.csharp'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.CSS]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.css'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.DIFF]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.diff'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.GO]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.go'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.GRAPHQL]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.graphql'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.HTML]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.html'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.HTTP]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.http'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.JAVA]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.java'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.JAVASCRIPT]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.javascript'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.JSON]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.json'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.JSX]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.jsx'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.KOTLIN]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.kotlin'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.MARKDOWN]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.markdown'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.PHP]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.php'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.PYTHON]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.python'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.RUBY]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.ruby'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.RUST]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.rust'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.SQL]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.sql'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.SWIFT]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.swift'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.TOML]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.toml'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.TSX]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.tsx'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.TYPESCRIPT]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.typescript'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.XML]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.xml'](),
  [DASHBOARD_DESIGN_CODE_LANGUAGES.YAML]:
    m['dashboard.designPanelsInspector.designCodeLanguageLabels.yaml'](),
})

export const DASHBOARD_DESIGN_CODE_THEME_LABELS: Record<DashboardDesignCodeTheme, () => string> = {
  [DASHBOARD_DESIGN_CODE_THEMES.ONE_DARK]: () =>
    m['dashboard.designPanelsInspector.designCodeThemeLabels.oneDark'](),
  [DASHBOARD_DESIGN_CODE_THEMES.ONE_LIGHT]: () =>
    m['dashboard.designPanelsInspector.designCodeThemeLabels.oneLight'](),
  [DASHBOARD_DESIGN_CODE_THEMES.DRACULA]: () =>
    m['dashboard.designPanelsInspector.designCodeThemeLabels.dracula'](),
  [DASHBOARD_DESIGN_CODE_THEMES.NORD]: () =>
    m['dashboard.designPanelsInspector.designCodeThemeLabels.nord'](),
  [DASHBOARD_DESIGN_CODE_THEMES.VSC_DARK_PLUS]: () =>
    m['dashboard.designPanelsInspector.designCodeThemeLabels.vscDarkPlus'](),
  [DASHBOARD_DESIGN_CODE_THEMES.VS]: () =>
    m['dashboard.designPanelsInspector.designCodeThemeLabels.vs'](),
  [DASHBOARD_DESIGN_CODE_THEMES.GHCOLORS]: () =>
    m['dashboard.designPanelsInspector.designCodeThemeLabels.ghcolors'](),
  [DASHBOARD_DESIGN_CODE_THEMES.MATERIAL_LIGHT]: () =>
    m['dashboard.designPanelsInspector.designCodeThemeLabels.materialLight'](),
}

export const DASHBOARD_DESIGN_FIELD_DETAILS = (): Partial<
  Record<DashboardDesignFieldName, DashboardDesignInspectorField>
> => ({
  href: {
    label: m['dashboard.designPanelsInspector.designFieldDetails.href.label'](),
    control: DASHBOARD_DESIGN_FIELD_CONTROLS.TEXT,
    placeholder: 'https://example.com',
    hint: DASHBOARD_DESIGN_ADDRESS_HINT(),
    address: true,
    wide: true,
  },
  target: {
    label: m['dashboard.designPanelsInspector.designFieldDetails.target.label'](),
    control: DASHBOARD_DESIGN_FIELD_CONTROLS.SELECT,
    options: [
      { value: '', label: DASHBOARD_DESIGN_DEFAULT_LABEL() },
      {
        value: DASHBOARD_DESIGN_TARGETS.BLANK,
        label: m['dashboard.designPanelsInspector.designFieldDetails.target.options.1.label'](),
      },
      {
        value: DASHBOARD_DESIGN_TARGETS.SELF,
        label: m['dashboard.designPanelsInspector.designFieldDetails.target.options.2.label'](),
      },
    ],
  },
  src: {
    label: m['dashboard.designPanelsInspector.designFieldDetails.src.label'](),
    control: DASHBOARD_DESIGN_FIELD_CONTROLS.TEXT,
    placeholder: 'https://cdn.example.com/logo.png',
    hint: DASHBOARD_DESIGN_ADDRESS_HINT(),
    address: true,
    wide: true,
  },
  alt: {
    label: m['dashboard.designPanelsInspector.designFieldDetails.alt.label'](),
    control: DASHBOARD_DESIGN_FIELD_CONTROLS.TEXT,
    hint: m['dashboard.designPanelsInspector.designFieldDetails.alt.hint'](),
    wide: true,
  },
  width: {
    label: m['dashboard.designPanelsInspector.designFieldDetails.width.label'](),
    control: DASHBOARD_DESIGN_FIELD_CONTROLS.TEXT,
    placeholder: '120',
  },
  height: {
    label: m['dashboard.designPanelsInspector.designFieldDetails.height.label'](),
    control: DASHBOARD_DESIGN_FIELD_CONTROLS.TEXT,
    placeholder: '40',
  },
  valign: {
    label: m['dashboard.designPanelsInspector.designFieldDetails.valign.label'](),
    control: DASHBOARD_DESIGN_FIELD_CONTROLS.SELECT,
    options: [
      { value: '', label: DASHBOARD_DESIGN_DEFAULT_LABEL() },
      {
        value: DASHBOARD_DESIGN_VALIGNS.TOP,
        label: m['dashboard.designPanelsInspector.designFieldDetails.valign.options.1.label'](),
      },
      {
        value: DASHBOARD_DESIGN_VALIGNS.MIDDLE,
        label: m['dashboard.designPanelsInspector.designFieldDetails.valign.options.2.label'](),
      },
      {
        value: DASHBOARD_DESIGN_VALIGNS.BOTTOM,
        label: m['dashboard.designPanelsInspector.designFieldDetails.valign.options.3.label'](),
      },
    ],
  },
  as: {
    label: m['dashboard.designPanelsInspector.designFieldDetails.as.label'](),
    control: DASHBOARD_DESIGN_FIELD_CONTROLS.SELECT,
    options: [
      {
        value: '',
        label: m['dashboard.designPanelsInspector.designFieldDetails.as.options.0.label'](),
      },
      ...valuesOf(DASHBOARD_DESIGN_HEADINGS).map((value) => ({ value, label: value })),
    ],
  },
  language: {
    label: m['dashboard.designPanelsInspector.designFieldDetails.language.label'](),
    control: DASHBOARD_DESIGN_FIELD_CONTROLS.SELECT,
    options: valuesOf(DASHBOARD_DESIGN_CODE_LANGUAGES).map((value) => ({
      value: value === DASHBOARD_DESIGN_CODE_LANGUAGES.TEXT ? '' : value,
      label: DASHBOARD_DESIGN_CODE_LANGUAGE_LABELS()[value],
    })),
  },
  theme: {
    label: m['dashboard.designPanelsInspector.designFieldDetails.theme.label'](),
    control: DASHBOARD_DESIGN_FIELD_CONTROLS.SELECT,
    options: valuesOf(DASHBOARD_DESIGN_CODE_THEMES).map((value) => ({
      value: value === DASHBOARD_DESIGN_CODE_THEME ? '' : value,
      label: DASHBOARD_DESIGN_CODE_THEME_LABELS[value]?.(),
    })),
  },
  lineNumbers: {
    label: m['dashboard.designPanelsInspector.designFieldDetails.lineNumbers.label'](),
    control: DASHBOARD_DESIGN_FIELD_CONTROLS.SWITCH,
  },
})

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

export const DASHBOARD_DESIGN_ALIGN_LABELS: Record<DashboardDesignAlign, () => string> = {
  [DASHBOARD_DESIGN_ALIGNS.LEFT]: () =>
    m['dashboard.designPanelsInspector.designAlignLabels.left'](),
  [DASHBOARD_DESIGN_ALIGNS.CENTER]: () =>
    m['dashboard.designPanelsInspector.designAlignLabels.center'](),
  [DASHBOARD_DESIGN_ALIGNS.RIGHT]: () =>
    m['dashboard.designPanelsInspector.designAlignLabels.right'](),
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

export const DASHBOARD_DESIGN_BOX_SUFFIXES = (): string[] => [
  m['dashboard.designPanelsInspector.designBoxSuffixes.0'](),
  m['dashboard.designPanelsInspector.designBoxSuffixes.1'](),
  m['dashboard.designPanelsInspector.designBoxSuffixes.2'](),
  m['dashboard.designPanelsInspector.designBoxSuffixes.3'](),
]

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

export const DASHBOARD_DESIGN_BORDER_STYLE_LABELS: Record<
  DashboardDesignBorderStyle,
  () => string
> = {
  [DASHBOARD_DESIGN_BORDER_STYLES.SOLID]: () =>
    m['dashboard.designPanelsInspector.designBorderStyleLabels.solid'](),
  [DASHBOARD_DESIGN_BORDER_STYLES.DASHED]: () =>
    m['dashboard.designPanelsInspector.designBorderStyleLabels.dashed'](),
  [DASHBOARD_DESIGN_BORDER_STYLES.DOTTED]: () =>
    m['dashboard.designPanelsInspector.designBorderStyleLabels.dotted'](),
  [DASHBOARD_DESIGN_BORDER_STYLES.DOUBLE]: () =>
    m['dashboard.designPanelsInspector.designBorderStyleLabels.double'](),
}

export const DASHBOARD_DESIGN_BORDER_NONE: string = 'none'

export const DASHBOARD_DESIGN_BORDER_NONE_LABEL = (): string =>
  m['dashboard.designPanelsInspector.designBorderNoneLabel']()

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

export const DASHBOARD_DESIGN_TEXT_ALIGN_LABELS: Record<DashboardDesignTextAlign, () => string> = {
  [DASHBOARD_DESIGN_TEXT_ALIGNS.LEFT]: () =>
    m['dashboard.designPanelsInspector.designTextAlignLabels.left'](),
  [DASHBOARD_DESIGN_TEXT_ALIGNS.CENTER]: () =>
    m['dashboard.designPanelsInspector.designTextAlignLabels.center'](),
  [DASHBOARD_DESIGN_TEXT_ALIGNS.RIGHT]: () =>
    m['dashboard.designPanelsInspector.designTextAlignLabels.right'](),
  [DASHBOARD_DESIGN_TEXT_ALIGNS.JUSTIFY]: () =>
    m['dashboard.designPanelsInspector.designTextAlignLabels.justify'](),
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

export const DASHBOARD_DESIGN_TEXT_DECORATION_LABELS: Record<DashboardDesignTextDecoration, () => string> =
  {
    [DASHBOARD_DESIGN_TEXT_DECORATIONS.UNDERLINE]: () =>
      m['dashboard.designPanelsInspector.designTextDecorationLabels.underline'](),
    [DASHBOARD_DESIGN_TEXT_DECORATIONS.LINE_THROUGH]: () =>
      m['dashboard.designPanelsInspector.designTextDecorationLabels.lineThrough'](),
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

export const DASHBOARD_DESIGN_TEXT_TRANSFORM_LABELS: Record<
  DashboardDesignTextTransform,
  () => string
> = {
  [DASHBOARD_DESIGN_TEXT_TRANSFORMS.UPPERCASE]: () =>
    m['dashboard.designPanelsInspector.designTextTransformLabels.uppercase'](),
  [DASHBOARD_DESIGN_TEXT_TRANSFORMS.LOWERCASE]: () =>
    m['dashboard.designPanelsInspector.designTextTransformLabels.lowercase'](),
  [DASHBOARD_DESIGN_TEXT_TRANSFORMS.CAPITALIZE]: () =>
    m['dashboard.designPanelsInspector.designTextTransformLabels.capitalize'](),
}

export const DASHBOARD_DESIGN_ITALIC: string = 'italic'

export const DASHBOARD_DESIGN_ITALIC_LABEL = (): string =>
  m['dashboard.designPanelsInspector.designItalicLabel']()

export const DASHBOARD_DESIGN_WEIGHTS = (): DashboardDesignOption[] => [
  { value: '100', label: m['dashboard.designPanelsInspector.designWeights.100.label']() },
  { value: '200', label: m['dashboard.designPanelsInspector.designWeights.200.label']() },
  { value: '300', label: m['dashboard.designPanelsInspector.designWeights.300.label']() },
  { value: '400', label: m['dashboard.designPanelsInspector.designWeights.400.label']() },
  { value: '500', label: m['dashboard.designPanelsInspector.designWeights.500.label']() },
  { value: '600', label: m['dashboard.designPanelsInspector.designWeights.600.label']() },
  { value: '700', label: m['dashboard.designPanelsInspector.designWeights.700.label']() },
  { value: '800', label: m['dashboard.designPanelsInspector.designWeights.800.label']() },
  { value: '900', label: m['dashboard.designPanelsInspector.designWeights.900.label']() },
]

export const DASHBOARD_DESIGN_WEIGHT_ALIASES: Record<string, string> = {
  normal: '400',
  bold: '700',
}

export const DASHBOARD_DESIGN_FONT_STACKS = (): DashboardDesignOption[] => [
  {
    value: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    label: m['dashboard.designPanelsInspector.designFontStacks.0.label'](),
  },
  {
    value: 'Arial, Helvetica, sans-serif',
    label: m['dashboard.designPanelsInspector.designFontStacks.1.label'](),
  },
  {
    value: "'Helvetica Neue', Helvetica, Arial, sans-serif",
    label: m['dashboard.designPanelsInspector.designFontStacks.2.label'](),
  },
  {
    value: 'Verdana, Geneva, sans-serif',
    label: m['dashboard.designPanelsInspector.designFontStacks.3.label'](),
  },
  {
    value: 'Tahoma, Geneva, sans-serif',
    label: m['dashboard.designPanelsInspector.designFontStacks.4.label'](),
  },
  {
    value: "'Trebuchet MS', Helvetica, sans-serif",
    label: m['dashboard.designPanelsInspector.designFontStacks.5.label'](),
  },
  {
    value: "Georgia, 'Times New Roman', Times, serif",
    label: m['dashboard.designPanelsInspector.designFontStacks.6.label'](),
  },
  {
    value: "'Times New Roman', Times, serif",
    label: m['dashboard.designPanelsInspector.designFontStacks.7.label'](),
  },
  {
    value: "'Courier New', Courier, monospace",
    label: m['dashboard.designPanelsInspector.designFontStacks.8.label'](),
  },
]

export const DASHBOARD_DESIGN_FONT_SEPARATOR: string = ','

export const DASHBOARD_DESIGN_FONT_NOTE = (): string =>
  m['dashboard.designPanelsInspector.designFontNote']()

export const DASHBOARD_DESIGN_FONT_ALONE_NOTE = (): string =>
  m['dashboard.designPanelsInspector.designFontAloneNote']()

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

export const DASHBOARD_DESIGN_SWATCHES_LABEL = (): string =>
  m['dashboard.designPanelsInspector.designSwatchesLabel']()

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

export const DASHBOARD_DESIGN_BACKGROUND_IMAGE_HINT = (): string =>
  m['dashboard.designPanelsInspector.designBackgroundImageHint']()

export const DASHBOARD_DESIGN_BACKGROUND_IMAGE_PROBLEM = (): string =>
  m['dashboard.designPanelsInspector.designBackgroundImageProblem']()

export const DASHBOARD_DESIGN_INSPECTOR_ROOT_CLASS: string =
  'flex h-full min-h-0 min-w-0 flex-col'

export const DASHBOARD_DESIGN_INSPECTOR_HEAD_CLASS: string = 'shrink-0 border-b px-3 py-3'

export const DASHBOARD_DESIGN_INSPECTOR_BODY_CLASS: string = 'relative flex-1'

export const DASHBOARD_DESIGN_INSPECTOR_SELECT_CLASS: string =
  'h-8 w-full min-w-0 rounded-lg px-2.5 text-caption'

export const DASHBOARD_DESIGN_INSPECTOR_INPUT_CLASS: string =
  'h-8 rounded-lg px-2.5 text-caption md:pointer-fine:text-caption'

export const DASHBOARD_DESIGN_INSPECTOR_TEXTAREA_CLASS: string =
  'resize-y rounded-lg px-2.5 py-2 text-caption leading-relaxed md:pointer-fine:text-caption'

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

export const DASHBOARD_DESIGN_INSPECTOR_LABEL = (): string =>
  m['dashboard.designPanelsInspector.designInspectorLabel']()

export const DASHBOARD_DESIGN_PAGE_TITLE = (): string =>
  m['dashboard.designPanelsInspector.designPageTitle']()

export const DASHBOARD_DESIGN_PAGE_HINT = (): string =>
  m['dashboard.designPanelsInspector.designPageHint']()

export const DASHBOARD_DESIGN_PAGE_WIDTH_PLACEHOLDER: string = '600'

export const DASHBOARD_DESIGN_PREVIEW_LABEL = (): string =>
  m['dashboard.designPanelsInspector.designPreviewLabel']()

export const DASHBOARD_DESIGN_PREVIEW_HINT = (): string =>
  m['dashboard.designPanelsInspector.designPreviewHint']()

export const DASHBOARD_DESIGN_PREVIEW_ROWS: number = 2

export const DASHBOARD_DESIGN_CONTENT_ROWS: number = 5

export const DASHBOARD_DESIGN_PATH_LABEL = (): string =>
  m['dashboard.designPanelsInspector.designPathLabel']()

export const DASHBOARD_DESIGN_SECTION_ELEMENT = (): string =>
  m['dashboard.designPanelsInspector.designSectionElement']()

export const DASHBOARD_DESIGN_SECTION_CONTENT = (): string =>
  m['dashboard.designPanelsInspector.designSectionContent']()

export const DASHBOARD_DESIGN_SECTION_LAYOUT = (): string =>
  m['dashboard.designPanelsInspector.designSectionLayout']()

export const DASHBOARD_DESIGN_SECTION_SPACING = (): string =>
  m['dashboard.designPanelsInspector.designSectionSpacing']()

export const DASHBOARD_DESIGN_SECTION_SIZE = (): string =>
  m['dashboard.designPanelsInspector.designSectionSize']()

export const DASHBOARD_DESIGN_SECTION_TYPOGRAPHY = (): string =>
  m['dashboard.designPanelsInspector.designSectionTypography']()

export const DASHBOARD_DESIGN_SECTION_BACKGROUND = (): string =>
  m['dashboard.designPanelsInspector.designSectionBackground']()

export const DASHBOARD_DESIGN_SECTION_BORDER = (): string =>
  m['dashboard.designPanelsInspector.designSectionBorder']()

export const DASHBOARD_DESIGN_SECTION_ACTIONS = (): string =>
  m['dashboard.designPanelsInspector.designSectionActions']()

export const DASHBOARD_DESIGN_LABEL_ALIGN = (): string =>
  m['dashboard.designPanelsInspector.designLabelAlign']()

export const DASHBOARD_DESIGN_LABEL_COLOUR = (): string =>
  m['dashboard.designPanelsInspector.designLabelColour']()

export const DASHBOARD_DESIGN_LABEL_IMAGE = (): string =>
  m['dashboard.designPanelsInspector.designLabelImage']()

export const DASHBOARD_DESIGN_LABEL_FONT = (): string =>
  m['dashboard.designPanelsInspector.designLabelFont']()

export const DASHBOARD_DESIGN_LABEL_WEIGHT = (): string =>
  m['dashboard.designPanelsInspector.designLabelWeight']()

export const DASHBOARD_DESIGN_LABEL_FONT_SIZE = (): string =>
  m['dashboard.designPanelsInspector.designLabelFontSize']()

export const DASHBOARD_DESIGN_LABEL_LINE_HEIGHT = (): string =>
  m['dashboard.designPanelsInspector.designLabelLineHeight']()

export const DASHBOARD_DESIGN_LABEL_LETTER_SPACING = (): string =>
  m['dashboard.designPanelsInspector.designLabelLetterSpacing']()

export const DASHBOARD_DESIGN_LABEL_STYLE = (): string =>
  m['dashboard.designPanelsInspector.designLabelStyle']()

export const DASHBOARD_DESIGN_LABEL_CASE = (): string =>
  m['dashboard.designPanelsInspector.designLabelCase']()

export const DASHBOARD_DESIGN_LABEL_WIDTH = (): string =>
  m['dashboard.designPanelsInspector.designLabelWidth']()

export const DASHBOARD_DESIGN_LABEL_MAX_WIDTH = (): string =>
  m['dashboard.designPanelsInspector.designLabelMaxWidth']()

export const DASHBOARD_DESIGN_LABEL_HEIGHT = (): string =>
  m['dashboard.designPanelsInspector.designLabelHeight']()

export const DASHBOARD_DESIGN_LABEL_PADDING = (): string =>
  m['dashboard.designPanelsInspector.designLabelPadding']()

export const DASHBOARD_DESIGN_LABEL_MARGIN = (): string =>
  m['dashboard.designPanelsInspector.designLabelMargin']()

export const DASHBOARD_DESIGN_LABEL_RADIUS = (): string =>
  m['dashboard.designPanelsInspector.designLabelRadius']()

export const DASHBOARD_DESIGN_CONVERT = (): string =>
  m['dashboard.designPanelsInspector.designConvert']()

export const DASHBOARD_DESIGN_VARIABLES = (): string =>
  m['dashboard.designPanelsInspector.designVariables']()

export const DASHBOARD_DESIGN_VARIABLE_USE = (): string =>
  m['dashboard.designPanelsInspector.designVariableUse']()

export const DASHBOARD_DESIGN_VARIABLES_HINT = (): string =>
  m['dashboard.designPanelsInspector.designVariablesHint']()

export const DASHBOARD_DESIGN_VARIABLES_HEADING = (): string =>
  m['dashboard.designPanelsInspector.designVariablesHeading']()

export const DASHBOARD_BROADCAST_VARIABLES_HEADING = (): string =>
  m['dashboard.designPanelsInspector.broadcastVariablesHeading']()

export const DASHBOARD_DESIGN_SLOT_OPEN: string = '{{'

export const DASHBOARD_DESIGN_SLOT_CLOSE: string = '}}'
