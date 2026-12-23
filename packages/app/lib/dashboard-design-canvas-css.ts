import {
  DASHBOARD_DESIGN_CANVAS_CONTAINER,
  DASHBOARD_DESIGN_CANVAS_DEVICE_WIDTH,
  DASHBOARD_DESIGN_CANVAS_GROUP_PRELUDE,
  DASHBOARD_DESIGN_CANVAS_GROUP_RULES,
  DASHBOARD_DESIGN_CANVAS_HOST_RULE,
  DASHBOARD_DESIGN_CANVAS_MEDIA_ALL,
  DASHBOARD_DESIGN_CANVAS_MEDIA_AND,
  DASHBOARD_DESIGN_CANVAS_MEDIA_TYPE,
  DASHBOARD_DESIGN_CANVAS_SHEET_READINGS,
  DASHBOARD_DESIGN_CANVAS_WIDTH,
  DASHBOARD_DESIGN_CANVAS_WIDTH_FEATURE,
} from '@/constants/dashboard-design-canvas'
import { designOwnCss } from '@/lib/dashboard-design-canvas-own'
import type { DashboardDesignCanvasStyles } from '@/types/interfaces/dashboard-design-canvas'
import { schemedEmailCss } from '@repo/ui/lib/email-body-frame'

const sheetOf = (css: string): CSSStyleSheet | null => {
  try {
    const sheet = new CSSStyleSheet()
    sheet.replaceSync(css)
    return sheet
  } catch {
    return null
  }
}

const containerQuery = (query: string): string | null => {
  const parts = query.trim().split(DASHBOARD_DESIGN_CANVAS_MEDIA_AND)
  const [first = ''] = parts
  const features = DASHBOARD_DESIGN_CANVAS_MEDIA_TYPE.test(first) ? parts.slice(1) : parts
  if (features.length === 0) return null
  if (!features.every((part) => DASHBOARD_DESIGN_CANVAS_WIDTH_FEATURE.test(part))) return null
  return features
    .map((part) => part.replace(DASHBOARD_DESIGN_CANVAS_DEVICE_WIDTH, DASHBOARD_DESIGN_CANVAS_WIDTH))
    .join(DASHBOARD_DESIGN_CANVAS_MEDIA_AND)
}

const mediaCss = (rule: CSSMediaRule, styles: DashboardDesignCanvasStyles): string => {
  const inner = rulesCss(rule.cssRules, styles)
  if (!inner) return ''
  const queries = Array.from(rule.media)
  if (queries.length === 0) return `@media ${DASHBOARD_DESIGN_CANVAS_MEDIA_ALL}{${inner}}`
  const kept: string[] = []
  const made: string[] = []
  for (const query of queries) {
    const condition = containerQuery(query)
    if (condition === null) kept.push(query)
    else made.push(`@container ${DASHBOARD_DESIGN_CANVAS_CONTAINER} ${condition}{${inner}}`)
  }
  if (kept.length > 0) made.push(`@media ${kept.join(', ')}{${inner}}`)
  return made.join('\n')
}

const preludeOf = ({ cssText }: CSSGroupingRule): string | null => {
  const prelude = cssText.slice(0, cssText.indexOf('{')).trim()
  const closed = prelude.split('(').length === prelude.split(')').length
  return closed && DASHBOARD_DESIGN_CANVAS_GROUP_PRELUDE.test(prelude) ? prelude : null
}

const groupCss = (rule: CSSGroupingRule, styles: DashboardDesignCanvasStyles): string => {
  const prelude = preludeOf(rule)
  const inner = prelude === null ? '' : rulesCss(rule.cssRules, styles)
  return inner ? `${prelude}{${inner}}` : ''
}

const ruleCss = (rule: CSSRule, styles: DashboardDesignCanvasStyles): string => {
  if (rule instanceof CSSFontFaceRule) {
    styles.faces.push(rule.cssText)
    return ''
  }
  if (rule instanceof CSSMediaRule) return mediaCss(rule, styles)
  if (rule instanceof CSSStyleRule || rule instanceof CSSKeyframesRule) {
    return DASHBOARD_DESIGN_CANVAS_HOST_RULE.test(rule.cssText) ? '' : designOwnCss(rule.cssText)
  }
  if (
    rule instanceof CSSGroupingRule &&
    DASHBOARD_DESIGN_CANVAS_GROUP_RULES.includes(rule.constructor.name)
  ) {
    return groupCss(rule, styles)
  }
  return ''
}

function rulesCss(rules: CSSRuleList, styles: DashboardDesignCanvasStyles): string {
  return Array.from(rules, (rule) => ruleCss(rule, styles))
    .filter(Boolean)
    .join('\n')
}

const readCss = (css: string, styles: DashboardDesignCanvasStyles): string => {
  const sheet = sheetOf(css)
  return sheet ? rulesCss(sheet.cssRules, styles) : ''
}

export const designCanvasCss = (css: string, styles: DashboardDesignCanvasStyles): string => {
  let made = readCss(schemedEmailCss(css, styles.scheme), styles)
  for (let reading = 0; reading < DASHBOARD_DESIGN_CANVAS_SHEET_READINGS; reading += 1) {
    const again = readCss(made, { ...styles, faces: [] })
    if (again === made) return made
    made = again
  }
  return ''
}
