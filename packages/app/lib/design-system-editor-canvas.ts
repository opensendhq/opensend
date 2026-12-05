import {
  DESIGN_SYSTEM_EDITOR_CANVAS_BASE,
  DESIGN_SYSTEM_EDITOR_CANVAS_ESCAPED,
  DESIGN_SYSTEM_EDITOR_CANVAS_ESCAPES,
  DESIGN_SYSTEM_EDITOR_CANVAS_FULL,
  DESIGN_SYSTEM_EDITOR_CANVAS_LABEL,
  DESIGN_SYSTEM_EDITOR_CANVAS_TABLE,
  DESIGN_SYSTEM_EDITOR_CANVAS_TYPE,
  DESIGN_SYSTEM_EDITOR_CANVAS_UNITLESS,
} from '@/constants/design-system-editor-canvas'
import { designNewBlock } from '@/lib/dashboard-design'
import type { DesignSystemEditorCanvasChip } from '@/types/interfaces/design-system-editor-canvas'
import {
  DASHBOARD_DESIGN_BLOCK_MARK,
  DASHBOARD_DESIGN_HEADINGS,
  DASHBOARD_DESIGN_KINDS,
  DASHBOARD_DESIGN_PAGE_MARK,
  DASHBOARD_DESIGN_SLOT_PARTS,
  DASHBOARD_DESIGN_STYLE_CAPITAL,
  DASHBOARD_DESIGN_VARIABLE_MARK,
} from '@repo/api/constants/dashboard-design'
import type { DashboardDesignBlock } from '@repo/api/types/interfaces/dashboard-design'
import type { DashboardDesignStyle } from '@repo/api/types/types/dashboard-design'

const escaped = (value: string): string =>
  value.replace(
    DESIGN_SYSTEM_EDITOR_CANVAS_ESCAPED,
    (char) => DESIGN_SYSTEM_EDITOR_CANVAS_ESCAPES[char] ?? char,
  )

const cssOf = (style: DashboardDesignStyle): string =>
  Object.entries(style)
    .map(([name, value]) => {
      const property = name.replace(
        DASHBOARD_DESIGN_STYLE_CAPITAL,
        (letter) => `-${letter.toLowerCase()}`,
      )
      const plain = typeof value === 'string' || DESIGN_SYSTEM_EDITOR_CANVAS_UNITLESS.includes(name)
      return `${property}:${plain ? value : `${value}px`}`
    })
    .join(';')

const styled = (style: DashboardDesignStyle): string => {
  const css = cssOf(style)
  return css ? ` style="${escaped(css)}"` : ''
}

const textOf = (text: string): string =>
  text
    .split('\n')
    .map((line) =>
      line
        .split(DASHBOARD_DESIGN_SLOT_PARTS)
        .map((part, index) =>
          index % 2 === 1
            ? `<span ${DASHBOARD_DESIGN_VARIABLE_MARK}="${escaped(part.slice(2, -2).trim())}">${escaped(part)}</span>`
            : escaped(part),
        )
        .join(''),
    )
    .join('<br/>')

const baseType = (page: DashboardDesignStyle): DashboardDesignStyle =>
  Object.fromEntries(
    DESIGN_SYSTEM_EDITOR_CANVAS_TYPE.flatMap((name) => {
      const value = page[name]
      return value === undefined ? [] : [[name, value]]
    }),
  )

const blockOf = (block: DashboardDesignBlock, page: DashboardDesignStyle): string => {
  const inherited = block.kind === DASHBOARD_DESIGN_KINDS.TEXT ? baseType(page) : {}
  const style = {
    ...DESIGN_SYSTEM_EDITOR_CANVAS_BASE[block.kind],
    ...inherited,
    ...block.style,
  }
  const marks = ` ${DASHBOARD_DESIGN_BLOCK_MARK}="${escaped(block.id)}"${styled(style)}`
  const inside = (block.children ?? []).map((child) => blockOf(child, page)).join('')
  const text = textOf(block.text ?? '')
  const link = `href="${escaped(block.href ?? '')}"${marks} target="_blank"`

  switch (block.kind) {
    case DASHBOARD_DESIGN_KINDS.SECTION:
    case DASHBOARD_DESIGN_KINDS.CONTAINER:
      return `<table ${DESIGN_SYSTEM_EDITOR_CANVAS_TABLE}${marks}><tbody><tr><td>${inside}</td></tr></tbody></table>`
    case DASHBOARD_DESIGN_KINDS.ROW:
      return `<table ${DESIGN_SYSTEM_EDITOR_CANVAS_TABLE}${marks}><tbody${DESIGN_SYSTEM_EDITOR_CANVAS_FULL}><tr${DESIGN_SYSTEM_EDITOR_CANVAS_FULL}>${inside}</tr></tbody></table>`
    case DASHBOARD_DESIGN_KINDS.COLUMN:
      return `<td${marks}>${inside}</td>`
    case DASHBOARD_DESIGN_KINDS.HEADING: {
      const tag = block.as ?? DASHBOARD_DESIGN_HEADINGS.H1
      return `<${tag}${marks}>${text}</${tag}>`
    }
    case DASHBOARD_DESIGN_KINDS.BUTTON:
      return `<a ${link}><span></span><span style="${DESIGN_SYSTEM_EDITOR_CANVAS_LABEL}">${text}</span><span></span></a>`
    case DASHBOARD_DESIGN_KINDS.LINK:
      return `<a ${link}>${text}</a>`
    case DASHBOARD_DESIGN_KINDS.IMG:
      return `<img${marks} alt="${escaped(block.alt ?? '')}" src="${escaped(block.src ?? '')}"${block.width === undefined ? '' : ` width="${block.width}"`}${block.height === undefined ? '' : ` height="${block.height}"`}/>`
    case DASHBOARD_DESIGN_KINDS.HR:
      return `<hr${marks}/>`
    case DASHBOARD_DESIGN_KINDS.CODE_BLOCK:
      return `<div${marks}><pre><code>${text}</code></pre></div>`
    case DASHBOARD_DESIGN_KINDS.CODE_INLINE:
      return `<code${marks}>${text}</code>`
    case DASHBOARD_DESIGN_KINDS.MARKDOWN:
      return `<div${marks}>${text}</div>`
    default:
      return `<p${marks}>${text}</p>`
  }
}

export const designSystemEditorCanvasHtml = (
  body: DashboardDesignBlock[],
  page: DashboardDesignStyle,
): string => {
  const ground: DashboardDesignStyle =
    page.backgroundColor === undefined ? {} : { backgroundColor: page.backgroundColor }
  const blocks = body.map((block) => blockOf(block, page)).join('')
  return `<!DOCTYPE html><html><head></head><body${styled(ground)}><table ${DESIGN_SYSTEM_EDITOR_CANVAS_TABLE} ${DASHBOARD_DESIGN_PAGE_MARK}=""${styled({ margin: '0 auto', ...page })}><tbody><tr><td>${blocks}</td></tr></tbody></table></body></html>`
}

export const designSystemEditorCanvasBlock = (
  chip: DesignSystemEditorCanvasChip,
): DashboardDesignBlock => {
  const block = designNewBlock(chip.kind)
  if (!chip.columns) return block
  return {
    ...block,
    children: Array.from({ length: chip.columns }, () => ({
      ...designNewBlock(DASHBOARD_DESIGN_KINDS.COLUMN),
      children: [designNewBlock(DASHBOARD_DESIGN_KINDS.TEXT)],
    })),
  }
}
