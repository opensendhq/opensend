import { DASHBOARD_HEX_RADIX } from '#api/constants/dashboard'
import {
  DASHBOARD_DESIGN_ALIGNS,
  DASHBOARD_DESIGN_ALT_MAX,
  DASHBOARD_DESIGN_BODY_PATH,
  DASHBOARD_DESIGN_CHILDREN_FIELD,
  DASHBOARD_DESIGN_CLASS_MAX,
  DASHBOARD_DESIGN_CLASS_MESSAGE,
  DASHBOARD_DESIGN_CLASS_NAMES,
  DASHBOARD_DESIGN_CLASS_SEPARATOR,
  DASHBOARD_DESIGN_CODE_NAME_MAX,
  DASHBOARD_DESIGN_COLUMN_MESSAGE,
  DASHBOARD_DESIGN_CONTAINER_KINDS,
  DASHBOARD_DESIGN_CSS_BANNED,
  DASHBOARD_DESIGN_CSS_CODE_POINT_MAX,
  DASHBOARD_DESIGN_CSS_COMMENT,
  DASHBOARD_DESIGN_CSS_ESCAPE,
  DASHBOARD_DESIGN_CSS_HEX_ESCAPE,
  DASHBOARD_DESIGN_CSS_MAX,
  DASHBOARD_DESIGN_DARK_PROPERTIES,
  DASHBOARD_DESIGN_DEEP_MESSAGE,
  DASHBOARD_DESIGN_DEPTH_MAX,
  DASHBOARD_DESIGN_DEVICES,
  DASHBOARD_DESIGN_FIELDS,
  DASHBOARD_DESIGN_FONT_FALLBACK_MESSAGE,
  DASHBOARD_DESIGN_FONT_FIELD_NOTES,
  DASHBOARD_DESIGN_FONT_FORMATS,
  DASHBOARD_DESIGN_FONT_NAME,
  DASHBOARD_DESIGN_FONT_NAME_MESSAGE,
  DASHBOARD_DESIGN_FONT_SCHEME,
  DASHBOARD_DESIGN_FONT_STYLES,
  DASHBOARD_DESIGN_FONT_VARIABLE_MESSAGE,
  DASHBOARD_DESIGN_FONT_WEIGHT_MAX,
  DASHBOARD_DESIGN_FONT_WEIGHT_MESSAGE,
  DASHBOARD_DESIGN_FONT_WEIGHT_MIN,
  DASHBOARD_DESIGN_FONT_WEIGHT_RANGE,
  DASHBOARD_DESIGN_FONT_WEIGHT_STEP,
  DASHBOARD_DESIGN_FONT_WEIGHTS,
  DASHBOARD_DESIGN_FONTS_MAX,
  DASHBOARD_DESIGN_HEADINGS,
  DASHBOARD_DESIGN_ID,
  DASHBOARD_DESIGN_ID_AGAIN,
  DASHBOARD_DESIGN_ID_FIELD,
  DASHBOARD_DESIGN_ID_JOINER,
  DASHBOARD_DESIGN_ID_MESSAGE,
  DASHBOARD_DESIGN_ID_NOTE,
  DASHBOARD_DESIGN_ID_START,
  DASHBOARD_DESIGN_JSON_MAX,
  DASHBOARD_DESIGN_JSON_MESSAGE,
  DASHBOARD_DESIGN_KIND_FIELDS,
  DASHBOARD_DESIGN_KINDS,
  DASHBOARD_DESIGN_LENGTH_MAX,
  DASHBOARD_DESIGN_MANY_MESSAGE,
  DASHBOARD_DESIGN_NEEDED_FIELDS,
  DASHBOARD_DESIGN_NODES_MAX,
  DASHBOARD_DESIGN_NOTES,
  DASHBOARD_DESIGN_NULL_BYTE,
  DASHBOARD_DESIGN_NULL_MESSAGE,
  DASHBOARD_DESIGN_PAGE_NOTES,
  DASHBOARD_DESIGN_PAGE_RULES,
  DASHBOARD_DESIGN_PHONE_PROPERTIES,
  DASHBOARD_DESIGN_PREVIEW_MAX,
  DASHBOARD_DESIGN_ROW_MESSAGE,
  DASHBOARD_DESIGN_RULE_PREFIX,
  DASHBOARD_DESIGN_STYLE_DASH,
  DASHBOARD_DESIGN_STYLE_NAME_MAX,
  DASHBOARD_DESIGN_STYLE_PROPERTIES,
  DASHBOARD_DESIGN_STYLE_VALUE_MAX,
  DASHBOARD_DESIGN_TARGETS,
  DASHBOARD_DESIGN_TEXT_FIELD,
  DASHBOARD_DESIGN_URL_MAX,
  DASHBOARD_DESIGN_URL_PART_MESSAGE,
  DASHBOARD_DESIGN_URL_SCHEMES,
  DASHBOARD_DESIGN_VALIGNS,
  DASHBOARD_DESIGN_WHOLE_SLOT,
  dashboardDesignClassTakenMessage,
  dashboardDesignCssMessage,
  dashboardDesignDarkMessage,
  dashboardDesignFieldMessage,
  dashboardDesignFontSchemeMessage,
  dashboardDesignFontTwiceMessage,
  dashboardDesignFontUrlMessage,
  dashboardDesignIdMessage,
  dashboardDesignNeededMessage,
  dashboardDesignPhoneMessage,
  dashboardDesignRuleIdMessage,
  dashboardDesignSchemeMessage,
  dashboardDesignStyleMessage,
  dashboardDesignTextMax,
  dashboardDesignUrlMessage,
  dashboardDesignValueMessage,
} from '#api/constants/dashboard-design'
import { FONT_FAMILY_PATTERN } from '#api/constants/fonts'
import { valuesOf } from '#api/constants/sets'
import {
  fontFaceKey,
  fontFamilyKey,
  fontStyleOf,
  fontWeightText,
} from '#api/lib/dashboard/design-fonts'
import {
  designCssProperty,
  designCssValue,
  designIsRuled,
} from '#api/lib/dashboard/design-rules'
import { hostedFontOf } from '#api/lib/dashboard/image-places'
import { slotsIn } from '#api/lib/dashboard/slots'
import type {
  DashboardDesign,
  DashboardDesignBlock,
  DashboardDesignBlockDraft,
  DashboardDesignDraft,
} from '#api/types/interfaces/dashboard-design'
import type { DashboardDesignWalk } from '#api/types/interfaces/dashboard-design-kit'
import type {
  DashboardDesignFontWeight,
  DashboardDesignFontWeightRange,
  DashboardDesignKind,
  DashboardDesignStyle,
  DashboardDesignTrail,
} from '#api/types/types/dashboard-design'
import { z, type ZodIssue } from 'zod'

