import {
  DASHBOARD_SYSTEM_DARK,
  DASHBOARD_SYSTEM_FACT_STYLE,
  DASHBOARD_SYSTEM_FONT,
  DASHBOARD_SYSTEM_FONT_FALLBACK,
  DASHBOARD_SYSTEM_FONT_WEIGHTS,
  DASHBOARD_SYSTEM_GUTTER,
  DASHBOARD_SYSTEM_LETTER_SAMPLES,
  DASHBOARD_SYSTEM_LIGHT,
  DASHBOARD_SYSTEM_DOTS_CLASS,
  DASHBOARD_SYSTEM_DOTS_HEIGHT,
  DASHBOARD_SYSTEM_DOTS_WIDTH,
  DASHBOARD_SYSTEM_LOGO_CLASS,
  DASHBOARD_SYSTEM_LOGO_HEIGHT,
  DASHBOARD_SYSTEM_LOGO_WIDTH,
  DASHBOARD_SYSTEM_MONO,
  DASHBOARD_SYSTEM_MONO_FALLBACK,
  DASHBOARD_SYSTEM_MONO_FONT,
  DASHBOARD_SYSTEM_MONO_WEIGHT,
  DASHBOARD_SYSTEM_OUTLOOK_DARK,
  DASHBOARD_SYSTEM_PASTE,
  DASHBOARD_SYSTEM_PREVIEW_BRAND,
  DASHBOARD_SYSTEM_SANS,
  DASHBOARD_SYSTEM_TEXT_JOIN,
  DASHBOARD_SYSTEM_TEXT_RULE,
  DASHBOARD_SYSTEM_WIDTH,
  dashboardSystemMailPreviewFile,
} from '#api/constants/dashboard-system-mail'
import {
  DASHBOARD_DESIGN_ALIGNS,
  DASHBOARD_DESIGN_DARK_MEDIA,
  DASHBOARD_DESIGN_FONT_FORMATS,
  DASHBOARD_DESIGN_HEADINGS,
  DASHBOARD_DESIGN_KINDS,
  DASHBOARD_DESIGN_VALIGNS,
} from '#api/constants/dashboard-design'
import type {
  DashboardSystemBrand,
  DashboardSystemLetter,
  DashboardSystemLetterBody,
  DashboardSystemLetterFact,
  DashboardSystemMailPreview,
} from '#api/types/interfaces/dashboard-system-mail'
import type {
  DashboardDesign,
  DashboardDesignBlock,
  DashboardDesignFont,
} from '#api/types/interfaces/dashboard-design'
import type { DashboardDesignStyle } from '#api/types/types/dashboard-design'
import type { DashboardPorts } from '#api/types/interfaces/dashboard'
import { compileDesign } from '#api/lib/dashboard/design-render'
import { PRODUCT_NAME } from '#api/constants/product-config'
import {
  DASHBOARD_SYSTEM_SECRET_MASK,
  DASHBOARD_URL_PARAMETER,
} from '#api/constants/dashboard-system-mail-log'
import { dashboardActivityHides } from '#api/constants/dashboard-activity'
import { filledSlots, slotsIn } from '#api/lib/dashboard/slots'
import { APP_PATHS } from '#api/constants/app-paths'

const light = DASHBOARD_SYSTEM_LIGHT
const dark = DASHBOARD_SYSTEM_DARK
const gutter = DASHBOARD_SYSTEM_GUTTER

const compiled = new Map<string, Promise<string>>()

export const systemBrandOf = (ports: Pick<DashboardPorts, 'appUrl'>): DashboardSystemBrand => {
  const at = (path: string): string | null => (ports.appUrl ? `${ports.appUrl}${path}` : null)

  return {
    name: PRODUCT_NAME,
    home: ports.appUrl,
    logo: at(APP_PATHS.BRAND_LOGO),
    logoDark: at(APP_PATHS.BRAND_LOGO_DARK),
    font: at(APP_PATHS.BRAND_FONT),
    mono: at(APP_PATHS.BRAND_FONT_MONO),
    dots: at(APP_PATHS.BRAND_DOTS),
    dotsDark: at(APP_PATHS.BRAND_DOTS_DARK),
  }
}

