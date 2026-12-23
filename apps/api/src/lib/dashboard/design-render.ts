import {
  DASHBOARD_DESIGN_BACKGROUNDS,
  DASHBOARD_DESIGN_BASE_TYPE,
  DASHBOARD_DESIGN_BLANK_LINES,
  DASHBOARD_DESIGN_BLOCK_MARK,
  DASHBOARD_DESIGN_BODY_CLASS,
  DASHBOARD_DESIGN_CENTRED,
  DASHBOARD_DESIGN_CODE_ALIASES,
  DASHBOARD_DESIGN_CODE_LANGUAGES,
  DASHBOARD_DESIGN_CODE_LINE_MAX,
  DASHBOARD_DESIGN_CODE_MARK_CLOSE,
  DASHBOARD_DESIGN_CODE_MARK_OPEN,
  DASHBOARD_DESIGN_CODE_MARKER,
  DASHBOARD_DESIGN_CODE_THEME,
  DASHBOARD_DESIGN_CODE_THEMES,
  DASHBOARD_DESIGN_CONTAINER_KINDS,
  DASHBOARD_DESIGN_FAMILY,
  DASHBOARD_DESIGN_FAMILY_KINDS,
  DASHBOARD_DESIGN_HEADING_TEXT,
  DASHBOARD_DESIGN_HEADINGS,
  DASHBOARD_DESIGN_CODE_SPACE,
  DASHBOARD_DESIGN_INVISIBLE_RUN,
  DASHBOARD_DESIGN_KINDS,
  DASHBOARD_DESIGN_LANGUAGE,
  DASHBOARD_DESIGN_MARGIN,
  DASHBOARD_DESIGN_MAX_WIDTH,
  DASHBOARD_DESIGN_OWN_LINE_KINDS,
  DASHBOARD_DESIGN_PAGE_CLASS,
  DASHBOARD_DESIGN_PAGE_MARK,
  DASHBOARD_DESIGN_PRELOADS,
  DASHBOARD_DESIGN_PROPS,
  DASHBOARD_DESIGN_RAW_MARK,
  DASHBOARD_DESIGN_REACT_MARKS,
  DASHBOARD_DESIGN_SCHEME_METAS,
  DASHBOARD_DESIGN_SCHEMES,
  DASHBOARD_DESIGN_SLOT_PARTS,
  DASHBOARD_DESIGN_TEXT_SELECTORS,
  DASHBOARD_DESIGN_VARIABLE_MARK,
  DASHBOARD_DESIGN_WHOLE_SLOT,
} from '#api/constants/dashboard-design'
import { DASHBOARD_SLOT } from '#api/constants/dashboard-emails'
import { LINE_BREAKS, TRAILING_BLANKS } from '#api/constants/generals'
import { valuesOf } from '#api/constants/sets'
import { designFontsCss, designWithFontFallbacks } from '#api/lib/dashboard/design-fonts'
import { loadDesignKit } from '#api/lib/dashboard/design-kit'
import {
  designClassOf,
  designIsSchemed,
  designPageIsDark,
  designRulesCss,
} from '#api/lib/dashboard/design-rules'
import { slotsIn } from '#api/lib/dashboard/slots'
import type {
  DashboardDesign,
  DashboardDesignBlock,
  DashboardDesignCompiled,
  DashboardDesignCompileOptions,
} from '#api/types/interfaces/dashboard-design'
import type {
  DashboardDesignCodeThemeLook,
  DashboardDesignScope,
  DashboardDesignUsed,
} from '#api/types/interfaces/dashboard-design-kit'
import type {
  DashboardDesignCodeLanguage,
  DashboardDesignCodeTheme,
  DashboardDesignKind,
  DashboardDesignStyle,
  DashboardDesignTextOptions,
} from '#api/types/types/dashboard-design'
import type { ReactElement, ReactNode } from 'react'

