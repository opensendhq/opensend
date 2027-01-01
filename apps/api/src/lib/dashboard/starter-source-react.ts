import {
  DASHBOARD_STARTER_SOURCE_INDENT,
  DASHBOARD_STARTER_SOURCE_REACT_ATTRIBUTES,
  DASHBOARD_STARTER_SOURCE_REACT_BODY_STYLE,
  DASHBOARD_STARTER_SOURCE_REACT_BREAK,
  DASHBOARD_STARTER_SOURCE_REACT_DARK,
  DASHBOARD_STARTER_SOURCE_REACT_ESCAPED,
  DASHBOARD_STARTER_SOURCE_REACT_ESCAPES,
  DASHBOARD_STARTER_SOURCE_REACT_FONTS,
  DASHBOARD_STARTER_SOURCE_REACT_FRAME,
  DASHBOARD_STARTER_SOURCE_REACT_MONO,
  DASHBOARD_STARTER_SOURCE_REACT_NUMBERED,
  DASHBOARD_STARTER_SOURCE_REACT_OTHER_QUOTE,
  DASHBOARD_STARTER_SOURCE_REACT_PACKAGE,
  DASHBOARD_STARTER_SOURCE_REACT_PAGE_STYLE,
  DASHBOARD_STARTER_SOURCE_REACT_QUOTE,
  DASHBOARD_STARTER_SOURCE_REACT_SHORT_NAME,
  DASHBOARD_STARTER_SOURCE_REACT_SLOT_CLOSING,
  DASHBOARD_STARTER_SOURCE_REACT_SLOT_OPENING,
  DASHBOARD_STARTER_SOURCE_REACT_SPACE,
  DASHBOARD_STARTER_SOURCE_REACT_STRING_ESCAPED,
  DASHBOARD_STARTER_SOURCE_REACT_STYLES,
  DASHBOARD_STARTER_SOURCE_REACT_SUFFIX,
  DASHBOARD_STARTER_SOURCE_REACT_TEMPLATE_ESCAPED,
  DASHBOARD_STARTER_SOURCE_WIDTH,
} from '#api/constants/dashboard-starter-source'
import {
  DASHBOARD_DESIGN_BACKGROUND_COLOUR,
  DASHBOARD_DESIGN_BASE_TYPE,
  DASHBOARD_DESIGN_BODY_CLASS,
  DASHBOARD_DESIGN_FAMILY,
  DASHBOARD_DESIGN_FAMILY_KINDS,
  DASHBOARD_DESIGN_KINDS,
  DASHBOARD_DESIGN_LANGUAGE,
  DASHBOARD_DESIGN_PAGE_CLASS,
  DASHBOARD_DESIGN_SCHEME_METAS,
  DASHBOARD_DESIGN_SCHEMES,
  DASHBOARD_DESIGN_SLOT_PARTS,
  DASHBOARD_DESIGN_WHOLE_SLOT,
} from '#api/constants/dashboard-design'
import type {
  DashboardStarterSourceElement,
  DashboardStarterSourceStyle,
} from '#api/types/interfaces/dashboard-starter-source'
import type { DashboardDesign, DashboardDesignBlock } from '#api/types/interfaces/dashboard-design'
import type { DashboardStarterSourceChild } from '#api/types/types/dashboard-starter-source'
import type { DashboardStarterSpec } from '#api/types/interfaces/dashboard-starters'
import { designClassOf, designRulesCss } from '#api/lib/dashboard/design-rules'
import type { DashboardDesignStyle } from '#api/types/types/dashboard-design'
import { starterSourceCss } from '#api/lib/dashboard/starter-source-html'
import { starterSampleOf } from '#api/lib/dashboard/starter-samples'
import { sdkPascal } from '#api/lib/sdk-languages/model'
import { slotsIn } from '#api/lib/dashboard/slots'

const indented = (line: string, depth: number): string =>
  `${DASHBOARD_STARTER_SOURCE_INDENT.repeat(depth)}${line}`

const fits = (line: string): boolean => line.length <= DASHBOARD_STARTER_SOURCE_WIDTH

const camel = (id: string): string => {
  const name = sdkPascal(id)
  return `${name.charAt(0).toLowerCase()}${name.slice(1)}`
}