const text = (
  id: string,
  value: string,
  style: DashboardDesignStyle,
  shade: string,
): DashboardDesignBlock => ({
  kind: DASHBOARD_DESIGN_KINDS.TEXT,
  id,
  text: value,
  style: { margin: '0', ...style },
  dark: { color: shade },
})

const fontsOf = (brand: DashboardSystemBrand): DashboardDesignFont[] => [
  ...(brand.font
    ? DASHBOARD_SYSTEM_FONT_WEIGHTS.map((weight) => ({
        family: DASHBOARD_SYSTEM_FONT,
        fallback: DASHBOARD_SYSTEM_FONT_FALLBACK,
        url: brand.font ?? '',
        format: DASHBOARD_DESIGN_FONT_FORMATS.WOFF2,
        weight,
      }))
    : []),
  ...(brand.mono
    ? [
        {
          family: DASHBOARD_SYSTEM_MONO_FONT,
          fallback: DASHBOARD_SYSTEM_MONO_FALLBACK,
          url: brand.mono,
          format: DASHBOARD_DESIGN_FONT_FORMATS.WOFF2,
          weight: DASHBOARD_SYSTEM_MONO_WEIGHT,
        },
      ]
    : []),
]

const swapsOf = (brand: DashboardSystemBrand): string => {
  const rules = [
    ...(brand.logoDark
      ? [`.${DASHBOARD_SYSTEM_LOGO_CLASS}{content:url("${brand.logoDark}") !important}`]
      : []),
    ...(brand.dotsDark
      ? [`.${DASHBOARD_SYSTEM_DOTS_CLASS}{content:url("${brand.dotsDark}") !important}`]
      : []),
  ]
  if (rules.length === 0) return ''
  return [
    `${DASHBOARD_DESIGN_DARK_MEDIA}{${rules.join('')}}`,
    ...rules.map((rule) => `${DASHBOARD_SYSTEM_OUTLOOK_DARK} ${rule}`),
  ].join('')
}

const dotsOf = (brand: DashboardSystemBrand): DashboardDesignBlock[] =>
  brand.dots
    ? [
        {
          kind: DASHBOARD_DESIGN_KINDS.CONTAINER,
          id: 'dots',
          style: { width: '100%', maxWidth: DASHBOARD_SYSTEM_WIDTH },
          children: [
            {
              kind: DASHBOARD_DESIGN_KINDS.IMG,
              id: 'dots-band',
              src: brand.dots,
              alt: '',
              width: DASHBOARD_SYSTEM_DOTS_WIDTH,
              height: DASHBOARD_SYSTEM_DOTS_HEIGHT,
              className: DASHBOARD_SYSTEM_DOTS_CLASS,
              style: { display: 'block', width: '100%', height: 'auto', margin: '0 0 14px' },
            },
          ],
        },
      ]
    : []

const headOf = (brand: DashboardSystemBrand): DashboardDesignBlock => ({
  kind: DASHBOARD_DESIGN_KINDS.ROW,
  id: 'head',
  style: { borderBottom: `1px solid ${light.rule}` },
  dark: { borderColor: dark.rule },
  children: [
    {
      kind: DASHBOARD_DESIGN_KINDS.COLUMN,
      id: 'head-logo',
      valign: DASHBOARD_DESIGN_VALIGNS.MIDDLE,
      style: { padding: `18px ${gutter}` },
      children: [
        brand.logo
          ? {
              kind: DASHBOARD_DESIGN_KINDS.IMG,
              id: 'logo',
              src: brand.logo,
              alt: brand.name,
              width: DASHBOARD_SYSTEM_LOGO_WIDTH,
              height: DASHBOARD_SYSTEM_LOGO_HEIGHT,
              className: DASHBOARD_SYSTEM_LOGO_CLASS,
              style: { display: 'block' },
            }
          : text(
              'name',
              brand.name,
              {
                color: light.ink,
                fontSize: '16px',
                lineHeight: '22px',
                fontWeight: '600',
                letterSpacing: '-0.01em',
              },
              dark.ink,
            ),
      ],
    },
  ],
})

