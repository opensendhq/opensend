import {
  CSS_MEDIA_RULE,
  CSS_MISTAKE_SHOWN,
  CSS_OWN_PREFIXES,
  CSS_RULE_KINDS,
  GMAIL_BROKEN_FUNCTIONS,
  GMAIL_BROKEN_SELECTORS,
  GMAIL_CLIP_BYTES,
  GMAIL_CLIP_NEAR_BYTES,
  GMAIL_MEDIA_RANGE,
  GMAIL_SPACED_COLOR,
  GMAIL_STYLE_MOST,
  HTML_EMAIL_CHECK_IDS,
  HTML_EMAIL_CUT_MARK,
  HTML_EMAIL_DATA_SCRIPT,
  HTML_EMAIL_FEW_WORDS,
  HTML_EMAIL_FILL,
  HTML_EMAIL_HOST_TEXT,
  HTML_EMAIL_IN_BROWSER,
  HTML_EMAIL_ITEMS_MOST,
  HTML_EMAIL_KIND_ORDER,
  HTML_EMAIL_LEAVE_WORD,
  HTML_EMAIL_LINK_KINDS,
  HTML_EMAIL_MARK_PAIRS,
  HTML_EMAIL_NAMES_SHOWN,
  HTML_EMAIL_NO_SCHEME,
  HTML_EMAIL_NO_VALUES,
  HTML_EMAIL_PICTURE_KINDS,
  HTML_EMAIL_PLACEHOLDER_MARKS,
  HTML_EMAIL_PLACEHOLDER_MOST,
  HTML_EMAIL_PLACEHOLDER_NAME,
  HTML_EMAIL_PLACEHOLDER_SKIPPED,
  HTML_EMAIL_PLAIN_WEB,
  HTML_EMAIL_PREVIEW_MOST,
  HTML_EMAIL_RATIO_FORMAT,
  HTML_EMAIL_SHORT_HOSTS,
  HTML_EMAIL_TEXT_ENDINGS,
  HTML_EMAIL_TEXT_WHOLE,
  HTML_EMAIL_UNSUBSCRIBE,
  HTML_EMAIL_UTF8,
  HTML_EMAIL_VALUE_MOST,
  HTML_EMAIL_VALUE_PAIRS,
  HTML_EMAIL_WWW,
} from '@/constants/html-email'
import type {
  HtmlEmailFinding,
  HtmlEmailLink,
  HtmlEmailReport,
  HtmlEmailScan,
  HtmlEmailStyleBlock,
  HtmlEmailValues,
  HtmlSpan,
  HtmlToken,
} from '@/types/interfaces/html-email'
import { emailKilobytes, emailNumber, quotedPrintableSize } from '@/lib/html-email-size'
import type { SiteToolFindingKind } from '@/types/types/site-tools'
import type { HtmlEmailCheckId } from '@/types/types/html-email'
import { SITE_TOOL_FINDING_KINDS } from '@/constants/site-tools'
import { EMAIL_FEATURES } from '@/constants/html-email-support'
import { GMAIL_PROPERTIES } from '@/constants/gmail-properties'
import { htmlEmailFeatures } from '@/lib/html-email-features'
import { getLocale } from '@repo/messages/paraglide/runtime'
import { htmlEmailPlaces } from '@/lib/html-email-places'
import { htmlAttribute } from '@/lib/html-email-tokens'
import { cutText, oneLine } from '@repo/api/mail-text'
import { htmlEmailScan } from '@/lib/html-email-scan'
import { cssFunctions } from '@/lib/html-email-css'

const ids = HTML_EMAIL_CHECK_IDS

const { GOOD, WARN, BAD, INFO } = SITE_TOOL_FINDING_KINDS

const finding = (
  id: HtmlEmailCheckId,
  kind: SiteToolFindingKind,
  spans: HtmlSpan[] = [],
  values: Partial<HtmlEmailValues> = {},
): HtmlEmailFinding => ({
  id,
  kind,
  spans,
  values: { ...HTML_EMAIL_NO_VALUES, count: emailNumber(spans.length), ...values },
})

