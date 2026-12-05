import { DOCS_FENCE, DOCS_INSIDE, DOCS_MARKDOWN_GAP, DOCS_TABLE_BAR, DOCS_TABLE_RULE } from '@/constants/docs'
import {
  SITE_MARKDOWN_BLOCK_TAGS,
  SITE_MARKDOWN_BOUNDARY_END,
  SITE_MARKDOWN_BOUNDARY_PREFIX,
  SITE_MARKDOWN_BREAKPOINTS,
  SITE_MARKDOWN_CAPTION_TAGS,
  SITE_MARKDOWN_CELL_TAGS,
  SITE_MARKDOWN_CLOSERS,
  SITE_MARKDOWN_CODE_TAGS,
  SITE_MARKDOWN_COMMENT_TAG,
  SITE_MARKDOWN_DATA_ADDRESS,
  SITE_MARKDOWN_EMPHASIS_TAGS,
  SITE_MARKDOWN_ENDS_SPACED,
  SITE_MARKDOWN_ENTITIES,
  SITE_MARKDOWN_ENTITY,
  SITE_MARKDOWN_HASH,
  SITE_MARKDOWN_HEADINGS,
  SITE_MARKDOWN_HEX_ENTITY,
  SITE_MARKDOWN_HIDDEN_CLASS,
  SITE_MARKDOWN_LANGUAGE_CLASS,
  SITE_MARKDOWN_LINE_CLASS,
  SITE_MARKDOWN_LINE_TAGS,
  SITE_MARKDOWN_LIST_TAGS,
  SITE_MARKDOWN_MAIN_TAGS,
  SITE_MARKDOWN_NUMBER_ENTITY,
  SITE_MARKDOWN_OPENERS,
  SITE_MARKDOWN_PICTURE_ROLE,
  SITE_MARKDOWN_ROW_TAGS,
  SITE_MARKDOWN_RULE,
  SITE_MARKDOWN_SEGMENT_PREFIX,
  SITE_MARKDOWN_SHOWN_CLASSES,
  SITE_MARKDOWN_SKIPPED_ROLES,
  SITE_MARKDOWN_SKIPPED_TAGS,
  SITE_MARKDOWN_SKIP_ATTRIBUTE,
  SITE_MARKDOWN_SKIP_VALUE,
  SITE_MARKDOWN_SPACES,
  SITE_MARKDOWN_STARTS_SPACED,
  SITE_MARKDOWN_STRONG_TAGS,
  SITE_MARKDOWN_TERM_TAGS,
  SITE_MARKDOWN_TRAILING_LINES,
  SITE_MARKDOWN_WORDED,
} from '@/constants/scripts'
import type { SiteMarkdownNode, SiteMarkdownScope } from '@/types/interfaces/scripts'

const decoded = (text: string): string =>
  text.replace(SITE_MARKDOWN_ENTITY, (whole: string, name: string) => {
    const lower = name.toLowerCase()
    if (lower.startsWith(SITE_MARKDOWN_HEX_ENTITY)) {
      return String.fromCodePoint(Number.parseInt(name.slice(SITE_MARKDOWN_HEX_ENTITY.length), 16))
    }
    if (name.startsWith(SITE_MARKDOWN_NUMBER_ENTITY)) {
      return String.fromCodePoint(Number(name.slice(SITE_MARKDOWN_NUMBER_ENTITY.length)))
    }
    return SITE_MARKDOWN_ENTITIES[name] ?? whole
  })

const collapsed = (text: string): string => text.replace(SITE_MARKDOWN_SPACES, ' ').trim()

const classesOf = (node: SiteMarkdownNode): string[] =>
  (node.attrs.class ?? '').split(SITE_MARKDOWN_SPACES).filter((token) => token !== '')

const hiddenOnDesktop = (node: SiteMarkdownNode): boolean => {
  const tokens = classesOf(node)
  let hidden = false
  for (const prefix of SITE_MARKDOWN_BREAKPOINTS) {
    if (tokens.includes(`${prefix}${SITE_MARKDOWN_HIDDEN_CLASS}`)) hidden = true
    if (SITE_MARKDOWN_SHOWN_CLASSES.some((shown) => tokens.includes(`${prefix}${shown}`))) {
      hidden = false
    }
  }
  return hidden
}