export const designStyleName = (property: string): string =>
  property.replace(DASHBOARD_DESIGN_STYLE_DASH, (_dash, letter: string) => letter.toUpperCase())

const nullFree = (text: z.ZodString) =>
  text.refine(
    (value) => !value.includes(DASHBOARD_DESIGN_NULL_BYTE),
    DASHBOARD_DESIGN_NULL_MESSAGE,
  )

const plainText = (max: number) => nullFree(z.string().max(max))

const patternsOf = (property: string): RegExp[] | null => {
  const name = designCssProperty(property)
  return Object.hasOwn(DASHBOARD_DESIGN_STYLE_PROPERTIES, name)
    ? (DASHBOARD_DESIGN_STYLE_PROPERTIES[name] ?? null)
    : null
}

const storedStyle = (style: Record<string, string | number>): DashboardDesignStyle =>
  Object.fromEntries(
    Object.entries(style).map(([property, value]) => [
      designStyleName(property),
      typeof value === 'string' ? value.trim() : value,
    ]),
  )

const styleRecord = z.record(
  z.string().max(DASHBOARD_DESIGN_STYLE_NAME_MAX),
  z.union([plainText(DASHBOARD_DESIGN_STYLE_VALUE_MAX), z.number()]),
)

export const designStyle = styleRecord
  .superRefine((style, ctx) => {
    for (const [property, value] of Object.entries(style)) {
      const patterns = patternsOf(property)
      if (!patterns) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [property],
          message: dashboardDesignStyleMessage(property),
        })
        continue
      }
      if (typeof value === 'number') continue
      if (!patterns.some((pattern) => pattern.test(value.trim()))) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [property],
          message: dashboardDesignValueMessage(property, value),
        })
      }
    }
  })
  .transform(storedStyle)