const found = (
  id: HtmlEmailCheckId,
  kind: SiteToolFindingKind,
  spans: HtmlSpan[],
  values: Partial<HtmlEmailValues> = {},
): HtmlEmailFinding[] => (spans.length > 0 ? [finding(id, kind, spans, values)] : [])

const spanOf = ({ start, end }: HtmlToken): HtmlSpan => ({ from: start, to: end })

export const emailHostOf = (address: string): string | null => {
  try {
    const whole = address.startsWith(HTML_EMAIL_NO_SCHEME) ? `https:${address}` : address
    return new URL(whole).hostname.toLowerCase().replace(HTML_EMAIL_WWW, '')
  } catch {
    return null
  }
}

const sharesHost = (one: string, other: string): boolean =>
  one === other || one.endsWith(`.${other}`) || other.endsWith(`.${one}`)

const hostShown = (text: string): string | null => {
  const host = HTML_EMAIL_HOST_TEXT.exec(text)?.[1]?.toLowerCase().replace(HTML_EMAIL_WWW, '')
  if (!host) return null
  const isAddress =
    HTML_EMAIL_TEXT_WHOLE.test(text) ||
    HTML_EMAIL_TEXT_ENDINGS.includes(host.slice(host.lastIndexOf('.') + 1))
  return isAddress ? host : null
}

export const emailLinkShows = ({ kind, href, text }: HtmlEmailLink): string | null => {
  if (kind !== HTML_EMAIL_LINK_KINDS.WEB) return null
  const shown = hostShown(text)
  const host = emailHostOf(href)
  return shown && host && !sharesHost(shown, host) ? shown : null
}

const sizeFindings = (bytes: number, transit: number): HtmlEmailFinding[] => {
  const values = {
    size: emailKilobytes(bytes),
    transit: emailKilobytes(transit),
    limit: emailKilobytes(GMAIL_CLIP_BYTES),
  }
  if (bytes > GMAIL_CLIP_BYTES) return [finding(ids.SIZE_OVER, BAD, [], values)]
  return bytes > GMAIL_CLIP_NEAR_BYTES
    ? [finding(ids.SIZE_NEAR, WARN, [], values)]
    : [finding(ids.SIZE_FINE, GOOD, [], values)]
}

const breaksGmail = (written: string): boolean => {
  const value = written.slice(0, HTML_EMAIL_VALUE_MOST)
  return (
    GMAIL_SPACED_COLOR.test(value) ||
    cssFunctions(value).some((name) => GMAIL_BROKEN_FUNCTIONS.includes(name))
  )
}

const syntaxSpans = ({ sheet, from: base }: HtmlEmailStyleBlock): HtmlSpan[] =>
  sheet.rules.flatMap((rule) => {
    const prelude = rule.prelude.slice(0, HTML_EMAIL_VALUE_MOST)
    const isMedia = prelude.toLowerCase().startsWith(CSS_MEDIA_RULE)
    const breaks =
      rule.kind === CSS_RULE_KINDS.RULE
        ? GMAIL_BROKEN_SELECTORS.test(prelude)
        : isMedia && GMAIL_MEDIA_RANGE.test(prelude)
    const from = base + rule.at
    return [
      ...(breaks ? [{ from, to: from + rule.prelude.length }] : []),
      ...rule.declarations
        .filter(({ value }) => breaksGmail(value))
        .map(({ at, end }) => ({ from: base + at, to: base + end })),
    ]
  })