const factValueOf = (
  { value, href }: DashboardSystemLetterFact,
  id: string,
): DashboardDesignBlock =>
  href
    ? {
        kind: DASHBOARD_DESIGN_KINDS.LINK,
        id,
        text: value,
        href,
        style: {
          ...DASHBOARD_SYSTEM_FACT_STYLE,
          display: 'block',
          textDecoration: 'underline',
        },
        dark: { color: dark.ink },
      }
    : text(id, value, DASHBOARD_SYSTEM_FACT_STYLE, dark.ink)

const factOf = (fact: DashboardSystemLetterFact, index: number): DashboardDesignBlock => {
  const id = `fact-${index + 1}`
  return {
    kind: DASHBOARD_DESIGN_KINDS.ROW,
    id,
    ...(index === 0
      ? {}
      : { style: { borderTop: `1px solid ${light.rule}` }, dark: { borderColor: dark.rule } }),
    children: [
      {
        kind: DASHBOARD_DESIGN_KINDS.COLUMN,
        id: `${id}-label`,
        valign: DASHBOARD_DESIGN_VALIGNS.TOP,
        style: { width: '40%', padding: '9px 12px 9px 0' },
        children: [
          text(
            `${id}-name`,
            fact.label,
            { color: light.muted, fontSize: '13px', lineHeight: '20px' },
            dark.muted,
          ),
        ],
      },
      {
        kind: DASHBOARD_DESIGN_KINDS.COLUMN,
        id: `${id}-cell`,
        valign: DASHBOARD_DESIGN_VALIGNS.TOP,
        align: DASHBOARD_DESIGN_ALIGNS.RIGHT,
        style: { padding: '9px 0', textAlign: DASHBOARD_DESIGN_ALIGNS.RIGHT },
        children: [factValueOf(fact, `${id}-value`)],
      },
    ],
  }
}

const factsOf = (facts: DashboardSystemLetterFact[]): DashboardDesignBlock => ({
  kind: DASHBOARD_DESIGN_KINDS.ROW,
  id: 'facts',
  style: { margin: '8px 0 20px' },
  children: [
    {
      kind: DASHBOARD_DESIGN_KINDS.COLUMN,
      id: 'facts-cell',
      style: {
        backgroundColor: light.well,
        border: `1px solid ${light.rule}`,
        borderRadius: '6px',
        padding: '4px 16px',
      },
      dark: { backgroundColor: dark.well, borderColor: dark.rule },
      children: facts.map(factOf),
    },
  ],
})

const codeOf = (code: string): DashboardDesignBlock => ({
  kind: DASHBOARD_DESIGN_KINDS.ROW,
  id: 'code',
  style: { margin: '8px 0 20px' },
  children: [
    {
      kind: DASHBOARD_DESIGN_KINDS.COLUMN,
      id: 'code-cell',
      align: DASHBOARD_DESIGN_ALIGNS.CENTER,
      style: {
        backgroundColor: light.well,
        border: `1px solid ${light.rule}`,
        borderRadius: '6px',
        padding: '20px 16px',
        textAlign: DASHBOARD_DESIGN_ALIGNS.CENTER,
      },
      dark: { backgroundColor: dark.well, borderColor: dark.rule },
      children: [
        text(
          'code-value',
          code,
          {
            color: light.ink,
            fontFamily: DASHBOARD_SYSTEM_MONO,
            fontSize: '32px',
            lineHeight: '40px',
            fontWeight: '600',
            letterSpacing: '0.3em',
            textAlign: DASHBOARD_DESIGN_ALIGNS.CENTER,
          },
          dark.ink,
        ),
      ],
    },
  ],
})

const actionOf = (label: string, href: string): DashboardDesignBlock[] => [
  {
    kind: DASHBOARD_DESIGN_KINDS.BUTTON,
    id: 'action',
    text: label,
    href,
    style: {
      backgroundColor: light.button,
      color: light.buttonInk,
      border: `2px solid ${light.button}`,
      borderRadius: '6px',
      padding: '11px 20px',
      fontSize: '15px',
      lineHeight: '22px',
      fontWeight: '600',
      textDecoration: 'none',
    },
    dark: { backgroundColor: dark.button, color: dark.buttonInk, borderColor: dark.button },
  },
  text(
    'action-link',
    `${DASHBOARD_SYSTEM_PASTE} ${href}`,
    {
      margin: '14px 0 20px',
      color: light.muted,
      fontSize: '13px',
      lineHeight: '20px',
      wordBreak: 'break-all',
    },
    dark.muted,
  ),
]