const skipped = (node: SiteMarkdownNode): boolean =>
  node.tag === SITE_MARKDOWN_COMMENT_TAG ||
  SITE_MARKDOWN_SKIPPED_TAGS.includes(node.tag) ||
  node.attrs['aria-hidden'] === 'true' ||
  node.attrs.hidden !== undefined ||
  SITE_MARKDOWN_SKIPPED_ROLES.includes(node.attrs.role ?? '') ||
  node.attrs[SITE_MARKDOWN_SKIP_ATTRIBUTE] === SITE_MARKDOWN_SKIP_VALUE ||
  (node.tag === 'button' && node.attrs['aria-expanded'] === undefined) ||
  hiddenOnDesktop(node)

const rawText = (node: SiteMarkdownNode): string =>
  node.children
    .map((child) => (typeof child === 'string' ? decoded(child) : rawText(child)))
    .join('')

const codeText = (node: SiteMarkdownNode): string =>
  node.children
    .map((child) => {
      if (typeof child === 'string') return decoded(child)
      if (child.tag === SITE_MARKDOWN_COMMENT_TAG) return ''
      const line =
        SITE_MARKDOWN_LINE_TAGS.includes(child.tag) ||
        classesOf(child).includes(SITE_MARKDOWN_LINE_CLASS)
      return `${codeText(child)}${line ? '\n' : ''}`
    })
    .join('')

const addressOf = (href: string, origin: string): string =>
  href.startsWith(DOCS_INSIDE) ? `${origin}${href}` : href

const inlineOf = (node: SiteMarkdownNode, scope: SiteMarkdownScope): string => {
  if (node.tag === 'br') return ' '
  if (node.tag === 'img') {
    const alt = collapsed(node.attrs.alt ?? '')
    const source = node.attrs.src ?? ''
    if (!alt) return ''
    return source && !source.startsWith(SITE_MARKDOWN_DATA_ADDRESS)
      ? `![${alt}](${addressOf(source, scope.origin)})`
      : alt
  }
  if (SITE_MARKDOWN_CODE_TAGS.includes(node.tag)) {
    const code = collapsed(rawText(node))
    return code ? `\`${code}\`` : ''
  }
  const text = collapsed(inline(node.children, scope))
  if (!text) return ''
  if (node.tag === 'button') return `**${text}**`
  if (node.tag === 'a') {
    const href = node.attrs.href ?? ''
    return href && !href.startsWith(SITE_MARKDOWN_HASH) ? `[${text}](${addressOf(href, scope.origin)})` : text
  }
  if (SITE_MARKDOWN_STRONG_TAGS.includes(node.tag)) return `**${text}**`
  if (SITE_MARKDOWN_EMPHASIS_TAGS.includes(node.tag)) return `*${text}*`
  if (node.tag === 'q') return `"${text}"`
  return text
}

const apart = (before: string, after: string): boolean =>
  before !== '' &&
  after !== '' &&
  !SITE_MARKDOWN_ENDS_SPACED.test(before) &&
  !SITE_MARKDOWN_STARTS_SPACED.test(after) &&
  !SITE_MARKDOWN_OPENERS.includes(before.at(-1) ?? '') &&
  !SITE_MARKDOWN_CLOSERS.includes(after[0] ?? '')

const inline = (children: SiteMarkdownNode['children'], scope: SiteMarkdownScope): string => {
  let out = ''
  let afterElement = false
  for (const child of children) {
    if (typeof child === 'string') {
      const text = decoded(child)
      out += afterElement && apart(out, text) ? ` ${text}` : text
      afterElement = false
      continue
    }
    if (skipped(child)) continue
    const piece = inlineOf(child, scope)
    if (!piece) continue
    out += apart(out, piece) ? ` ${piece}` : piece
    afterElement = true
  }
  return out
}

const piecesOf = (node: SiteMarkdownNode, scope: SiteMarkdownScope): string[] | null => {
  const parts: string[] = []
  for (const child of node.children) {
    if (typeof child === 'string') {
      if (child.trim()) return null
      continue
    }
    if (skipped(child)) continue
    if (SITE_MARKDOWN_BLOCK_TAGS.includes(child.tag)) return null
    const text = collapsed(inlineOf(child, scope))
    if (text) parts.push(text)
  }
  return parts
}