const styleFindings = ({ styles, inline }: HtmlEmailScan): HtmlEmailFinding[] => {
  const inHead = styles.filter((block) => block.inHead)
  const fixed = inHead.filter(
    ({ css }) => !HTML_EMAIL_PLACEHOLDER_MARKS.some((mark) => css.includes(mark)),
  )
  let size = 0
  const over = inHead.filter((block) => {
    size += block.css.length
    return size > GMAIL_STYLE_MOST
  })
  const values = { size: emailNumber(size), limit: emailNumber(GMAIL_STYLE_MOST) }
  const broken = [
    ...found(ids.STYLE_OVER, BAD, over, values),
    ...found(
      ids.STYLE_MISTAKE,
      BAD,
      fixed.flatMap(({ sheet, from, to }) =>
        sheet.mistakes.map(({ at }) => ({
          from: from + at,
          to: Math.min(to, from + at + CSS_MISTAKE_SHOWN),
        })),
      ),
    ),
    ...found(ids.STYLE_SYNTAX, BAD, fixed.flatMap(syntaxSpans)),
  ]
  const isFine = inHead.length > 0 && broken.length === 0
  return [
    ...broken,
    ...found(
      ids.INLINE_SYNTAX,
      BAD,
      inline.filter(({ declarations }) => declarations.some(({ value }) => breaksGmail(value))),
    ),
    ...found(
      ids.STYLE_BODY,
      WARN,
      styles.filter((block) => !block.inHead),
    ),
    ...(isFine ? [finding(ids.STYLE_FINE, GOOD, [], values)] : []),
  ]
}

const propertyFindings = ({ styles, inline }: HtmlEmailScan): HtmlEmailFinding[] => {
  const told = new Set(EMAIL_FEATURES.flatMap(({ finds }) => finds.properties ?? []))
  const spans: HtmlSpan[] = []
  const names = new Set<string>()
  const read = (name: string, from: number, to: number): void => {
    if (!name || GMAIL_PROPERTIES.has(name) || told.has(name)) return
    if (CSS_OWN_PREFIXES.some((prefix) => name.startsWith(prefix))) return
    names.add(name)
    if (spans.length < HTML_EMAIL_ITEMS_MOST) spans.push({ from, to })
  }
  for (const { declarations, hidden, from, to } of inline) {
    if (!hidden) for (const { name } of declarations) read(name, from, to)
  }
  for (const { sheet, from: base } of styles) {
    for (const rule of sheet.rules) {
      if (rule.kind === CSS_RULE_KINDS.AT) continue
      for (const { name, at, end } of rule.declarations) read(name, base + at, base + end)
    }
  }
  return found(ids.GMAIL_PROPERTIES, WARN, spans, {
    names: [...names].slice(0, HTML_EMAIL_NAMES_SHOWN).join(', '),
  })
}

const markupFindings = ({ tags, unclosed }: HtmlEmailScan): HtmlEmailFinding[] => {
  const spansOf = (fits: (token: HtmlToken) => boolean): HtmlSpan[] =>
    tags.filter(fits).slice(0, HTML_EMAIL_ITEMS_MOST).map(spanOf)
  return [
    ...found(ids.UNCLOSED, BAD, unclosed),
    ...found(
      ids.SCRIPT,
      BAD,
      spansOf(
        (token) =>
          token.name === 'script' &&
          !htmlAttribute(token, 'type')?.toLowerCase().includes(HTML_EMAIL_DATA_SCRIPT),
      ),
    ),
    ...found(
      ids.IFRAME,
      BAD,
      spansOf(({ name }) => name === 'iframe'),
    ),
    ...found(
      ids.HANDLERS,
      WARN,
      spansOf(({ attributes }) =>
        attributes.some(({ name }) => name.length > 3 && name.startsWith('on')),
      ),
    ),
  ]
}