const mainOf = (letter: DashboardSystemLetter): DashboardDesignBlock => ({
  kind: DASHBOARD_DESIGN_KINDS.ROW,
  id: 'main',
  children: [
    {
      kind: DASHBOARD_DESIGN_KINDS.COLUMN,
      id: 'main-cell',
      style: { padding: `26px ${gutter} 14px` },
      children: [
        text(
          'eyebrow',
          letter.eyebrow,
          {
            margin: '0 0 10px',
            color: light.muted,
            fontSize: '11px',
            lineHeight: '16px',
            fontWeight: '600',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
          },
          dark.muted,
        ),
        {
          kind: DASHBOARD_DESIGN_KINDS.HEADING,
          id: 'title',
          as: DASHBOARD_DESIGN_HEADINGS.H1,
          text: letter.title,
          style: {
            margin: '0 0 12px',
            color: light.ink,
            fontSize: '24px',
            lineHeight: '30px',
            fontWeight: '600',
            letterSpacing: '-0.02em',
          },
          dark: { color: dark.ink },
        },
        ...letter.lines.map((line, index) =>
          text(
            `line-${index + 1}`,
            line,
            { margin: '0 0 12px', color: light.ink, fontSize: '15px', lineHeight: '24px' },
            dark.ink,
          ),
        ),
        ...(letter.facts?.length ? [factsOf(letter.facts)] : []),
        ...(letter.code ? [codeOf(letter.code)] : []),
        ...(letter.action ? actionOf(letter.action.label, letter.action.href) : []),
        ...letter.notes.map((note, index) =>
          text(
            `note-${index + 1}`,
            note,
            { margin: '0 0 8px', color: light.muted, fontSize: '13px', lineHeight: '20px' },
            dark.muted,
          ),
        ),
      ],
    },
  ],
})

const hostOf = (address: string): string => {
  try {
    return new URL(address).host
  } catch {
    return address
  }
}

const footOf = (brand: DashboardSystemBrand): DashboardDesignBlock => ({
  kind: DASHBOARD_DESIGN_KINDS.CONTAINER,
  id: 'foot',
  style: { width: '100%', maxWidth: DASHBOARD_SYSTEM_WIDTH },
  children: [
    text(
      'foot-name',
      brand.name,
      {
        margin: '18px 0 0',
        padding: '0 6px',
        color: light.muted,
        fontSize: '12px',
        lineHeight: '18px',
        fontWeight: '600',
      },
      dark.muted,
    ),
    ...(brand.home
      ? [
          {
            kind: DASHBOARD_DESIGN_KINDS.LINK,
            id: 'foot-home',
            text: hostOf(brand.home),
            href: brand.home,
            style: {
              display: 'block',
              padding: '0 6px',
              color: light.muted,
              fontSize: '12px',
              lineHeight: '18px',
              textDecoration: 'underline',
            },
            dark: { color: dark.muted },
          },
        ]
      : []),
  ],
})

export const systemLetterDesign = (
  letter: DashboardSystemLetter,
  brand: DashboardSystemBrand,
): DashboardDesign => {
  const fonts = fontsOf(brand)
  const swaps = swapsOf(brand)

  return {
    preview: letter.preview,
    style: {
      backgroundColor: light.page,
      padding: brand.dots ? '20px 12px 40px' : '32px 12px 40px',
      color: light.ink,
      fontFamily: DASHBOARD_SYSTEM_SANS,
      fontSize: '15px',
      lineHeight: '24px',
    },
    dark: { backgroundColor: dark.page, color: dark.ink },
    ...(fonts.length > 0 ? { fonts } : {}),
    ...(swaps ? { css: swaps } : {}),
    body: [
      ...dotsOf(brand),
      {
        kind: DASHBOARD_DESIGN_KINDS.CONTAINER,
        id: 'card',
        style: {
          width: '100%',
          maxWidth: DASHBOARD_SYSTEM_WIDTH,
          backgroundColor: light.card,
          border: `2px solid ${light.edge}`,
          borderRadius: '6px',
          borderCollapse: 'separate',
          boxShadow: `3px 4px 0 0 ${light.edge}`,
        },
        dark: { backgroundColor: dark.card, borderColor: dark.edge },
        children: [headOf(brand), mainOf(letter)],
      },
      footOf(brand),
    ],
  }
}