const lookOf = (allowed: string[], refusal: (property: string) => string) =>
  styleRecord
    .superRefine((look, ctx) => {
      for (const [property, value] of Object.entries(look)) {
        const name = designStyleName(property)
        const patterns = allowed.includes(name) ? patternsOf(name) : null
        if (!patterns) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [property],
            message: refusal(property),
          })
          continue
        }
        const written = designCssValue(name, value)
        if (!patterns.some((pattern) => pattern.test(written))) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [property],
            message: dashboardDesignValueMessage(property, String(value)),
          })
        }
      }
    })
    .transform(storedStyle)

const designPhone = lookOf(DASHBOARD_DESIGN_PHONE_PROPERTIES, dashboardDesignPhoneMessage)

const designDark = lookOf(DASHBOARD_DESIGN_DARK_PROPERTIES, dashboardDesignDarkMessage)

const designClassName = z
  .string()
  .trim()
  .max(DASHBOARD_DESIGN_CLASS_MAX)
  .superRefine((value, ctx) => {
    if (!DASHBOARD_DESIGN_CLASS_NAMES.test(value)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: DASHBOARD_DESIGN_CLASS_MESSAGE })
      return
    }
    const taken = value
      .split(DASHBOARD_DESIGN_CLASS_SEPARATOR)
      .find((name) => name.startsWith(DASHBOARD_DESIGN_RULE_PREFIX))
    if (taken !== undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: dashboardDesignClassTakenMessage(taken),
      })
    }
  })

const cssLetter = (hex: string): string => {
  const point = Number.parseInt(hex, DASHBOARD_HEX_RADIX)
  return point > 0 && point <= DASHBOARD_DESIGN_CSS_CODE_POINT_MAX
    ? String.fromCodePoint(point)
    : ''
}

const cssAsRead = (css: string): string =>
  css
    .replace(DASHBOARD_DESIGN_CSS_COMMENT, '')
    .replace(DASHBOARD_DESIGN_CSS_HEX_ESCAPE, (_escape, hex: string) => cssLetter(hex))
    .replace(DASHBOARD_DESIGN_CSS_ESCAPE, (_escape, letter: string) => letter)

const cssBanned = (css: string): string | undefined => {
  const texts = [css.toLowerCase(), cssAsRead(css).toLowerCase()]
  return DASHBOARD_DESIGN_CSS_BANNED.find((banned) => texts.some((text) => text.includes(banned)))
}

export const designCss = plainText(DASHBOARD_DESIGN_CSS_MAX).superRefine((css, ctx) => {
  const banned = cssBanned(css)
  if (banned !== undefined) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: dashboardDesignCssMessage(banned) })
  }
})

const parsedUrl = (value: string): URL | null => {
  try {
    return new URL(value)
  } catch {
    return null
  }
}