const usedIn = (blocks: DashboardDesignBlock[]): DashboardDesignUsed =>
  blocks.reduce<DashboardDesignUsed>(
    (used, block) => {
      const inside = usedIn(block.children ?? [])
      return {
        code: used.code || inside.code || block.kind === DASHBOARD_DESIGN_KINDS.CODE_BLOCK,
        markdown:
          used.markdown || inside.markdown || block.kind === DASHBOARD_DESIGN_KINDS.MARKDOWN,
      }
    },
    { code: false, markdown: false },
  )

const lineNodes = ({ kit, marks }: DashboardDesignScope, line: string): ReactNode[] => {
  if (!marks) return [line]
  return line
    .split(DASHBOARD_DESIGN_SLOT_PARTS)
    .filter((part) => part !== '')
    .map((part) =>
      DASHBOARD_DESIGN_WHOLE_SLOT.test(part)
        ? kit.createElement(
            'span',
            { [DASHBOARD_DESIGN_VARIABLE_MARK]: slotsIn(part)[0] ?? '' },
            part,
          )
        : part,
    )
}

const textNodes = (scope: DashboardDesignScope, text: string): ReactNode[] =>
  text
    .replace(LINE_BREAKS, '\n')
    .split('\n')
    .flatMap((line, index) => [
      ...(index === 0 ? [] : [scope.kit.createElement('br')]),
      ...lineNodes(scope, line),
    ])

const codeLanguageOf = (value: string | undefined): DashboardDesignCodeLanguage => {
  const name = (value ?? '').trim().toLowerCase()
  const known = valuesOf(DASHBOARD_DESIGN_CODE_LANGUAGES).find((language) => language === name)
  if (known) return known
  return Object.hasOwn(DASHBOARD_DESIGN_CODE_ALIASES, name)
    ? (DASHBOARD_DESIGN_CODE_ALIASES[name] ?? DASHBOARD_DESIGN_CODE_LANGUAGES.TEXT)
    : DASHBOARD_DESIGN_CODE_LANGUAGES.TEXT
}

const codeLanguageShown = (code: string, given: string | undefined): DashboardDesignCodeLanguage =>
  code.split('\n').some((line) => line.length > DASHBOARD_DESIGN_CODE_LINE_MAX)
    ? DASHBOARD_DESIGN_CODE_LANGUAGES.TEXT
    : codeLanguageOf(given)

const codeThemeOf = (
  themes: Record<DashboardDesignCodeTheme, DashboardDesignCodeThemeLook>,
  value: string | undefined,
): DashboardDesignCodeThemeLook => {
  const known = valuesOf(DASHBOARD_DESIGN_CODE_THEMES).find((theme) => theme === value)
  return themes[known ?? DASHBOARD_DESIGN_CODE_THEME]
}

const markedCode = (text: string): string =>
  text
    .replace(LINE_BREAKS, '\n')
    .replace(
      DASHBOARD_SLOT,
      (_whole: string, name: string) =>
        `${DASHBOARD_DESIGN_CODE_MARK_OPEN}${name}${DASHBOARD_DESIGN_CODE_MARK_CLOSE}`,
    )

const unmarkedCode = (text: string): string =>
  text.replace(DASHBOARD_DESIGN_CODE_MARKER, (_mark: string, name: string) => `{{${name}}}`)

const propsOf = (block: DashboardDesignBlock): Record<string, unknown> => {
  const held: Record<string, unknown> = { ...block }
  return Object.fromEntries(
    Object.entries(DASHBOARD_DESIGN_PROPS).flatMap(([field, prop]) =>
      held[field] === undefined ? [] : [[prop, held[field]]],
    ),
  )
}

const classedOf = (block: DashboardDesignBlock): Record<string, unknown> => {
  const name = designClassOf(block)
  return name === null ? {} : { className: name }
}

const holdsBlocks = (kind: DashboardDesignKind): boolean =>
  DASHBOARD_DESIGN_CONTAINER_KINDS.includes(kind)