const factTextOf = ({ label, value, href }: DashboardSystemLetterFact): string =>
  href ? `${label}: ${value} (${href})` : `${label}: ${value}`

export const systemLetterText = (
  letter: DashboardSystemLetter,
  brand: DashboardSystemBrand,
): string =>
  [
    letter.title,
    '',
    ...letter.lines,
    ...(letter.facts?.length ? ['', ...letter.facts.map(factTextOf)] : []),
    ...(letter.code ? ['', letter.code] : []),
    ...(letter.action ? ['', `${letter.action.label}: ${letter.action.href}`] : []),
    ...(letter.notes.length > 0 ? ['', ...letter.notes] : []),
    '',
    DASHBOARD_SYSTEM_TEXT_RULE,
    brand.home ? [brand.name, hostOf(brand.home)].join(DASHBOARD_SYSTEM_TEXT_JOIN) : brand.name,
  ].join('\n')

const htmlOf = (letter: DashboardSystemLetter, brand: DashboardSystemBrand): Promise<string> => {
  const key = JSON.stringify([letter, brand])
  const held = compiled.get(key)
  if (held) return held
  const made = compileDesign(systemLetterDesign(letter, brand)).then((body) => body.html)
  compiled.set(key, made)
  made.catch(() => compiled.delete(key))
  return made
}

const fittedTo = (
  letter: DashboardSystemLetter,
  values: Record<string, string>,
): DashboardSystemLetter => {
  const isSaid = (line: string): boolean => filledSlots(line, values, false).trim() !== ''
  const isKnown = ({ value }: DashboardSystemLetterFact): boolean =>
    slotsIn(value).every((slot) => Object.hasOwn(values, slot)) && isSaid(value)
  return {
    ...letter,
    lines: letter.lines.filter(isSaid),
    notes: letter.notes.filter(isSaid),
    ...(letter.facts ? { facts: letter.facts.filter(isKnown) } : {}),
  }
}

export const withSecretsHidden = (text: string): string =>
  text.replace(DASHBOARD_URL_PARAMETER, (whole: string, lead: string, name: string) =>
    dashboardActivityHides(name) ? `${lead}${name}=${DASHBOARD_SYSTEM_SECRET_MASK}` : whole,
  )

const keptValuesOf = (
  letter: DashboardSystemLetter,
  values: Record<string, string>,
): Record<string, string> => {
  const secrets = new Set([...slotsIn(letter.code ?? ''), ...(letter.hidden ?? [])])
  return Object.fromEntries(
    Object.entries(values).map(([slot, value]) => [
      slot,
      secrets.has(slot) ? DASHBOARD_SYSTEM_SECRET_MASK : withSecretsHidden(value),
    ]),
  )
}

export const systemLetterBody = async (
  written: DashboardSystemLetter,
  brand: DashboardSystemBrand,
  values: Record<string, string>,
): Promise<DashboardSystemLetterBody> => {
  const letter = fittedTo(written, values)
  const text = systemLetterText(letter, brand)
  const html = await htmlOf(letter, brand)
  const shown = keptValuesOf(letter, values)
  return {
    letter: letter.id,
    subject: filledSlots(letter.subject, values, false),
    text: filledSlots(text, values, false),
    html: filledSlots(html, values, true),
    kept: {
      subject: withSecretsHidden(filledSlots(letter.subject, shown, false)),
      text: withSecretsHidden(filledSlots(text, shown, false)),
      html: withSecretsHidden(filledSlots(html, shown, true)),
    },
  }
}

export const systemMailPreviews = async (): Promise<DashboardSystemMailPreview[]> => {
  const previews: DashboardSystemMailPreview[] = []
  for (const { letter, values } of DASHBOARD_SYSTEM_LETTER_SAMPLES) {
    const body = await systemLetterBody(letter, DASHBOARD_SYSTEM_PREVIEW_BRAND, values)
    previews.push({
      id: letter.id,
      file: dashboardSystemMailPreviewFile(letter.id),
      subject: body.subject,
      html: body.html,
    })
  }
  return previews
}