export const designUrl = z
  .string()
  .trim()
  .min(1)
  .max(DASHBOARD_DESIGN_URL_MAX)
  .superRefine((value, ctx) => {
    if (DASHBOARD_DESIGN_WHOLE_SLOT.test(value)) return
    if (slotsIn(value).length > 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: DASHBOARD_DESIGN_URL_PART_MESSAGE })
      return
    }
    const url = parsedUrl(value)
    if (!url) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: dashboardDesignUrlMessage(value) })
      return
    }
    if (!DASHBOARD_DESIGN_URL_SCHEMES.includes(url.protocol)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: dashboardDesignSchemeMessage(url.protocol),
      })
    }
  })

const designLength = z.union([z.string().trim().min(1).max(DASHBOARD_DESIGN_LENGTH_MAX), z.number()])

export const designBlock = z
  .object({
    kind: z.nativeEnum({ ...DASHBOARD_DESIGN_KINDS }).describe(DASHBOARD_DESIGN_NOTES.kind),
    id: z
      .string()
      .regex(DASHBOARD_DESIGN_ID, DASHBOARD_DESIGN_ID_MESSAGE)
      .optional()
      .describe(DASHBOARD_DESIGN_NOTES.id),
    style: designStyle.optional().describe(DASHBOARD_DESIGN_NOTES.style),
    align: z
      .nativeEnum({ ...DASHBOARD_DESIGN_ALIGNS })
      .optional()
      .describe(DASHBOARD_DESIGN_NOTES.align),
    className: designClassName.optional().describe(DASHBOARD_DESIGN_NOTES.className),
    only: z
      .nativeEnum({ ...DASHBOARD_DESIGN_DEVICES })
      .optional()
      .describe(DASHBOARD_DESIGN_NOTES.only),
    phone: designPhone.optional().describe(DASHBOARD_DESIGN_NOTES.phone),
    dark: designDark.optional().describe(DASHBOARD_DESIGN_NOTES.dark),
    text: nullFree(z.string()).optional().describe(DASHBOARD_DESIGN_NOTES.text),
    children: z
      .array(z.unknown())
      .max(DASHBOARD_DESIGN_NODES_MAX)
      .optional()
      .describe(DASHBOARD_DESIGN_NOTES.children),
    href: designUrl.optional().describe(DASHBOARD_DESIGN_NOTES.href),
    target: z
      .nativeEnum({ ...DASHBOARD_DESIGN_TARGETS })
      .optional()
      .describe(DASHBOARD_DESIGN_NOTES.target),
    src: designUrl.optional().describe(DASHBOARD_DESIGN_NOTES.src),
    alt: plainText(DASHBOARD_DESIGN_ALT_MAX).optional().describe(DASHBOARD_DESIGN_NOTES.alt),
    width: designLength.optional().describe(DASHBOARD_DESIGN_NOTES.width),
    height: designLength.optional().describe(DASHBOARD_DESIGN_NOTES.height),
    valign: z
      .nativeEnum({ ...DASHBOARD_DESIGN_VALIGNS })
      .optional()
      .describe(DASHBOARD_DESIGN_NOTES.valign),
    as: z.nativeEnum({ ...DASHBOARD_DESIGN_HEADINGS }).optional().describe(DASHBOARD_DESIGN_NOTES.as),
    language: z
      .string()
      .trim()
      .max(DASHBOARD_DESIGN_CODE_NAME_MAX)
      .optional()
      .describe(DASHBOARD_DESIGN_NOTES.language),
    theme: z
      .string()
      .trim()
      .max(DASHBOARD_DESIGN_CODE_NAME_MAX)
      .optional()
      .describe(DASHBOARD_DESIGN_NOTES.theme),
    lineNumbers: z.boolean().optional().describe(DASHBOARD_DESIGN_NOTES.lineNumbers),
    stack: z.boolean().optional().describe(DASHBOARD_DESIGN_NOTES.stack),
  })
  .strict()

const walkOf = (): DashboardDesignWalk => ({ nodes: 0, ids: new Set() })

const noted = (ctx: z.RefinementCtx, path: (string | number)[], message: string): void =>
  ctx.addIssue({ code: z.ZodIssueCode.custom, path, message })

