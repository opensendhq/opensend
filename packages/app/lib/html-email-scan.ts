import {
  CSS_ANY,
  CSS_BLANKS,
  CSS_COMBINATOR,
  CSS_RULE_KINDS,
  CSS_SELECTOR_END,
  CSS_SELECTOR_NAMES,
  HTML_EMAIL_BOLD,
  HTML_EMAIL_BOLD_NAMES,
  HTML_EMAIL_CHARSET,
  HTML_EMAIL_CID,
  HTML_EMAIL_DATA,
  HTML_EMAIL_DEPTH_MOST,
  HTML_EMAIL_FILE_SCHEME,
  HTML_EMAIL_FIRST_TEXT_MOST,
  HTML_EMAIL_HEADINGS_OF_DATA,
  HTML_EMAIL_HEAD_ENDS,
  HTML_EMAIL_ITEMS_MOST,
  HTML_EMAIL_LINK_KINDS,
  HTML_EMAIL_LINK_TEXT_MOST,
  HTML_EMAIL_NO_ROLE,
  HTML_EMAIL_NO_SCHEME,
  HTML_EMAIL_PAINTS,
  HTML_EMAIL_PICTURE_KINDS,
  HTML_EMAIL_PIXELS,
  HTML_EMAIL_PIXELS_A_POINT,
  HTML_EMAIL_PLACEHOLDER_MARKS,
  HTML_EMAIL_SCHEME,
  HTML_EMAIL_SCRIPT,
  HTML_EMAIL_STYLE_COLORS,
  HTML_EMAIL_TEXT_SIZE,
  HTML_EMAIL_URL_CONTROLS,
  HTML_EMAIL_VALUE_MOST,
  HTML_EMAIL_WEB,
  HTML_EMAIL_WORD,
  HTML_EMAIL_ZERO,
  HTML_INLINE_NAMES,
  HTML_TOKEN_KINDS,
  HTML_VOID_NAMES,
} from '@/constants/html-email'
import type {
  CssDeclaration,
  CssSheet,
  HtmlEmailElement,
  HtmlEmailLink,
  HtmlEmailPicture,
  HtmlEmailScan,
  HtmlEmailTable,
  HtmlSpan,
  HtmlToken,
} from '@/types/interfaces/html-email'
import {
  htmlAttribute,
  htmlLineStarts,
  htmlTextOf,
  htmlTokens,
  htmlWords,
} from '@/lib/html-email-tokens'
import type { HtmlEmailLinkKind, HtmlEmailPictureKind } from '@/types/types/html-email'
import { emailColor, emailContrast, emailContrastLeast } from '@/lib/html-email-color'
import { cssInline, cssSheet } from '@/lib/html-email-css'
import { cutText, oneLine } from '@repo/api/mail-text'

const isPlaceholder = (address: string): boolean =>
  HTML_EMAIL_PLACEHOLDER_MARKS.some((mark) => address.includes(mark))

export const htmlEmailPictureKind = (written: string): HtmlEmailPictureKind => {
  const src = written.replace(HTML_EMAIL_URL_CONTROLS, '').trim()
  if (!src) return HTML_EMAIL_PICTURE_KINDS.NONE
  if (HTML_EMAIL_DATA.test(src)) return HTML_EMAIL_PICTURE_KINDS.DATA
  if (HTML_EMAIL_CID.test(src)) return HTML_EMAIL_PICTURE_KINDS.CID
  if (isPlaceholder(src)) return HTML_EMAIL_PICTURE_KINDS.PLACEHOLDER
  return HTML_EMAIL_WEB.test(src) || src.startsWith(HTML_EMAIL_NO_SCHEME)
    ? HTML_EMAIL_PICTURE_KINDS.OUTSIDE
    : HTML_EMAIL_PICTURE_KINDS.LOCAL
}