const rawOf = ({ kit, marks }: DashboardDesignScope, block: DashboardDesignBlock): ReactNode =>
  kit.createElement('div', {
    key: block.id,
    ...(marks ? { [DASHBOARD_DESIGN_BLOCK_MARK]: block.id, [DASHBOARD_DESIGN_RAW_MARK]: '' } : {}),
    ...classedOf(block),
    ...(block.align === undefined ? {} : { align: block.align }),
    ...(block.style === undefined ? {} : { style: block.style }),
    dangerouslySetInnerHTML: { __html: block.text ?? '' },
  })

const elementOf =
  (scope: DashboardDesignScope) =>
  (block: DashboardDesignBlock): ReactNode => {
    const { kit, marks } = scope
    if (block.kind === DASHBOARD_DESIGN_KINDS.HTML) return rawOf(scope, block)
    const marked = marks ? { [DASHBOARD_DESIGN_BLOCK_MARK]: block.id } : {}
    const classed = classedOf(block)
    const Component = kit.components[block.kind]
    if (!Component) return null
    if (block.kind === DASHBOARD_DESIGN_KINDS.CODE_BLOCK) {
      if (!kit.themes) return null
      const code = markedCode(block.text ?? '')
      return kit.createElement(
        'div',
        { key: block.id, ...marked, ...classed },
        kit.createElement(Component, {
          code,
          language: codeLanguageShown(code, block.language),
          theme: codeThemeOf(kit.themes, block.theme),
          lineNumbers: block.lineNumbers === true,
          style: block.style,
        }),
      )
    }
    if (block.kind === DASHBOARD_DESIGN_KINDS.MARKDOWN) {
      return kit.createElement(
        Component,
        {
          key: block.id,
          ...marked,
          ...classed,
          ...(block.align === undefined ? {} : { align: block.align }),
          markdownContainerStyles: block.style,
        },
        (block.text ?? '').replace(LINE_BREAKS, '\n'),
      )
    }
    const props = { ...propsOf(block), ...marked, ...classed, key: block.id }
    if (holdsBlocks(block.kind)) {
      return kit.createElement(Component, props, ...(block.children ?? []).map(elementOf(scope)))
    }
    const element =
      block.text === undefined
        ? kit.createElement(Component, props)
        : kit.createElement(Component, props, ...textNodes(scope, block.text))
    return scope.plain && DASHBOARD_DESIGN_OWN_LINE_KINDS.includes(block.kind)
      ? kit.createElement('p', { key: block.id }, element)
      : element
  }

const withBaseType = (
  blocks: DashboardDesignBlock[],
  style: DashboardDesignStyle,
): DashboardDesignBlock[] => {
  const base: DashboardDesignStyle = Object.fromEntries(
    DASHBOARD_DESIGN_BASE_TYPE.flatMap((key) => {
      const value = style[key]
      return value === undefined ? [] : [[key, value]]
    }),
  )
  if (Object.keys(base).length === 0) return blocks
  const family = style[DASHBOARD_DESIGN_FAMILY]
  const inherited = (kind: DashboardDesignKind): DashboardDesignStyle | null => {
    if (kind === DASHBOARD_DESIGN_KINDS.TEXT) return base
    return DASHBOARD_DESIGN_FAMILY_KINDS.includes(kind) && family !== undefined
      ? { [DASHBOARD_DESIGN_FAMILY]: family }
      : null
  }
  const walk = (list: DashboardDesignBlock[]): DashboardDesignBlock[] =>
    list.map((block) => {
      if (block.children) return { ...block, children: walk(block.children) }
      const from = inherited(block.kind)
      return from ? { ...block, style: { ...from, ...block.style } } : block
    })
  return walk(blocks)
}

const wrapperStyle = (style: DashboardDesignStyle): DashboardDesignStyle =>
  style[DASHBOARD_DESIGN_MAX_WIDTH] !== undefined && style[DASHBOARD_DESIGN_MARGIN] === undefined
    ? { [DASHBOARD_DESIGN_MARGIN]: DASHBOARD_DESIGN_CENTRED, ...style }
    : style