const holdsBlocks = (kind: DashboardDesignKind): boolean =>
  DASHBOARD_DESIGN_CONTAINER_KINDS.includes(kind)

export const designIssueAt = (
  issue: ZodIssue,
  placed: (trail: DashboardDesignTrail) => DashboardDesignTrail,
): ZodIssue => ({ ...issue, path: placed(issue.path) })

const blocksOf = (
  raw: unknown[],
  path: (string | number)[],
  depth: number,
  parent: DashboardDesignKind | null,
  walk: DashboardDesignWalk,
  ctx: z.RefinementCtx,
): DashboardDesignBlockDraft[] =>
  raw.flatMap((entry, index): DashboardDesignBlockDraft[] => {
    const here = [...path, index]
    if (depth > DASHBOARD_DESIGN_DEPTH_MAX) {
      noted(ctx, here, DASHBOARD_DESIGN_DEEP_MESSAGE)
      return []
    }
    walk.nodes += 1
    if (walk.nodes > DASHBOARD_DESIGN_NODES_MAX) {
      if (walk.nodes === DASHBOARD_DESIGN_NODES_MAX + 1) {
        noted(ctx, here, DASHBOARD_DESIGN_MANY_MESSAGE)
      }
      return []
    }
    const parsed = designBlock.safeParse(entry)
    if (!parsed.success) {
      for (const found of parsed.error.issues) {
        ctx.addIssue(designIssueAt(found, (trail) => [...here, ...trail]) as z.core.$ZodRawIssue)
      }
      return []
    }
    const { children: inside, ...block } = parsed.data
    const taken = DASHBOARD_DESIGN_KIND_FIELDS[block.kind]
    for (const field of DASHBOARD_DESIGN_FIELDS) {
      if (parsed.data[field] !== undefined && !taken.includes(field)) {
        noted(ctx, [...here, field], dashboardDesignFieldMessage(block.kind, field))
      }
    }
    for (const field of DASHBOARD_DESIGN_NEEDED_FIELDS[block.kind]) {
      if (parsed.data[field] === undefined) {
        noted(ctx, [...here, field], dashboardDesignNeededMessage(block.kind, field))
      }
    }
    const longest = dashboardDesignTextMax(block.kind)
    if (block.text !== undefined && block.text.length > longest) {
      ctx.addIssue({
        code: z.ZodIssueCode.too_big,
        origin: 'string',
        maximum: longest,
        inclusive: true,
        input: block.text,
        path: [...here, DASHBOARD_DESIGN_TEXT_FIELD],
      })
    }
    if (parent === DASHBOARD_DESIGN_KINDS.ROW && block.kind !== DASHBOARD_DESIGN_KINDS.COLUMN) {
      noted(ctx, here, DASHBOARD_DESIGN_ROW_MESSAGE)
    }
    if (block.kind === DASHBOARD_DESIGN_KINDS.COLUMN && parent !== DASHBOARD_DESIGN_KINDS.ROW) {
      noted(ctx, here, DASHBOARD_DESIGN_COLUMN_MESSAGE)
    }
    if (block.id !== undefined) {
      if (walk.ids.has(block.id)) {
        noted(ctx, [...here, DASHBOARD_DESIGN_ID_FIELD], dashboardDesignIdMessage(block.id))
      }
      walk.ids.add(block.id)
      if (DASHBOARD_DESIGN_PAGE_RULES.includes(block.id) && designIsRuled(block)) {
        noted(ctx, [...here, DASHBOARD_DESIGN_ID_FIELD], dashboardDesignRuleIdMessage(block.id))
      }
    }
    if (!holdsBlocks(block.kind)) return [block]
    return [
      {
        ...block,
        children: blocksOf(
          inside ?? [],
          [...here, DASHBOARD_DESIGN_CHILDREN_FIELD],
          depth + 1,
          block.kind,
          walk,
          ctx,
        ),
      },
    ]
  })