const quoted = (value: string): string =>
  value.includes(DASHBOARD_STARTER_SOURCE_REACT_QUOTE) &&
  !value.includes(DASHBOARD_STARTER_SOURCE_REACT_OTHER_QUOTE)
    ? JSON.stringify(value)
    : `'${value.replace(DASHBOARD_STARTER_SOURCE_REACT_STRING_ESCAPED, '\\$&')}'`

const entry = (name: string, value: string, depth: number): string[] => {
  const line = indented(`${name}: ${value},`, depth)
  return fits(line) || name.length <= DASHBOARD_STARTER_SOURCE_REACT_SHORT_NAME
    ? [line]
    : [indented(`${name}:`, depth), indented(`${value},`, depth + 1)]
}

const withBaseType = (
  block: DashboardDesignBlock,
  page: DashboardDesignStyle,
): DashboardDesignStyle => {
  const taken = DASHBOARD_DESIGN_BASE_TYPE.filter(
    (key) =>
      page[key] !== undefined &&
      (block.kind === DASHBOARD_DESIGN_KINDS.TEXT ||
        (key === DASHBOARD_DESIGN_FAMILY && DASHBOARD_DESIGN_FAMILY_KINDS.includes(block.kind))),
  )
  return {
    ...Object.fromEntries(taken.map((key) => [key, page[key] ?? ''])),
    ...block.style,
  }
}

const everyBlock = (blocks: DashboardDesignBlock[]): DashboardDesignBlock[] =>
  blocks.flatMap((block) => [block, ...everyBlock(block.children ?? [])])

const stylesOf = (design: DashboardDesign): DashboardStarterSourceStyle[] => {
  const page = design.style ?? {}
  const styled: [string, DashboardDesignStyle][] = [
    [
      DASHBOARD_STARTER_SOURCE_REACT_BODY_STYLE,
      { [DASHBOARD_DESIGN_BACKGROUND_COLOUR]: page[DASHBOARD_DESIGN_BACKGROUND_COLOUR] ?? '' },
    ],
    [DASHBOARD_STARTER_SOURCE_REACT_PAGE_STYLE, page],
    ...everyBlock(design.body).map((block): [string, DashboardDesignStyle] => [
      block.id,
      withBaseType(block, page),
    ]),
  ]
  const shared = styled
    .filter(([, style]) => Object.keys(style).length > 0)
    .reduce<DashboardStarterSourceStyle[]>((found, [id, style]) => {
      const base = camel(id.replace(DASHBOARD_STARTER_SOURCE_REACT_NUMBERED, ''))
      const same = found.find(
        (other) => other.base === base && JSON.stringify(other.style) === JSON.stringify(style),
      )
      if (same) same.ids.push(id)
      else found.push({ name: camel(id), base, ids: [id], style })
      return found
    }, [])
  return shared.map((style) =>
    shared.filter(({ base, name }) => base === style.base || name === style.base).length === 1
      ? { ...style, name: style.base }
      : style,
  )
}

const fontsOf = (styles: DashboardStarterSourceStyle[], body: string): Map<string, string> => {
  const [bodyFont = '', headingFont = '', monoFont = ''] = DASHBOARD_STARTER_SOURCE_REACT_FONTS
  const families = styles.flatMap(({ style }) => {
    const family = style[DASHBOARD_DESIGN_FAMILY]
    return family === undefined ? [] : [String(family)]
  })
  const nameOf = (family: string): string => {
    if (family === body) return bodyFont
    return family.endsWith(DASHBOARD_STARTER_SOURCE_REACT_MONO) ? monoFont : headingFont
  }
  return new Map([...new Set(families)].map((family) => [family, nameOf(family)]))
}

const words = (text: string): string =>
  text
    .split(DASHBOARD_DESIGN_SLOT_PARTS)
    .map((part) =>
      DASHBOARD_DESIGN_WHOLE_SLOT.test(part)
        ? `{${slotsIn(part)[0] ?? ''}}`
        : part.replace(
            DASHBOARD_STARTER_SOURCE_REACT_ESCAPED,
            (mark) => DASHBOARD_STARTER_SOURCE_REACT_ESCAPES[mark] ?? mark,
          ),
    )
    .join('')