const titled = (node: SiteMarkdownNode, scope: SiteMarkdownScope): string | null => {
  const parts = piecesOf(node, scope)
  if (!parts) return null
  const only = node.children.find(
    (child): child is SiteMarkdownNode =>
      typeof child !== 'string' && !skipped(child) && collapsed(inlineOf(child, scope)) !== '',
  )
  if (parts.length === 1 && only?.tag === 'a') {
    const inner = piecesOf(only, scope)
    const href = only.attrs.href ?? ''
    if (!inner || inner.length < 2 || !href || href.startsWith(SITE_MARKDOWN_HASH)) return null
    return `[${inner[0]}](${addressOf(href, scope.origin)}): ${inner.slice(1).join(' ')}`
  }
  return parts.length >= 2 ? `**${parts[0]}**: ${parts.slice(1).join(' ')}` : null
}

const within = (node: SiteMarkdownNode, tags: string[], stop: string): SiteMarkdownNode[] =>
  node.children.flatMap((child) => {
    if (typeof child === 'string' || skipped(child) || child.tag === stop) return []
    return tags.includes(child.tag) ? [child] : within(child, tags, stop)
  })

const indented = (lines: string[], marker: string): string => {
  const pad = ' '.repeat(marker.length)
  return lines
    .map((line, index) => `${index === 0 ? marker : pad}${line.replaceAll('\n', `\n${pad}`)}`)
    .join('\n')
}

const listOf = (node: SiteMarkdownNode, scope: SiteMarkdownScope): string[] => {
  const items = node.children.flatMap((child) =>
    typeof child !== 'string' && child.tag === 'li' && !skipped(child) ? [child] : [],
  )
  const drawn = items.flatMap((item, index) => {
    const one = titled(item, scope)
    const lines = one ? [one] : blocksOf(item.children, scope)
    if (lines.length === 0) return []
    return [indented(lines, node.tag === 'ol' ? `${index + 1}. ` : '- ')]
  })
  return drawn.length > 0 ? [drawn.join('\n')] : []
}

const tableOf = (node: SiteMarkdownNode, scope: SiteMarkdownScope): string[] => {
  const rows = within(node, SITE_MARKDOWN_ROW_TAGS, 'table').map((row) =>
    within(row, SITE_MARKDOWN_CELL_TAGS, 'table').map((cell) =>
      collapsed(inline(cell.children, scope)).replaceAll(DOCS_TABLE_BAR, `\\${DOCS_TABLE_BAR}`),
    ),
  )
  const [head, ...body] = rows.filter((cells) => cells.length > 0)
  if (!head) return []
  const line = (cells: string[]): string =>
    `${DOCS_TABLE_BAR} ${cells.join(` ${DOCS_TABLE_BAR} `)} ${DOCS_TABLE_BAR}`
  const caption = within(node, SITE_MARKDOWN_CAPTION_TAGS, 'table')[0]
  const title = caption ? collapsed(inline(caption.children, scope)) : ''
  return [
    ...(title ? [`**${title}**`] : []),
    [line(head), line(head.map(() => DOCS_TABLE_RULE)), ...body.map(line)].join('\n'),
  ]
}

const termsOf = (node: SiteMarkdownNode, scope: SiteMarkdownScope): string[] => {
  const lines: string[] = []
  let term = ''
  for (const part of within(node, SITE_MARKDOWN_TERM_TAGS, 'dl')) {
    const text = collapsed(inline(part.children, scope))
    if (part.tag === 'dt') {
      term = text
      continue
    }
    if (text) lines.push(term ? `- **${term}**: ${text}` : `- ${text}`)
    term = ''
  }
  return lines.length > 0 ? [lines.join('\n')] : []
}

const codeOf = (node: SiteMarkdownNode): string[] => {
  const code = codeText(node).replace(SITE_MARKDOWN_TRAILING_LINES, '')
  if (!SITE_MARKDOWN_WORDED.test(code)) return []
  const inner = node.children.find((child) => typeof child !== 'string' && child.tag === 'code')
  const named =
    node.attrs['data-language'] ??
    (typeof inner === 'object'
      ? (inner.attrs['data-language'] ??
        SITE_MARKDOWN_LANGUAGE_CLASS.exec(inner.attrs.class ?? '')?.[1])
      : undefined) ??
    ''
  return [`${DOCS_FENCE}${named}\n${code}\n${DOCS_FENCE}`]
}

