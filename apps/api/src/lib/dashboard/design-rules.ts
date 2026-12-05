import {
  DASHBOARD_DESIGN_BACKGROUND_COLOUR,
  DASHBOARD_DESIGN_BODY_CLASS,
  DASHBOARD_DESIGN_CLASS_SEPARATOR,
  DASHBOARD_DESIGN_DARK_FEATURE,
  DASHBOARD_DESIGN_DARK_MEDIA,
  DASHBOARD_DESIGN_DEVICES,
  DASHBOARD_DESIGN_DISPLAY,
  DASHBOARD_DESIGN_HIDDEN,
  DASHBOARD_DESIGN_IMPORTANT,
  DASHBOARD_DESIGN_KIND_DISPLAYS,
  DASHBOARD_DESIGN_PAGE_CLASS,
  DASHBOARD_DESIGN_PHONE_MEDIA,
  DASHBOARD_DESIGN_PIXEL_UNIT,
  DASHBOARD_DESIGN_SHOWN,
  DASHBOARD_DESIGN_SHOWN_TAGS,
  DASHBOARD_DESIGN_STACKED,
  DASHBOARD_DESIGN_STACKED_CELLS,
  DASHBOARD_DESIGN_STACKED_DISPLAY,
  DASHBOARD_DESIGN_STYLE_CAPITAL,
  DASHBOARD_DESIGN_STYLED_INSIDE,
  DASHBOARD_DESIGN_UNITLESS,
  dashboardDesignRuleClass,
} from '#api/constants/dashboard-design'
import type { DashboardDesign, DashboardDesignBlock } from '#api/types/interfaces/dashboard-design'
import type {
  DashboardDesignRuled,
  DashboardDesignRules,
} from '#api/types/interfaces/dashboard-design-kit'
import type { DashboardDesignStyle } from '#api/types/types/dashboard-design'

export const designCssProperty = (property: string): string =>
  property.replace(DASHBOARD_DESIGN_STYLE_CAPITAL, (letter) => `-${letter.toLowerCase()}`)

export const designCssValue = (property: string, value: string | number): string =>
  typeof value === 'number'
    ? `${value}${DASHBOARD_DESIGN_UNITLESS.includes(property) ? '' : DASHBOARD_DESIGN_PIXEL_UNIT}`
    : value.trim()

const isFilled = (look: DashboardDesignStyle | undefined): boolean =>
  look !== undefined && Object.keys(look).length > 0

export const designIsRuled = (block: DashboardDesignRuled): boolean =>
  block.only !== undefined || block.stack === true || isFilled(block.phone) || isFilled(block.dark)

export const designPageIsDark = (design: DashboardDesign): boolean => isFilled(design.dark)

const holdsDark = (blocks: DashboardDesignBlock[]): boolean =>
  blocks.some((block) => isFilled(block.dark) || holdsDark(block.children ?? []))

export const designIsSchemed = (design: DashboardDesign): boolean =>
  isFilled(design.dark) ||
  holdsDark(design.body) ||
  (design.css ?? '').toLowerCase().includes(DASHBOARD_DESIGN_DARK_FEATURE)

export const designClassOf = (block: DashboardDesignBlock): string | null => {
  const names = [
    ...(designIsRuled(block) ? [dashboardDesignRuleClass(block.id)] : []),
    ...(block.className ? [block.className] : []),
  ]
  return names.length === 0 ? null : names.join(DASHBOARD_DESIGN_CLASS_SEPARATOR)
}

const declarationsOf = (look: DashboardDesignStyle | undefined): Record<string, string> =>
  Object.fromEntries(
    Object.entries(look ?? {}).map(([property, value]) => [
      designCssProperty(property),
      designCssValue(property, value),
    ]),
  )

const ruleOf = (selector: string, declarations: Record<string, string>): string[] => {
  const lines = Object.entries(declarations).map(
    ([property, value]) => `${property}:${value}${DASHBOARD_DESIGN_IMPORTANT}`,
  )
  return lines.length === 0 ? [] : [`${selector}{${lines.join(';')}}`]
}

const blockRules = (block: DashboardDesignBlock, stacked: boolean): DashboardDesignRules => {
  const own = `.${dashboardDesignRuleClass(block.id)}`
  const styled = `${own}${DASHBOARD_DESIGN_STYLED_INSIDE[block.kind] ?? ''}`
  const shown = `${DASHBOARD_DESIGN_SHOWN_TAGS[block.kind] ?? ''}${own}`
  const display = stacked
    ? DASHBOARD_DESIGN_STACKED_DISPLAY
    : DASHBOARD_DESIGN_KIND_DISPLAYS[block.kind]
  const onPhone = block.only === DASHBOARD_DESIGN_DEVICES.PHONE
  const onDesktop = block.only === DASHBOARD_DESIGN_DEVICES.DESKTOP
  return {
    base: onPhone ? ruleOf(own, DASHBOARD_DESIGN_HIDDEN) : [],
    phone: [
      ...(onDesktop ? ruleOf(own, DASHBOARD_DESIGN_HIDDEN) : []),
      ...(onPhone
        ? ruleOf(shown, { [DASHBOARD_DESIGN_DISPLAY]: display, ...DASHBOARD_DESIGN_SHOWN })
        : []),
      ...(block.stack === true
        ? ruleOf(`${own}${DASHBOARD_DESIGN_STACKED_CELLS}`, DASHBOARD_DESIGN_STACKED)
        : []),
      ...ruleOf(styled, declarationsOf(block.phone)),
    ],
    dark: ruleOf(styled, declarationsOf(block.dark)),
  }
}

const rulesIn = (blocks: DashboardDesignBlock[], stacked: boolean): DashboardDesignRules[] =>
  blocks.flatMap((block) => [
    ...(designIsRuled(block) ? [blockRules(block, stacked)] : []),
    ...rulesIn(block.children ?? [], block.stack === true),
  ])

const pageRules = (design: DashboardDesign): DashboardDesignRules => {
  const dark = declarationsOf(design.dark)
  const background = designCssProperty(DASHBOARD_DESIGN_BACKGROUND_COLOUR)
  const filling = dark[background]
  return {
    base: [],
    phone: [],
    dark: [
      ...ruleOf(
        `.${DASHBOARD_DESIGN_BODY_CLASS}`,
        filling === undefined ? {} : { [background]: filling },
      ),
      ...ruleOf(`.${DASHBOARD_DESIGN_PAGE_CLASS}`, dark),
    ],
  }
}

export const designRulesCss = (design: DashboardDesign): string => {
  const rules = [pageRules(design), ...rulesIn(design.body, false)]
  const phone = rules.flatMap((rule) => rule.phone)
  const dark = rules.flatMap((rule) => rule.dark)
  return [
    ...rules.flatMap((rule) => rule.base),
    ...(phone.length === 0 ? [] : [`${DASHBOARD_DESIGN_PHONE_MEDIA}{${phone.join('')}}`]),
    ...(dark.length === 0 ? [] : [`${DASHBOARD_DESIGN_DARK_MEDIA}{${dark.join('')}}`]),
  ].join('')
}