const pageOf = (scope: DashboardDesignScope, design: DashboardDesign): ReactElement => {
  const { kit, marks } = scope
  const style = design.style ?? {}
  const styled = Object.keys(style).length > 0
  const dark = designPageIsDark(design)
  if (!styled && !dark) {
    return kit.createElement(kit.frame.Body, null, ...design.body.map(elementOf(scope)))
  }
  const [background] = DASHBOARD_DESIGN_BACKGROUNDS.flatMap((key) => {
    const value = style[key]
    return value === undefined ? [] : [String(value)]
  })
  const outer = {
    ...(dark ? { className: DASHBOARD_DESIGN_BODY_CLASS } : {}),
    ...(background === undefined ? {} : { style: { backgroundColor: background } }),
  }
  return kit.createElement(
    kit.frame.Body,
    Object.keys(outer).length === 0 ? null : outer,
    kit.createElement(
      kit.frame.Section,
      {
        ...(styled ? { style: wrapperStyle(style) } : {}),
        ...(marks ? { [DASHBOARD_DESIGN_PAGE_MARK]: '' } : {}),
        ...(dark ? { className: DASHBOARD_DESIGN_PAGE_CLASS } : {}),
      },
      ...withBaseType(design.body, style).map(elementOf(scope)),
    ),
  )
}

const headOf = ({ kit }: DashboardDesignScope, design: DashboardDesign): ReactElement => {
  const fonts = design.fonts ?? []
  const own = design.css ?? ''
  const sheets = [
    fonts.length === 0 ? '' : designFontsCss(fonts),
    designRulesCss(design),
    own.trim() === '' ? '' : own,
  ]
  return kit.createElement(
    kit.frame.Head,
    null,
    ...(designIsSchemed(design)
      ? DASHBOARD_DESIGN_SCHEME_METAS.map((name) =>
          kit.createElement('meta', { name, content: DASHBOARD_DESIGN_SCHEMES }),
        )
      : []),
    ...sheets
      .filter((sheet) => sheet !== '')
      .map((sheet) => kit.createElement('style', null, sheet)),
  )
}

const treeOf = (scope: DashboardDesignScope, design: DashboardDesign): ReactElement => {
  const { kit } = scope
  return kit.createElement(
    kit.frame.Html,
    { lang: DASHBOARD_DESIGN_LANGUAGE },
    headOf(scope, design),
    design.preview ? kit.createElement(kit.frame.Preview, null, design.preview) : null,
    pageOf(scope, design),
  )
}

const textOptions = (): DashboardDesignTextOptions => ({
  wordwrap: false,
  selectors: [
    ...valuesOf(DASHBOARD_DESIGN_HEADINGS).map((selector) => ({
      selector,
      options: DASHBOARD_DESIGN_HEADING_TEXT,
    })),
    ...DASHBOARD_DESIGN_TEXT_SELECTORS,
  ],
})

const tidyHtml = (html: string): string =>
  unmarkedCode(html.replace(DASHBOARD_DESIGN_REACT_MARKS, '').replace(DASHBOARD_DESIGN_PRELOADS, ''))

const tidyText = (text: string): string =>
  unmarkedCode(text)
    .replace(DASHBOARD_DESIGN_CODE_SPACE, ' ')
    .replace(DASHBOARD_DESIGN_INVISIBLE_RUN, '')
    .split('\n')
    .map((line) => line.replace(TRAILING_BLANKS, '$1'))
    .join('\n')
    .replace(DASHBOARD_DESIGN_BLANK_LINES, '\n\n')
    .trim()

export const compileDesign = async (
  design: DashboardDesign,
  options: DashboardDesignCompileOptions = {},
): Promise<DashboardDesignCompiled> => {
  const kit = await loadDesignKit(usedIn(design.body))
  const shown = designWithFontFallbacks(design)
  const tree = treeOf({ kit, marks: options.marks === true }, shown)
  const lines = treeOf({ kit, marks: false, plain: true }, shown)
  const [html, lined] = await Promise.all([kit.render(tree), kit.render(lines)])
  return { html: tidyHtml(html), text: tidyText(kit.text(lined, textOptions())) }
}