const attribute = (name: string, value: string | number): string => {
  if (typeof value === 'number') return `${name}={${value}}`
  if (DASHBOARD_DESIGN_WHOLE_SLOT.test(value)) return `${name}={${slotsIn(value)[0] ?? ''}}`
  if (slotsIn(value).length === 0) return `${name}=${JSON.stringify(value)}`
  const filled = value
    .split(DASHBOARD_DESIGN_SLOT_PARTS)
    .map((part) =>
      DASHBOARD_DESIGN_WHOLE_SLOT.test(part)
        ? `\${${slotsIn(part)[0] ?? ''}}`
        : part.replace(DASHBOARD_STARTER_SOURCE_REACT_TEMPLATE_ESCAPED, '\\$&'),
    )
    .join('')
  return `${name}={\`${filled}\`}`
}

const looked = (
  className: string | null,
  id: string,
  styles: DashboardStarterSourceStyle[],
): string[] => {
  const style = styles.find(({ ids }) => ids.includes(id))
  return [
    ...(className === null ? [] : [attribute('className', className)]),
    ...(style ? [`style={${DASHBOARD_STARTER_SOURCE_REACT_STYLES}.${style.name}}`] : []),
  ]
}

const elementOf =
  (styles: DashboardStarterSourceStyle[]) =>
  (block: DashboardDesignBlock): DashboardStarterSourceElement => {
    const held: Record<string, unknown> = { ...block }
    return {
      tag: block.kind,
      attributes: [
        ...DASHBOARD_STARTER_SOURCE_REACT_ATTRIBUTES.flatMap((name) => {
          const value = held[name]
          return typeof value === 'string' || typeof value === 'number'
            ? [attribute(name, value)]
            : []
        }),
        ...looked(designClassOf(block), block.id, styles),
      ],
      children: [
        ...(block.text ?? '')
          .split('\n')
          .flatMap((line, index): DashboardStarterSourceChild[] => [
            ...(index === 0
              ? []
              : [{ tag: DASHBOARD_STARTER_SOURCE_REACT_BREAK, attributes: [], children: [] }]),
            ...(line === '' ? [] : [words(line)]),
          ]),
        ...(block.children ?? []).map(elementOf(styles)),
      ],
    }
  }

const treeOf = (
  design: DashboardDesign,
  styles: DashboardStarterSourceStyle[],
): DashboardStarterSourceElement => ({
  tag: 'Html',
  attributes: [attribute('lang', DASHBOARD_DESIGN_LANGUAGE)],
  children: [
    {
      tag: 'Head',
      attributes: [],
      children: [
        ...DASHBOARD_DESIGN_SCHEME_METAS.map((name) => ({
          tag: 'meta',
          attributes: [attribute('name', name), attribute('content', DASHBOARD_DESIGN_SCHEMES)],
          children: [],
        })),
        {
          tag: 'style',
          attributes: [
            `dangerouslySetInnerHTML={{ __html: ${DASHBOARD_STARTER_SOURCE_REACT_DARK} }}`,
          ],
          children: [],
        },
      ],
    },
    { tag: 'Preview', attributes: [], children: [words(design.preview ?? '')] },
    {
      tag: 'Body',
      attributes: looked(
        DASHBOARD_DESIGN_BODY_CLASS,
        DASHBOARD_STARTER_SOURCE_REACT_BODY_STYLE,
        styles,
      ),
      children: [
        {
          tag: 'Section',
          attributes: looked(
            DASHBOARD_DESIGN_PAGE_CLASS,
            DASHBOARD_STARTER_SOURCE_REACT_PAGE_STYLE,
            styles,
          ),
          children: design.body.map(elementOf(styles)),
        },
      ],
    },
  ],
})

const filled = (text: string, depth: number): string[] => {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    if (line === '') {
      line = word
      continue
    }
    if (fits(indented(`${line} ${word}`, depth))) {
      line = `${line} ${word}`
      continue
    }
    const lost =
      line.endsWith(DASHBOARD_STARTER_SOURCE_REACT_SLOT_CLOSING) ||
      word.startsWith(DASHBOARD_STARTER_SOURCE_REACT_SLOT_OPENING)
    lines.push(indented(lost ? `${line}${DASHBOARD_STARTER_SOURCE_REACT_SPACE}` : line, depth))
    line = word
  }
  return [...lines, indented(line, depth)]
}