export const htmlEmailLinkKind = (written: string): HtmlEmailLinkKind => {
  const href = written.replace(HTML_EMAIL_URL_CONTROLS, '').trim()
  if (!href || href === '#') return HTML_EMAIL_LINK_KINDS.NONE
  if (HTML_EMAIL_SCRIPT.test(href)) return HTML_EMAIL_LINK_KINDS.SCRIPT
  if (isPlaceholder(href)) return HTML_EMAIL_LINK_KINDS.PLACEHOLDER
  if (href.startsWith('#')) return HTML_EMAIL_LINK_KINDS.ANCHOR
  if (HTML_EMAIL_WEB.test(href) || href.startsWith(HTML_EMAIL_NO_SCHEME)) {
    return HTML_EMAIL_LINK_KINDS.WEB
  }
  return HTML_EMAIL_SCHEME.test(href) && !HTML_EMAIL_FILE_SCHEME.test(href)
    ? HTML_EMAIL_LINK_KINDS.OTHER
    : HTML_EMAIL_LINK_KINDS.LOCAL
}

const valueOf = (declarations: CssDeclaration[], name: string): string =>
  declarations
    .findLast((declaration) => declaration.name === name)
    ?.value.trim()
    .toLowerCase() ?? ''

const hides = (declarations: CssDeclaration[]): boolean =>
  valueOf(declarations, 'display').startsWith('none') ||
  valueOf(declarations, 'visibility').startsWith('hidden') ||
  HTML_EMAIL_ZERO.test(valueOf(declarations, 'max-height')) ||
  HTML_EMAIL_ZERO.test(valueOf(declarations, 'opacity'))

export const isHiddenTag = (token: HtmlToken): boolean =>
  htmlAttribute(token, 'hidden') !== null || hides(cssInline(htmlAttribute(token, 'style') ?? ''))

export const cssAddress = (value: string): string | null => {
  const from = value.toLowerCase().indexOf('url(')
  if (from < 0) return null
  const end = value.indexOf(')', from)
  return value
    .slice(from + 4, end < 0 ? value.length : end)
    .trim()
    .replaceAll('"', '')
    .replaceAll("'", '')
}

const groundOf = (
  token: HtmlToken,
  declarations: CssDeclaration[],
  outer: string | null,
): string | null => {
  const picture =
    valueOf(declarations, 'background-image') || (htmlAttribute(token, 'background') ?? '')
  const written = HTML_EMAIL_STYLE_COLORS.map((name) => valueOf(declarations, name)).find(Boolean)
  if (picture && picture !== 'none') return null
  if (written) return emailColor(written)
  const attribute = htmlAttribute(token, 'bgcolor')
  return attribute ? emailColor(attribute) : outer
}

const sizeOf = (written: string, outer: number): number => {
  if (HTML_EMAIL_ZERO.test(written)) return 0
  const [, amount = '', unit = ''] = HTML_EMAIL_PIXELS.exec(written) ?? []
  if (!amount) return outer
  return Number(amount) * (unit.toLowerCase() === 'pt' ? HTML_EMAIL_PIXELS_A_POINT : 1)
}

const paintedNames = ({ rules }: CssSheet): string[] =>
  rules
    .filter(
      ({ kind, conditional, declarations }) =>
        kind === CSS_RULE_KINDS.RULE &&
        !conditional &&
        declarations.some(({ name }) => HTML_EMAIL_PAINTS.includes(name)),
    )
    .flatMap(({ prelude }) => prelude.slice(0, HTML_EMAIL_VALUE_MOST).toLowerCase().split(','))
    .flatMap((selector) => {
      const subject = selector.trim().split(CSS_COMBINATOR).at(-1) ?? ''
      return subject.match(CSS_SELECTOR_NAMES) ?? [subject.split(CSS_SELECTOR_END, 1)[0] ?? '']
    })

const isPainted = (token: HtmlToken, painted: ReadonlySet<string>): boolean =>
  painted.size > 0 &&
  (painted.has(CSS_ANY) ||
    painted.has(token.name) ||
    painted.has(`#${(htmlAttribute(token, 'id') ?? '').toLowerCase()}`) ||
    (htmlAttribute(token, 'class') ?? '')
      .toLowerCase()
      .split(CSS_BLANKS)
      .some((name) => painted.has(`.${name}`)))