const pictureFindings = ({ pictures, words }: HtmlEmailScan): HtmlEmailFinding[] => {
  const kinds = HTML_EMAIL_PICTURE_KINDS
  const shown = pictures.filter((picture) => !picture.hidden)
  const broken = [
    ...found(
      ids.PICTURE_ADDRESS,
      BAD,
      pictures.filter(({ kind }) => kind === kinds.NONE || kind === kinds.LOCAL),
    ),
    ...found(
      ids.PICTURE_ALT,
      WARN,
      pictures.filter(({ alt }) => alt === null),
    ),
    ...found(
      ids.PICTURE_WIDTH,
      WARN,
      shown.filter(({ sized }) => !sized),
    ),
    ...found(
      ids.PICTURE_HTTP,
      WARN,
      pictures.filter(({ src }) => HTML_EMAIL_PLAIN_WEB.test(src)),
    ),
  ]
  return [
    ...broken,
    ...found(ids.PICTURE_MOSTLY, WARN, words < HTML_EMAIL_FEW_WORDS ? shown : [], {
      words: emailNumber(words),
    }),
    ...(broken.length === 0 ? found(ids.PICTURES_FINE, GOOD, pictures) : []),
  ]
}

const holdsLeaveMark = (html: string): boolean => {
  const text = html.toLowerCase()
  let at = text.indexOf(HTML_EMAIL_LEAVE_WORD)
  for (let tried = 0; at >= 0 && tried < HTML_EMAIL_ITEMS_MOST; tried += 1) {
    const before = text.slice(Math.max(0, at - HTML_EMAIL_PLACEHOLDER_MOST), at)
    const isInside = HTML_EMAIL_MARK_PAIRS.some(
      ([open = '', close = '']) => before.lastIndexOf(open) > before.lastIndexOf(close),
    )
    if (isInside) return true
    at = text.indexOf(HTML_EMAIL_LEAVE_WORD, at + 1)
  }
  return false
}

const linkFindings = ({ links, html }: HtmlEmailScan): HtmlEmailFinding[] => {
  const kinds = HTML_EMAIL_LINK_KINDS
  const others = links.filter((link) => emailLinkShows(link) !== null)
  const [other] = others
  const leaves = links.filter(({ text, href }) =>
    HTML_EMAIL_UNSUBSCRIBE.test(`${text} ${href.slice(0, HTML_EMAIL_VALUE_MOST)}`),
  )
  const broken = [
    ...found(
      ids.LINK_SCRIPT,
      BAD,
      links.filter(({ kind }) => kind === kinds.SCRIPT),
    ),
    ...found(
      ids.LINK_NONE,
      BAD,
      links.filter(({ kind }) => kind === kinds.NONE),
    ),
    ...found(
      ids.LINK_LOCAL,
      BAD,
      links.filter(({ kind }) => kind === kinds.LOCAL),
    ),
    ...found(ids.LINK_OTHER, WARN, others, {
      shown: (other && emailLinkShows(other)) ?? '',
      host: (other && emailHostOf(other.href)) ?? '',
    }),
    ...found(
      ids.LINK_SHORT,
      WARN,
      links.filter(
        ({ kind, href }) =>
          kind === kinds.WEB && HTML_EMAIL_SHORT_HOSTS.includes(emailHostOf(href) ?? ''),
      ),
    ),
    ...found(
      ids.LINK_NAMELESS,
      WARN,
      links.filter(({ text }) => !text),
    ),
    ...found(
      ids.LINK_HTTP,
      WARN,
      links.filter(({ href }) => HTML_EMAIL_PLAIN_WEB.test(href)),
    ),
  ]
  const isMarked = leaves.length > 0 || holdsLeaveMark(html)
  return [
    ...broken,
    ...(broken.length === 0 ? found(ids.LINKS_FINE, GOOD, links) : []),
    isMarked
      ? finding(ids.UNSUBSCRIBE_THERE, GOOD, leaves)
      : finding(ids.UNSUBSCRIBE_MISSING, INFO),
  ]
}