export const designPreview = plainText(DASHBOARD_DESIGN_PREVIEW_MAX)

export const designStyleChanges = z.record(
  z.string().max(DASHBOARD_DESIGN_STYLE_NAME_MAX),
  z.union([plainText(DASHBOARD_DESIGN_STYLE_VALUE_MAX), z.number(), z.null()]),
)

const fontUrlProblem = (value: string, url: URL | null): string | null => {
  if (slotsIn(value).length > 0) return DASHBOARD_DESIGN_FONT_VARIABLE_MESSAGE
  if (!url) return dashboardDesignFontUrlMessage(value)
  return url.protocol === DASHBOARD_DESIGN_FONT_SCHEME || hostedFontOf(url.href, null)
    ? null
    : dashboardDesignFontSchemeMessage(url.protocol)
}

const designFontUrl = z
  .string()
  .trim()
  .min(1)
  .max(DASHBOARD_DESIGN_URL_MAX)
  .transform((value, ctx): string => {
    const url = parsedUrl(value)
    const problem = fontUrlProblem(value, url)
    if (problem !== null) ctx.addIssue({ code: z.ZodIssueCode.custom, message: problem })
    return problem === null && url ? url.href : value
  })

const isWeightNumber = (weight: number): boolean =>
  Number.isInteger(weight) &&
  weight >= DASHBOARD_DESIGN_FONT_WEIGHT_MIN &&
  weight <= DASHBOARD_DESIGN_FONT_WEIGHT_MAX &&
  weight % DASHBOARD_DESIGN_FONT_WEIGHT_STEP === 0

const isWeightRange = (weight: string): weight is DashboardDesignFontWeightRange => {
  const [, lightest, heaviest] = DASHBOARD_DESIGN_FONT_WEIGHT_RANGE.exec(weight) ?? []
  const low = Number(lightest)
  const high = Number(heaviest)
  return isWeightNumber(low) && isWeightNumber(high) && low < high
}

const isFontWeight = (
  weight: string | number,
): weight is number | DashboardDesignFontWeight | DashboardDesignFontWeightRange =>
  typeof weight === 'number'
    ? isWeightNumber(weight)
    : valuesOf(DASHBOARD_DESIGN_FONT_WEIGHTS).some((word) => word === weight) ||
      isWeightRange(weight)

const designFont = z
  .object({
    family: z
      .string()
      .trim()
      .regex(DASHBOARD_DESIGN_FONT_NAME, DASHBOARD_DESIGN_FONT_NAME_MESSAGE)
      .describe(DASHBOARD_DESIGN_FONT_FIELD_NOTES.family),
    fallback: z
      .string()
      .trim()
      .regex(FONT_FAMILY_PATTERN, DASHBOARD_DESIGN_FONT_FALLBACK_MESSAGE)
      .refine((fallback) => fontFamilyKey(fallback) !== '', DASHBOARD_DESIGN_FONT_FALLBACK_MESSAGE)
      .describe(DASHBOARD_DESIGN_FONT_FIELD_NOTES.fallback),
    url: designFontUrl.describe(DASHBOARD_DESIGN_FONT_FIELD_NOTES.url),
    format: z
      .nativeEnum({ ...DASHBOARD_DESIGN_FONT_FORMATS })
      .describe(DASHBOARD_DESIGN_FONT_FIELD_NOTES.format),
    weight: z
      .union([z.number(), z.string()])
      .refine(isFontWeight, DASHBOARD_DESIGN_FONT_WEIGHT_MESSAGE)
      .optional()
      .describe(DASHBOARD_DESIGN_FONT_FIELD_NOTES.weight),
    style: z
      .nativeEnum({ ...DASHBOARD_DESIGN_FONT_STYLES })
      .optional()
      .describe(DASHBOARD_DESIGN_FONT_FIELD_NOTES.style),
  })
  .strict()

