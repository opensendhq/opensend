import {
  CSS_NEGATIVE,
  CSS_NO_EFFECT,
  CSS_NUMBER_START,
  CSS_RULE_KINDS,
  CSS_VALUE_PARTS,
  CSS_WORD_END,
  HTML_EMAIL_ADDRESS_END,
  HTML_EMAIL_IMPORTANT,
  HTML_EMAIL_LINK_KINDS,
  HTML_EMAIL_PICTURE_DATA,
  HTML_EMAIL_PICTURE_KINDS,
  HTML_EMAIL_PLACES_MOST,
  HTML_EMAIL_STYLESHEET,
  HTML_EMAIL_VALUE_MOST,
} from '@/constants/html-email'
import type {
  CssDeclaration,
  EmailFeature,
  HtmlEmailFeatureIndex,
  HtmlEmailFeatureUse,
  HtmlEmailPicture,
  HtmlEmailScan,
  HtmlSpan,
} from '@/types/interfaces/html-email'
import { EMAIL_CLIENT_ORDER, EMAIL_FEATURES, EMAIL_SUPPORT } from '@/constants/html-email-support'
import { htmlEmailPlaces } from '@/lib/html-email-places'
import { htmlAttribute } from '@/lib/html-email-tokens'
import { cssFunctions } from '@/lib/html-email-css'

const indexOfFeatures = (): HtmlEmailFeatureIndex => {
  const index: HtmlEmailFeatureIndex = {
    properties: new Map(),
    functions: new Map(),
    tags: new Map(),
    attributes: new Map(),
    rules: new Map(),
    units: [],
    media: [],
    selectors: [],
    nested: [],
    anchors: [],
    pictures: [],
  }
  const add = (map: Map<string, EmailFeature[]>, names: string[], feature: EmailFeature) => {
    for (const name of names) map.set(name, [...(map.get(name) ?? []), feature])
  }
  for (const feature of EMAIL_FEATURES) {
    const { finds } = feature
    add(index.properties, finds.properties ?? [], feature)
    if (!finds.properties) add(index.functions, finds.functions ?? [], feature)
    add(index.tags, finds.tags ?? [], feature)
    add(index.attributes, finds.attributes ?? [], feature)
    add(index.rules, finds.rules ?? [], feature)
    if (finds.units) index.units.push(feature)
    if (finds.media) index.media.push(feature)
    if (finds.selectors) index.selectors.push(feature)
    if (finds.nested) index.nested.push(feature)
    if (finds.anchors) index.anchors.push(feature)
    if (finds.pictures) index.pictures.push(feature)
  }
  return index
}

const holdsUnit = (value: string, units: string[]): boolean =>
  value
    .split(CSS_VALUE_PARTS)
    .some((part) => CSS_NUMBER_START.test(part) && units.some((unit) => part.endsWith(unit)))

const declares = (
  { finds }: EmailFeature,
  value: string,
  functions: string[],
  element: string | null,
): boolean => {
  if ((finds.inside || finds.outside) && element === null) return false
  if (element !== null && finds.inside && !finds.inside.includes(element)) return false
  if (element !== null && finds.outside?.includes(element)) return false
  if (finds.values) return finds.values.includes(value)
  if (finds.functions) return finds.functions.some((name) => functions.includes(name))
  if (finds.negative) return CSS_NEGATIVE.test(value)
  return !CSS_NO_EFFECT.includes(value)
}

const pictureFits = ({ kind, src }: HtmlEmailPicture, names: string[]): boolean =>
  names.some((name) =>
    name === HTML_EMAIL_PICTURE_DATA
      ? kind === HTML_EMAIL_PICTURE_KINDS.DATA
      : kind !== HTML_EMAIL_PICTURE_KINDS.DATA &&
        (src.split(HTML_EMAIL_ADDRESS_END, 1)[0] ?? '').toLowerCase().endsWith(`.${name}`),
  )

const weightOf = ({ support }: EmailFeature): number =>
  EMAIL_CLIENT_ORDER.reduce(
    (weight, client) =>
      weight +
      (support[client] === EMAIL_SUPPORT.NO ? 3 : support[client] === EMAIL_SUPPORT.PART ? 1 : 0),
    0,
  )

export const htmlEmailFeatures = (scan: HtmlEmailScan): HtmlEmailFeatureUse[] => {
  const index = indexOfFeatures()
  const uses = new Map<EmailFeature, HtmlSpan[]>()

  const use = (features: EmailFeature[] | undefined, from: number, to: number): void => {
    for (const feature of features ?? []) {
      const spans = uses.get(feature)
      if (!spans) uses.set(feature, [{ from, to }])
      else if (spans.length < HTML_EMAIL_PLACES_MOST) spans.push({ from, to })
    }
  }

  const readDeclaration = (
    { name, value }: CssDeclaration,
    element: string | null,
    from: number,
    to: number,
  ): void => {
    const written = value
      .slice(0, HTML_EMAIL_VALUE_MOST)
      .toLowerCase()
      .replace(HTML_EMAIL_IMPORTANT, '')
      .trim()
    const functions = cssFunctions(written)
    const declared = index.properties
      .get(name)
      ?.filter((feature) => declares(feature, written, functions, element))
    use(declared, from, to)
    for (const called of new Set(functions)) use(index.functions.get(called), from, to)
    use(
      index.units.filter((feature) => holdsUnit(written, feature.finds.units ?? [])),
      from,
      to,
    )
  }

  for (const token of scan.tags) {
    const tagged = index.tags
      .get(token.name)
      ?.filter(
        ({ finds }) =>
          !finds.stylesheet ||
          htmlAttribute(token, 'rel')?.toLowerCase().includes(HTML_EMAIL_STYLESHEET),
      )
    use(tagged, token.start, token.end)
    for (const { name } of token.attributes) {
      use(index.attributes.get(name), token.start, token.end)
    }
  }
  for (const { element, declarations, hidden, from, to } of scan.inline) {
    if (!hidden) for (const each of declarations) readDeclaration(each, element, from, to)
  }
  for (const { sheet, from: base } of scan.styles) {
    for (const rule of sheet.rules) {
      const prelude = rule.prelude.slice(0, HTML_EMAIL_VALUE_MOST).toLowerCase()
      const from = base + rule.at
      const to = from + rule.prelude.length
      const isAt = rule.kind === CSS_RULE_KINDS.AT
      if (isAt) use(index.rules.get(prelude.split(CSS_WORD_END, 1)[0] ?? ''), from, to)
      else if (rule.nested) use(index.nested, from, to)
      const named = isAt
        ? index.media.filter(({ finds }) => finds.media?.some((word) => prelude.includes(word)))
        : index.selectors.filter(({ finds }) =>
            finds.selectors?.some((word) => prelude.includes(word)),
          )
      use(named, from, to)
      for (const each of rule.declarations) {
        readDeclaration(each, null, base + each.at, base + each.end)
      }
    }
  }
  for (const { kind, from, to } of scan.links) {
    if (kind === HTML_EMAIL_LINK_KINDS.ANCHOR) use(index.anchors, from, to)
  }
  for (const picture of scan.pictures) {
    use(
      index.pictures.filter(({ finds }) => pictureFits(picture, finds.pictures ?? [])),
      picture.from,
      picture.to,
    )
  }
  return [...uses]
    .map(([feature, spans]) => ({ feature, places: htmlEmailPlaces(scan.starts, spans) }))
    .toSorted((a, b) => weightOf(b.feature) - weightOf(a.feature))
}