const documentFindings = ({ document: page, firstText }: HtmlEmailScan): HtmlEmailFinding[] => {
  const first = oneLine(firstText.replace(HTML_EMAIL_FILL, ''))
  const isCut = first.length > HTML_EMAIL_PREVIEW_MOST
  const text = `${cutText(first, HTML_EMAIL_PREVIEW_MOST)}${isCut ? HTML_EMAIL_CUT_MARK : ''}`
  const isBrowserLine = HTML_EMAIL_IN_BROWSER.test(first)
  const preview = text
    ? [
        finding(
          isBrowserLine ? ids.PREVIEW_BROWSER : ids.PREVIEW,
          isBrowserLine ? WARN : INFO,
          [],
          { text },
        ),
      ]
    : []
  if (!page.html && !page.body && !page.head) return [...preview, finding(ids.FRAGMENT, INFO)]
  const { charset } = page
  const isOther = charset !== null && !HTML_EMAIL_UTF8.includes(charset)
  return [
    ...preview,
    ...(page.doctype ? [] : [finding(ids.DOCTYPE, WARN)]),
    ...(page.lang?.trim() ? [] : [finding(ids.LANG, WARN)]),
    ...(isOther ? [finding(ids.CHARSET_OTHER, WARN, [], { charset })] : []),
    ...(charset ? [] : [finding(ids.CHARSET, INFO)]),
    ...(page.viewport ? [] : [finding(ids.VIEWPORT, INFO)]),
    ...(page.title ? [] : [finding(ids.TITLE, INFO)]),
  ]
}

const readingFindings = ({ layoutTables, contrasts }: HtmlEmailScan): HtmlEmailFinding[] => {
  const [worst] = contrasts.toSorted((a, b) => a.ratio - b.ratio)
  const ratio = new Intl.NumberFormat(getLocale(), HTML_EMAIL_RATIO_FORMAT)
  return [
    ...found(ids.CONTRAST, WARN, contrasts, {
      color: worst?.color ?? '',
      ground: worst?.ground ?? '',
      ratio: ratio.format(Math.floor((worst?.ratio ?? 0) * 10) / 10),
    }),
    ...found(ids.TABLE_ROLE, WARN, layoutTables),
  ]
}

const placeholderFindings = ({ html }: HtmlEmailScan): HtmlEmailFinding[] => {
  const names = new Set<string>()
  const spans: HtmlSpan[] = []
  for (const [open = '', close = ''] of HTML_EMAIL_VALUE_PAIRS) {
    let from = html.indexOf(open)
    while (from >= 0 && spans.length < HTML_EMAIL_ITEMS_MOST) {
      const inside = from + open.length
      const piece = html.slice(inside, inside + HTML_EMAIL_PLACEHOLDER_MOST)
      const end = piece.indexOf(close)
      const name = piece
        .slice(0, Math.max(0, end))
        .replaceAll('{', '')
        .split('|', 1)
        .join('')
        .trim()
      const isValue =
        HTML_EMAIL_PLACEHOLDER_NAME.test(name) && !HTML_EMAIL_PLACEHOLDER_SKIPPED.includes(name)
      if (isValue) {
        names.add(name)
        spans.push({ from, to: inside + end + close.length })
      }
      from = html.indexOf(open, inside + Math.max(0, end))
    }
  }
  return found(ids.PLACEHOLDERS, INFO, spans, {
    names: [...names].slice(0, HTML_EMAIL_NAMES_SHOWN).join(', '),
  })
}

export const htmlEmailReport = (html: string): HtmlEmailReport => {
  const encoded = new TextEncoder().encode(html)
  const transit = quotedPrintableSize(encoded)
  const scan = htmlEmailScan(html)
  const findings = [
    ...sizeFindings(encoded.length, transit),
    ...styleFindings(scan),
    ...markupFindings(scan),
    ...linkFindings(scan),
    ...pictureFindings(scan),
    ...propertyFindings(scan),
    ...documentFindings(scan),
    ...readingFindings(scan),
    ...placeholderFindings(scan),
  ]
  const orderOf = ({ kind }: HtmlEmailFinding): number => HTML_EMAIL_KIND_ORDER.indexOf(kind)
  return {
    bytes: encoded.length,
    transit,
    problems: findings
      .toSorted((a, b) => orderOf(a) - orderOf(b))
      .map(({ spans, ...rest }) => ({ ...rest, places: htmlEmailPlaces(scan.starts, spans) })),
    features: htmlEmailFeatures(scan),
    scan,
  }
}