export const designFonts = z
  .array(designFont)
  .max(DASHBOARD_DESIGN_FONTS_MAX)
  .superRefine((fonts, ctx) => {
    const seen = new Set<string>()
    for (const [index, font] of fonts.entries()) {
      const face = fontFaceKey(font)
      if (seen.has(face)) {
        noted(
          ctx,
          [index],
          dashboardDesignFontTwiceMessage(font.family, fontWeightText(font), fontStyleOf(font)),
        )
      }
      seen.add(face)
    }
  })

export const designInput = z
  .object({
    preview: designPreview.optional().describe(DASHBOARD_DESIGN_PAGE_NOTES.preview),
    style: designStyle.optional().describe(DASHBOARD_DESIGN_PAGE_NOTES.style),
    dark: designDark.optional().describe(DASHBOARD_DESIGN_PAGE_NOTES.dark),
    fonts: designFonts.optional().describe(DASHBOARD_DESIGN_PAGE_NOTES.fonts),
    css: designCss.optional().describe(DASHBOARD_DESIGN_PAGE_NOTES.css),
    body: z
      .array(designBlock)
      .max(DASHBOARD_DESIGN_NODES_MAX)
      .describe(DASHBOARD_DESIGN_PAGE_NOTES.body),
  })
  .strict()
  .transform((design, ctx): DashboardDesignDraft => {
    const body = blocksOf(design.body, [...DASHBOARD_DESIGN_BODY_PATH], 1, null, walkOf(), ctx)
    const shaped: DashboardDesignDraft = {
      ...(design.preview === undefined ? {} : { preview: design.preview }),
      ...(design.style === undefined ? {} : { style: design.style }),
      ...(design.dark === undefined ? {} : { dark: design.dark }),
      ...(design.fonts === undefined || design.fonts.length === 0 ? {} : { fonts: design.fonts }),
      ...(design.css === undefined ? {} : { css: design.css }),
      body,
    }
    if (JSON.stringify(shaped).length > DASHBOARD_DESIGN_JSON_MAX) {
      noted(ctx, [], DASHBOARD_DESIGN_JSON_MESSAGE)
    }
    return shaped
  })

const viewStyle = z.record(z.string(), z.union([z.string(), z.number()]))

const designBlockView = z.object({
  kind: z.nativeEnum({ ...DASHBOARD_DESIGN_KINDS }).describe(DASHBOARD_DESIGN_NOTES.kind),
  id: z.string().describe(DASHBOARD_DESIGN_ID_NOTE),
  style: viewStyle.optional().describe(DASHBOARD_DESIGN_NOTES.style),
  align: z.nativeEnum({ ...DASHBOARD_DESIGN_ALIGNS }).optional().describe(DASHBOARD_DESIGN_NOTES.align),
  className: z.string().optional().describe(DASHBOARD_DESIGN_NOTES.className),
  only: z.nativeEnum({ ...DASHBOARD_DESIGN_DEVICES }).optional().describe(DASHBOARD_DESIGN_NOTES.only),
  phone: viewStyle.optional().describe(DASHBOARD_DESIGN_NOTES.phone),
  dark: viewStyle.optional().describe(DASHBOARD_DESIGN_NOTES.dark),
  text: z.string().optional().describe(DASHBOARD_DESIGN_NOTES.text),
  children: z.array(z.unknown()).optional().describe(DASHBOARD_DESIGN_NOTES.children),
  href: z.string().optional().describe(DASHBOARD_DESIGN_NOTES.href),
  target: z
    .nativeEnum({ ...DASHBOARD_DESIGN_TARGETS })
    .optional()
    .describe(DASHBOARD_DESIGN_NOTES.target),
  src: z.string().optional().describe(DASHBOARD_DESIGN_NOTES.src),
  alt: z.string().optional().describe(DASHBOARD_DESIGN_NOTES.alt),
  width: z.union([z.string(), z.number()]).optional().describe(DASHBOARD_DESIGN_NOTES.width),
  height: z.union([z.string(), z.number()]).optional().describe(DASHBOARD_DESIGN_NOTES.height),
  valign: z
    .nativeEnum({ ...DASHBOARD_DESIGN_VALIGNS })
    .optional()
    .describe(DASHBOARD_DESIGN_NOTES.valign),
  as: z.nativeEnum({ ...DASHBOARD_DESIGN_HEADINGS }).optional().describe(DASHBOARD_DESIGN_NOTES.as),
  language: z.string().optional().describe(DASHBOARD_DESIGN_NOTES.language),
  theme: z.string().optional().describe(DASHBOARD_DESIGN_NOTES.theme),
  lineNumbers: z.boolean().optional().describe(DASHBOARD_DESIGN_NOTES.lineNumbers),
  stack: z.boolean().optional().describe(DASHBOARD_DESIGN_NOTES.stack),
})