const elementOf = (
  token: HtmlToken,
  declarations: CssDeclaration[],
  outer: HtmlEmailElement | undefined,
  painted: ReadonlySet<string>,
): HtmlEmailElement => {
  const color = valueOf(declarations, 'color') || (htmlAttribute(token, 'color') ?? '')
  const weight = valueOf(declarations, 'font-weight')
  const isUnknown = isPainted(token, painted)
  const inherited = isUnknown || token.name === 'a' ? null : (outer?.color ?? null)
  return {
    name: token.name,
    hidden:
      outer?.hidden === true || hides(declarations) || htmlAttribute(token, 'hidden') !== null,
    color: color ? emailColor(color) : inherited,
    ground: groundOf(token, declarations, isUnknown ? null : (outer?.ground ?? null)),
    size: sizeOf(valueOf(declarations, 'font-size'), outer?.size ?? HTML_EMAIL_TEXT_SIZE),
    bold: weight
      ? HTML_EMAIL_BOLD.test(weight)
      : outer?.bold === true || HTML_EMAIL_BOLD_NAMES.includes(token.name),
  }
}

const spanOf = ({ start, end }: HtmlToken): HtmlSpan => ({ from: start, to: end })

const joined = (before: string, text: string): string =>
  before +
  (before.endsWith(' ') || !before ? text.trimStart() : text).slice(0, HTML_EMAIL_FIRST_TEXT_MOST)

const keep = <Item>(list: Item[], item: Item): void => {
  if (list.length < HTML_EMAIL_ITEMS_MOST) list.push(item)
}