const drawn = (element: DashboardStarterSourceChild, depth: number): string[] => {
  if (typeof element === 'string') return filled(element, depth)
  const { tag, attributes, children } = element
  const closed = children.length === 0
  const line = indented(`<${[tag, ...attributes].join(' ')}${closed ? ' />' : '>'}`, depth)
  const opening = fits(line)
    ? [line]
    : [
        indented(`<${tag}`, depth),
        ...attributes.map((each) => indented(each, depth + 1)),
        indented(closed ? '/>' : '>', depth),
      ]
  if (closed) return opening
  const [only] = children
  const short = `${line}${typeof only === 'string' ? only : ''}</${tag}>`
  return children.length === 1 &&
    typeof only === 'string' &&
    attributes.length < 2 &&
    only.split(DASHBOARD_STARTER_SOURCE_REACT_SLOT_OPENING).length <= 2 &&
    fits(short)
    ? [short]
    : [
        ...opening,
        ...children.flatMap((child) => drawn(child, depth + 1)),
        indented(`</${tag}>`, depth),
      ]
}

const listed = (opening: string, names: string[], closing: string): string[] => {
  const line = `${opening} ${names.join(', ')} ${closing}`
  return fits(line) ? [line] : [opening, ...names.map((name) => indented(`${name},`, 1)), closing]
}

const styleLines = (
  { name, style }: DashboardStarterSourceStyle,
  fonts: Map<string, string>,
): string[] => {
  const held = Object.entries(style).map(([key, value]): [string, string] => [
    key,
    key === DASHBOARD_DESIGN_FAMILY
      ? (fonts.get(String(value)) ?? quoted(String(value)))
      : typeof value === 'number'
        ? String(value)
        : quoted(value),
  ])
  const line = indented(
    `${name}: { ${held.map(([key, value]) => `${key}: ${value}`).join(', ')} },`,
    1,
  )
  return fits(line)
    ? [line]
    : [
        indented(`${name}: {`, 1),
        ...held.flatMap(([key, value]) => entry(key, value, 2)),
        indented('},', 1),
      ]
}

const fontLines = (fonts: Map<string, string>): string[] =>
  [...fonts].flatMap(([family, name]) => {
    const line = `const ${name} = ${quoted(family)}`
    return [...(fits(line) ? [line] : [`const ${name} =`, indented(quoted(family), 1)]), '']
  })

export const starterSourceReact = (spec: DashboardStarterSpec, design: DashboardDesign): string => {
  const name = `${sdkPascal(spec.slug)}${DASHBOARD_STARTER_SOURCE_REACT_SUFFIX}`
  const props = `${name}Props`
  const styles = stylesOf(design)
  const fonts = fontsOf(styles, String(design.style?.[DASHBOARD_DESIGN_FAMILY] ?? ''))
  const used = new Set(slotsIn(JSON.stringify([design.preview, design.body])))
  const variables = spec.variables.filter((variable) => used.has(variable.name))
  const parts = [
    ...new Set([
      ...DASHBOARD_STARTER_SOURCE_REACT_FRAME,
      ...everyBlock(design.body).map((block) => block.kind),
    ]),
  ].sort()
  return [
    ...listed('import {', parts, `} from '${DASHBOARD_STARTER_SOURCE_REACT_PACKAGE}'`),
    "import type { CSSProperties } from 'react'",
    '',
    `interface ${props} {`,
    ...variables.map((variable) => indented(`${variable.name}: string`, 1)),
    '}',
    '',
    ...listed(
      `export function ${name}({`,
      variables.map((variable) => variable.name),
      `}: ${props}) {`,
    ),
    indented('return (', 1),
    ...drawn(treeOf(design, styles), 2),
    indented(')', 1),
    '}',
    '',
    `${name}.PreviewProps = {`,
    ...variables.flatMap((variable) =>
      entry(variable.name, quoted(starterSampleOf(spec, variable)), 1),
    ),
    `} satisfies ${props}`,
    '',
    `export default ${name}`,
    '',
    ...fontLines(fonts),
    `const ${DASHBOARD_STARTER_SOURCE_REACT_STYLES} = {`,
    ...styles.flatMap((style) => styleLines(style, fonts)),
    '} satisfies Record<string, CSSProperties>',
    '',
    `const ${DASHBOARD_STARTER_SOURCE_REACT_DARK} = \`${starterSourceCss(designRulesCss(design)).join('\n')}\``,
  ].join('\n')
}