const designFontView = z.object({
  family: z.string().describe(DASHBOARD_DESIGN_FONT_FIELD_NOTES.family),
  fallback: z.string().describe(DASHBOARD_DESIGN_FONT_FIELD_NOTES.fallback),
  url: z.string().describe(DASHBOARD_DESIGN_FONT_FIELD_NOTES.url),
  format: z
    .nativeEnum({ ...DASHBOARD_DESIGN_FONT_FORMATS })
    .describe(DASHBOARD_DESIGN_FONT_FIELD_NOTES.format),
  weight: z
    .union([z.number(), z.string()])
    .optional()
    .describe(DASHBOARD_DESIGN_FONT_FIELD_NOTES.weight),
  style: z
    .nativeEnum({ ...DASHBOARD_DESIGN_FONT_STYLES })
    .optional()
    .describe(DASHBOARD_DESIGN_FONT_FIELD_NOTES.style),
})

export const designView = z.object({
  preview: z.string().optional().describe(DASHBOARD_DESIGN_PAGE_NOTES.preview),
  style: viewStyle.optional().describe(DASHBOARD_DESIGN_PAGE_NOTES.style),
  dark: viewStyle.optional().describe(DASHBOARD_DESIGN_PAGE_NOTES.dark),
  fonts: z.array(designFontView).optional().describe(DASHBOARD_DESIGN_PAGE_NOTES.fonts),
  css: z.string().optional().describe(DASHBOARD_DESIGN_PAGE_NOTES.css),
  body: z.array(designBlockView).describe(DASHBOARD_DESIGN_PAGE_NOTES.body),
}) as unknown as z.ZodType<DashboardDesign, DashboardDesign>

const idsIn = (blocks: DashboardDesignBlockDraft[], into: Set<string>): Set<string> => {
  for (const block of blocks) {
    if (block.id !== undefined) into.add(block.id)
    if (block.children) idsIn(block.children, into)
  }
  return into
}

const freshId = (path: number[], taken: Set<string>): string => {
  const base = `${DASHBOARD_DESIGN_ID_START}${path.join(DASHBOARD_DESIGN_ID_JOINER)}`
  let id = base
  let attempt = 1
  while (taken.has(id)) {
    id = `${base}${DASHBOARD_DESIGN_ID_AGAIN}${attempt}`
    attempt += 1
  }
  taken.add(id)
  return id
}

const withIds = (
  blocks: DashboardDesignBlockDraft[],
  path: number[],
  taken: Set<string>,
): DashboardDesignBlock[] =>
  blocks.map((block, index): DashboardDesignBlock => {
    const here = [...path, index]
    const { children, id, ...own } = block
    return {
      ...own,
      id: id ?? freshId(here, taken),
      ...(children ? { children: withIds(children, here, taken) } : {}),
    }
  })

export const designWithIds = (draft: DashboardDesignDraft): DashboardDesign => ({
  ...draft,
  body: withIds(draft.body, [], idsIn(draft.body, new Set())),
})