const blockOf = (node: SiteMarkdownNode, scope: SiteMarkdownScope): string[] => {
  if (node.attrs.role === SITE_MARKDOWN_PICTURE_ROLE) {
    const label = collapsed(decoded(node.attrs['aria-label'] ?? ''))
    return label ? [`*${label}*`] : []
  }
  const level = SITE_MARKDOWN_HEADINGS[node.tag]
  if (level) {
    const text = collapsed(inline(node.children, scope))
    return text ? [`${'#'.repeat(level)} ${text}`] : []
  }
  if (SITE_MARKDOWN_LIST_TAGS.includes(node.tag)) return listOf(node, scope)
  if (node.tag === 'table') return tableOf(node, scope)
  if (node.tag === 'dl') return termsOf(node, scope)
  if (node.tag === 'pre') return codeOf(node)
  if (node.tag === 'hr') return [SITE_MARKDOWN_RULE]
  if (node.tag === 'blockquote') {
    return blocksOf(node.children, scope).map((block) => `> ${block.replaceAll('\n', '\n> ')}`)
  }
  if (node.tag === 'summary') {
    const text = collapsed(inline(node.children, scope))
    return text ? [`**${text}**`] : []
  }
  return blocksOf(node.children, scope)
}

const segmentFor = (node: SiteMarkdownNode, scope: SiteMarkdownScope): SiteMarkdownNode | null => {
  const id = node.attrs.id ?? ''
  if (node.tag !== 'template' || !id.startsWith(SITE_MARKDOWN_BOUNDARY_PREFIX)) return null
  return (
    scope.segments.get(
      `${SITE_MARKDOWN_SEGMENT_PREFIX}${id.slice(SITE_MARKDOWN_BOUNDARY_PREFIX.length)}`,
    ) ?? null
  )
}

const blocksOf = (children: SiteMarkdownNode['children'], scope: SiteMarkdownScope): string[] => {
  const out: string[] = []
  let run: SiteMarkdownNode['children'] = []
  const flush = (): void => {
    const text = collapsed(inline(run, scope))
    if (text) out.push(text)
    run = []
  }
  let replaced = false
  for (const child of children) {
    if (typeof child !== 'string' && child.tag === SITE_MARKDOWN_COMMENT_TAG) {
      if (child.attrs.text === SITE_MARKDOWN_BOUNDARY_END) replaced = false
      continue
    }
    if (replaced) continue
    if (typeof child === 'string') {
      run.push(child)
      continue
    }
    const segment = segmentFor(child, scope)
    if (segment) {
      flush()
      out.push(...blocksOf(segment.children, scope))
      replaced = true
      continue
    }
    if (skipped(child)) continue
    if (!SITE_MARKDOWN_BLOCK_TAGS.includes(child.tag)) {
      run.push(child)
      continue
    }
    flush()
    out.push(...blockOf(child, scope))
  }
  flush()
  return out
}

const found = (node: SiteMarkdownNode, tag: string): SiteMarkdownNode | null => {
  for (const child of node.children) {
    if (typeof child === 'string') continue
    if (child.tag === tag) return child
    const deeper = found(child, tag)
    if (deeper) return deeper
  }
  return null
}

const segmentsIn = (node: SiteMarkdownNode): [string, SiteMarkdownNode][] =>
  node.children.flatMap((child) => {
    if (typeof child === 'string') return []
    const id = child.attrs.id ?? ''
    const own: [string, SiteMarkdownNode][] = id.startsWith(SITE_MARKDOWN_SEGMENT_PREFIX)
      ? [[id, child]]
      : []
    return [...own, ...segmentsIn(child)]
  })

export const siteMarkdownOf = (tree: SiteMarkdownNode, origin: string): string => {
  const scope: SiteMarkdownScope = { origin, segments: new Map(segmentsIn(tree)) }
  const main =
    SITE_MARKDOWN_MAIN_TAGS.map((tag) => found(tree, tag)).find((node) => node !== null) ?? tree
  const blocks = blocksOf(main.children, scope)
  return blocks.filter((block, index) => block !== blocks[index - 1]).join(DOCS_MARKDOWN_GAP)
}

export const siteTitleOf = (tree: SiteMarkdownNode): string => {
  const title = found(tree, 'title')
  return title ? collapsed(rawText(title)) : ''
}

const metas = (node: SiteMarkdownNode): SiteMarkdownNode[] =>
  node.children.flatMap((child) => {
    if (typeof child === 'string') return []
    return child.tag === 'meta' ? [child] : metas(child)
  })

export const siteDescriptionOf = (tree: SiteMarkdownNode): string =>
  collapsed(decoded(metas(tree).find((meta) => meta.attrs.name === 'description')?.attrs.content ?? ''))