export const htmlEmailScan = (html: string): HtmlEmailScan => {
  const tokens = htmlTokens(html)
  const scan: HtmlEmailScan = {
    html,
    tokens,
    starts: htmlLineStarts(html),
    document: {
      doctype: false,
      html: false,
      head: false,
      body: false,
      lang: null,
      title: null,
      charset: null,
      viewport: false,
    },
    tags: [],
    pictures: [],
    grounds: [],
    links: [],
    styles: [],
    inline: [],
    layoutTables: [],
    contrasts: [],
    unclosed: [],
    words: 0,
    firstText: '',
  }
  const stack: HtmlEmailElement[] = []
  const tables: HtmlEmailTable[] = []
  const painted = new Set<string>()
  let inHead = false
  let pastHead = false
  let link: HtmlEmailLink | null = null
  let label = ''

  const addWords = (text: string): void => {
    if (link && link.text.length < HTML_EMAIL_LINK_TEXT_MOST) link.text = joined(link.text, text)
    if (scan.firstText.length < HTML_EMAIL_FIRST_TEXT_MOST) {
      scan.firstText = joined(scan.firstText, text)
    }
  }

  const endTable = (): void => {
    const table = tables.pop()
    if (table?.layout) keep(scan.layoutTables, { from: table.from, to: table.to })
  }

  const endLink = (): void => {
    if (!link) return
    link.text = cutText(oneLine(link.text) || oneLine(label), HTML_EMAIL_LINK_TEXT_MOST)
    link = null
  }

  const addPicture = (
    list: HtmlEmailPicture[],
    token: HtmlToken,
    src: string,
    hidden: boolean,
  ): void =>
    keep(list, {
      kind: htmlEmailPictureKind(src),
      src: src.trim(),
      alt: htmlAttribute(token, 'alt'),
      sized: htmlAttribute(token, 'width') !== null,
      hidden,
      ...spanOf(token),
    })

  const readHead = (token: HtmlToken): void => {
    const { document: page } = scan
    if (token.name === 'html') {
      page.html = true
      page.lang = htmlAttribute(token, 'lang') ?? page.lang
    }
    if (token.name === 'head') {
      page.head = true
      inHead = !pastHead
    }
    if (token.name === 'body') page.body = true
    if (HTML_EMAIL_HEAD_ENDS.includes(token.name)) {
      inHead = false
      pastHead = true
    }
    if (token.name !== 'meta') return
    const charset =
      htmlAttribute(token, 'charset') ??
      HTML_EMAIL_CHARSET.exec((htmlAttribute(token, 'content') ?? '').slice(0, 200))?.[1]
    if (charset) page.charset = charset.toLowerCase()
    if (htmlAttribute(token, 'name')?.toLowerCase() === 'viewport') page.viewport = true
  }

  const openLink = (token: HtmlToken): void => {
    endLink()
    const href = htmlAttribute(token, 'href')
    const isTarget = htmlAttribute(token, 'name') !== null || htmlAttribute(token, 'id') !== null
    if (href === null && isTarget) return
    label = htmlAttribute(token, 'aria-label') ?? ''
    link = {
      kind: htmlEmailLinkKind(href ?? ''),
      href: (href ?? '').trim(),
      text: '',
      ...spanOf(token),
    }
    keep(scan.links, link)
  }

  const openTag = (token: HtmlToken): void => {
    readHead(token)
    if (!HTML_INLINE_NAMES.includes(token.name)) addWords(' ')
    if (!token.closed) keep(scan.unclosed, spanOf(token))
    scan.tags.push(token)
    const style = htmlAttribute(token, 'style')
    const declarations = style ? cssInline(style) : []
    const element = elementOf(token, declarations, stack.at(-1), painted)
    if (declarations.length > 0) {
      scan.inline.push({
        element: token.name,
        declarations,
        hidden: element.hidden,
        ...spanOf(token),
      })
    }
    const ground =
      htmlAttribute(token, 'background') ??
      declarations.map(({ value }) => cssAddress(value)).find((address) => address !== null)
    if (ground) addPicture(scan.grounds, token, ground, element.hidden)
    if (token.name === 'img') {
      addPicture(scan.pictures, token, htmlAttribute(token, 'src') ?? '', element.hidden)
      if (link) link.text += ` ${htmlAttribute(token, 'alt') ?? ''}`
    }
    if (token.name === 'table') {
      const role = htmlAttribute(token, 'role')?.trim().toLowerCase() ?? ''
      tables.push({ layout: !HTML_EMAIL_NO_ROLE.includes(role), ...spanOf(token) })
      if (tables.length > HTML_EMAIL_DEPTH_MOST) tables.shift()
    }
    const table = tables.at(-1)
    if (table && HTML_EMAIL_HEADINGS_OF_DATA.includes(token.name)) table.layout = false
    if (token.name === 'a') openLink(token)
    if (HTML_VOID_NAMES.includes(token.name) || stack.length >= HTML_EMAIL_DEPTH_MOST) return
    stack.push(element)
  }

  const closeTag = (token: HtmlToken): void => {
    if (!HTML_INLINE_NAMES.includes(token.name)) addWords(' ')
    if (token.name === 'head') {
      inHead = false
      pastHead = true
    }
    if (token.name === 'a') endLink()
    if (token.name === 'table') endTable()
    const at = stack.findLastIndex((element) => element.name === token.name)
    if (at >= 0) stack.length = at
  }

  const styleText = (token: HtmlToken): void => {
    const css = html.slice(token.start, token.end)
    const sheet = cssSheet(css)
    for (const name of paintedNames(sheet)) painted.add(name)
    scan.styles.push({ css, sheet, inHead, ...spanOf(token) })
  }

  const readContrast = (element: HtmlEmailElement, token: HtmlToken): void => {
    if (!element.color || !element.ground) return
    const ratio = emailContrast(element.color, element.ground)
    if (ratio >= emailContrastLeast(element.size, element.bold)) return
    keep(scan.contrasts, {
      color: element.color,
      ground: element.ground,
      ratio,
      ...spanOf(token),
    })
  }

  const bodyText = (token: HtmlToken): void => {
    if (inHead) return
    const written = htmlWords(htmlTextOf(html, token))
    addWords(written)
    const text = written.trim()
    if (!text) return
    const element = stack.at(-1)
    if (element?.hidden || element?.size === 0) return
    scan.words += text.match(HTML_EMAIL_WORD)?.length ?? 0
    if (element) readContrast(element, token)
  }

  for (const token of tokens) {
    if (token.kind === HTML_TOKEN_KINDS.DOCTYPE) scan.document.doctype = true
    else if (token.kind === HTML_TOKEN_KINDS.OPEN) openTag(token)
    else if (token.kind === HTML_TOKEN_KINDS.CLOSE) closeTag(token)
    else if (token.kind === HTML_TOKEN_KINDS.COMMENT) {
      if (!token.closed) keep(scan.unclosed, spanOf(token))
    } else if (token.name === 'style') styleText(token)
    else if (token.name === 'title') scan.document.title ??= htmlTextOf(html, token).trim()
    else if (!token.name) bodyText(token)
  }
  endLink()
  while (tables.length > 0) endTable()
  return scan
}
