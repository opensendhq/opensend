import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_DESIGN_IMAGE_PLACEHOLDER,
  DASHBOARD_DESIGN_LINK_PLACEHOLDER,
  DASHBOARD_DESIGN_WHOLE_SLOT,
} from '#api/constants/dashboard-design'
import {
  DASHBOARD_CALLS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import {
  DASHBOARD_STARTER_CACHE_SEPARATOR,
  DASHBOARD_STARTER_CATEGORIES,
  DASHBOARD_STARTER_STYLE_ORDER,
  DASHBOARD_STARTER_STYLES,
  DASHBOARD_STARTER_VARIABLE_KINDS,
} from '#api/constants/dashboard-starter-kit'
import {
  DASHBOARD_BROADCAST_STARTER_NOTE,
  DASHBOARD_STARTER_CACHE_MAX,
  DASHBOARD_STARTER_FIELD,
  DASHBOARD_STARTER_NOTE,
  DASHBOARD_STARTER_SAMPLE_ID,
  DASHBOARD_STARTER_STYLE_ALONE_MESSAGE,
  DASHBOARD_STARTER_STYLE_FIELD,
  DASHBOARD_STARTER_STYLE_NOTE,
  dashboardStarterBesideMessage,
  dashboardStarterMissingMessage,
} from '#api/constants/dashboard-starters'
import { compileDesign } from '#api/lib/dashboard/design-render'
import {
  designInput,
  designUrl,
  designView,
  designWithIds,
} from '#api/lib/dashboard/design-schemas'
import { invalidBecause, notFound } from '#api/lib/dashboard/errors'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { dashboardId, listOf, pageInput } from '#api/lib/dashboard/schemas'
import { filledSlots, slotsIn } from '#api/lib/dashboard/slots'
import type { DashboardContext } from '#api/types/interfaces/dashboard'
import type {
  DashboardDesign,
  DashboardDesignBlock,
  DashboardDesignCompiled,
  DashboardDesignHolder,
} from '#api/types/interfaces/dashboard-design'
import type {
  DashboardStarterBroadcastInput,
  DashboardStarterContent,
  DashboardStarterInput,
  DashboardStarterSpec,
  DashboardStarterTemplateInput,
  DashboardStarterWritten,
} from '#api/types/interfaces/dashboard-starters'
import type { DashboardStarterStyle } from '#api/types/types/dashboard-starters'
import { z } from 'zod'
import { withHostedFonts } from '#api/lib/dashboard/starter-fonts'

const starterStyle = z.nativeEnum({ ...DASHBOARD_STARTER_STYLES })

const starterVariableView = z.object({
  name: z.string().describe('The name of the variable. It stands in the message as `{{name}}`.'),
  label: z.string().describe('What the variable holds, in a few words.'),
  kind: z
    .nativeEnum({ ...DASHBOARD_STARTER_VARIABLE_KINDS })
    .describe(
      'What it takes: `text`, `url` for a full address or `image` for the address of a picture.',
    ),
  default: z
    .string()
    .nullable()
    .describe(
      'The value it gets when a send gives none. `null` when it has none: it then stays in the message as `{{name}}` until a send fills it.',
    ),
})

export const templateStarterView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.TEMPLATE_STARTER),
  id: z
    .string()
    .describe(
      'The id of the starter. Pass it as `starter` to `templates.create` or `broadcasts.create`.',
    ),
  name: z.string().describe('The name of the starter.'),
  description: z.string().describe('What the message is for and what it holds.'),
  category: z
    .nativeEnum({ ...DASHBOARD_STARTER_CATEGORIES })
    .describe('The kind of mail it is, such as `account` or `commerce`.'),
  subject: z
    .string()
    .describe('The subject line a template made from it starts with. `{{name}}` marks a variable.'),
  styles: z.array(starterStyle).describe('The looks it can be drawn in.'),
  defaultStyle: starterStyle.describe('The look it is drawn in when you name none.'),
})

export const templateStarterDrawnView = templateStarterView.extend({
  variables: z
    .array(starterVariableView)
    .describe('The variables of its subject and its message, each with its default.'),
  style: starterStyle.describe('The look it is drawn in here.'),
  design: designView.describe(
    'The blocks of the message in that look, with their colours for dark mode, shaped like the `design` of a template.',
  ),
  defaults: z
    .record(z.string(), z.string())
    .describe(
      'The default of every variable that has one, by name. A template made from the starter gets them.',
    ),
  html: z
    .string()
    .describe(
      'The HTML the design makes, with the defaults filled in. A variable with no default stays as `{{name}}`.',
    ),
  text: z.string().describe('The same message as plain text.'),
})

export const templateStartersInput = pageInput.pick({ limit: true, offset: true }).extend({
  q: pageInput.shape.q.describe(
    'Text to search for. Only starters that have it in their name or their description are returned.',
  ),
  category: z
    .nativeEnum({ ...DASHBOARD_STARTER_CATEGORIES })
    .optional()
    .describe(
      'Only starters of this kind: `account`, `commerce`, `notify`, `marketing`, `events`, `hospitality`, `health`, `education`, `real-estate`, `nonprofit`, `travel`, `recruiting` or `community`.',
    ),
})

export const templateStarterInput = z.object({
  id: dashboardId.describe('The id of the starter, such as `welcome`.'),
  style: starterStyle
    .optional()
    .describe(
      'The look to draw it in: `minimal`, `modern`, `bold`, `classic`, `dark` or `soft`. Without it, the default style of the starter.',
    ),
})

export const starterFields = {
  starter: dashboardId.optional().describe(DASHBOARD_STARTER_NOTE),
  style: starterStyle.optional().describe(DASHBOARD_STARTER_STYLE_NOTE),
}

export const broadcastStarterFields = {
  starter: dashboardId.optional().describe(DASHBOARD_BROADCAST_STARTER_NOTE),
  style: starterStyle.optional().describe(DASHBOARD_STARTER_STYLE_NOTE),
}

const designs = new Map<string, DashboardDesign>()

const pictures = new Map<string, DashboardDesignCompiled>()

let loading: Promise<DashboardStarterSpec[]> | null = null

export const starterSpecs = (): Promise<DashboardStarterSpec[]> => {
  loading ??= import('#api/constants/dashboard-starter-specs')
    .then((module) => module.DASHBOARD_STARTER_SPECS)
    .catch((error: unknown) => {
      loading = null
      throw error
    })
  return loading
}

const specOf = async (id: string): Promise<DashboardStarterSpec | undefined> =>
  (await starterSpecs()).find((spec) => spec.slug === id)

const keyOf = (spec: DashboardStarterSpec, style: DashboardStarterStyle): string =>
  `${spec.slug}${DASHBOARD_STARTER_CACHE_SEPARATOR}${style}`

const kept = async <Value>(
  held: Map<string, Value>,
  key: string,
  make: () => Promise<Value>,
): Promise<Value> => {
  const found = held.get(key)
  if (found !== undefined) return found
  const made = await make()
  if (held.size >= DASHBOARD_STARTER_CACHE_MAX) held.clear()
  held.set(key, made)
  return made
}

const defaultsOf = (spec: DashboardStarterSpec): Record<string, string> =>
  Object.fromEntries(
    spec.variables.flatMap((variable) =>
      variable.default === null ? [] : [[variable.name, variable.default]],
    ),
  )

const designOf = (spec: DashboardStarterSpec, style: DashboardStarterStyle): Promise<DashboardDesign> =>
  kept(designs, keyOf(spec, style), async () => {
    const { starterDesign } = await import('#api/lib/dashboard/starter-build')
    return designWithIds(designInput.parse(starterDesign(spec, style)))
  })

const pictureOf = (
  spec: DashboardStarterSpec,
  style: DashboardStarterStyle,
): Promise<DashboardDesignCompiled> =>
  kept(pictures, keyOf(spec, style), async () => {
    const compiled = await compileDesign(await designOf(spec, style))
    const defaults = defaultsOf(spec)
    return {
      html: filledSlots(compiled.html, defaults, true),
      text: filledSlots(compiled.text, defaults, false),
    }
  })

const summaryOf = (spec: DashboardStarterSpec): z.input<typeof templateStarterView> => ({
  object: DASHBOARD_OBJECTS.TEMPLATE_STARTER,
  id: spec.slug,
  name: spec.name,
  description: spec.description,
  category: spec.category,
  subject: spec.subject,
  styles: DASHBOARD_STARTER_STYLE_ORDER,
  defaultStyle: spec.defaultStyle,
})

export const listStarters = async (
  _context: DashboardContext,
  input: z.output<typeof templateStartersInput>,
) => {
  const search = input.q?.toLowerCase()
  const matching = (await starterSpecs()).filter(
    (spec) =>
      (!input.category || spec.category === input.category) &&
      (!search || `${spec.name} ${spec.description}`.toLowerCase().includes(search)),
  )
  const page = matching.slice(input.offset, input.offset + input.limit)
  return {
    object: DASHBOARD_OBJECTS.LIST,
    data: page.map(summaryOf),
    total: matching.length,
    hasMore: input.offset + page.length < matching.length,
  }
}

export const getStarter = (
  _context: DashboardContext,
  input: z.output<typeof templateStarterInput>,
): Promise<z.input<typeof templateStarterDrawnView>> => starterDrawn(input, _context.ports.appUrl)

export const starterDrawn = async (
  input: z.output<typeof templateStarterInput>,
  appUrl: string | null = null,
): Promise<z.input<typeof templateStarterDrawnView>> => {
  const spec = await specOf(input.id)
  if (!spec) throw notFound(DASHBOARD_OBJECTS.TEMPLATE_STARTER, input.id)
  const style = input.style ?? spec.defaultStyle
  return {
    ...summaryOf(spec),
    variables: spec.variables,
    style,
    design: withHostedFonts(await designOf(spec, style), appUrl),
    defaults: defaultsOf(spec),
    ...(await pictureOf(spec, style)),
  }
}

export const starterAloneWhenMade =
  (holder: DashboardDesignHolder) =>
  (input: DashboardStarterInput, ctx: z.RefinementCtx): void => {
    if (input.style !== undefined && input.starter === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [DASHBOARD_STARTER_STYLE_FIELD],
        message: DASHBOARD_STARTER_STYLE_ALONE_MESSAGE,
      })
    }
    if (input.starter === undefined) return
    const html = input.html ?? ''
    const text = input.text ?? null
    if (input.design || html !== '' || text !== null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [DASHBOARD_STARTER_FIELD],
        message: dashboardStarterBesideMessage(holder.object),
      })
    }
  }

export const starterContentOf = async (
  input: DashboardStarterInput,
  appUrl: string | null,
): Promise<DashboardStarterContent | null> => {
  if (input.starter === undefined) return null
  const spec = await specOf(input.starter)
  if (!spec) {
    throw invalidBecause(
      `${DASHBOARD_STARTER_FIELD}: ${dashboardStarterMissingMessage(input.starter)}`,
    )
  }
  return {
    design: withHostedFonts(
      structuredClone(await designOf(spec, input.style ?? spec.defaultStyle)),
      appUrl,
    ),
    subject: spec.subject,
    defaults: defaultsOf(spec),
    variables: spec.variables,
  }
}

export const templateFromStarter = async <Input extends DashboardStarterTemplateInput>(
  input: Input,
  appUrl: string | null,
): Promise<Input> => {
  const content = await starterContentOf(input, appUrl)
  if (!content) return input
  return {
    ...input,
    design: content.design,
    subject: input.subject || content.subject,
    defaults: input.defaults ?? content.defaults,
  }
}

const addressFits = (address: string): boolean =>
  slotsIn(address).length === 0 && designUrl.safeParse(address).success

const writtenBlocks = (
  blocks: DashboardDesignBlock[],
  words: (text: string) => string,
  address: (value: string, placeholder: string) => string,
): DashboardDesignBlock[] =>
  blocks.map((block): DashboardDesignBlock => ({
    ...block,
    ...(block.text === undefined ? {} : { text: words(block.text) }),
    ...(block.alt === undefined ? {} : { alt: words(block.alt) }),
    ...(block.href === undefined
      ? {}
      : { href: address(block.href, DASHBOARD_DESIGN_LINK_PLACEHOLDER) }),
    ...(block.src === undefined
      ? {}
      : { src: address(block.src, DASHBOARD_DESIGN_IMAGE_PLACEHOLDER) }),
    ...(block.children ? { children: writtenBlocks(block.children, words, address) } : {}),
  }))

export const starterWritten = (
  content: DashboardStarterContent,
  filled: readonly string[],
): DashboardStarterWritten => {
  const written = content.variables.filter((variable) => !filled.includes(variable.name))
  const wording: Record<string, string> = Object.fromEntries(
    written.map((variable) => [variable.name, variable.default ?? variable.label]),
  )
  const words = (text: string): string => filledSlots(text, wording, false)
  const address = (value: string, placeholder: string): string => {
    const [name] = DASHBOARD_DESIGN_WHOLE_SLOT.test(value) ? slotsIn(value) : []
    const variable = written.find((each) => each.name === name)
    if (!variable) return value
    const given = (variable.default ?? '').trim()
    return addressFits(given) ? given : placeholder
  }
  return {
    design: {
      ...content.design,
      ...(content.design.preview === undefined ? {} : { preview: words(content.design.preview) }),
      body: writtenBlocks(content.design.body, words, address),
    },
    subject: words(content.subject),
  }
}

export const broadcastFromStarter = async <Input extends DashboardStarterBroadcastInput>(
  input: Input,
  filled: () => Promise<string[]>,
  appUrl: string | null,
): Promise<Input> => {
  const content = await starterContentOf(input, appUrl)
  if (!content) return input
  const written = starterWritten(content, await filled())
  return { ...input, design: written.design, subject: input.subject || written.subject }
}

export const templatesStarters = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.TEMPLATES,
  call: DASHBOARD_CALLS.STARTERS,
  title: 'List template starters',
  description:
    'The ready-made templates a new template or broadcast can start from, by kind and search. Each has a name, what it is for, the subject it starts with and the looks it can be drawn in. Its variables and its message come with `templates.starter`.',
  ask: 'Which ready-made templates are there for announcements?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.TEMPLATES_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_TEMPLATE_STARTERS },
  input: templateStartersInput,
  output: listOf(templateStarterView),
  sample: { category: DASHBOARD_STARTER_CATEGORIES.MARKETING },
  run: listStarters,
})

export const templatesStarter = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.TEMPLATES,
  call: DASHBOARD_CALLS.STARTER,
  title: 'Get template starter',
  description:
    'One ready-made template drawn in one of its looks: its blocks with their colours for dark mode, the defaults of its variables, and the HTML and the plain text it makes with those defaults filled in. Nothing is saved. To make a template from it, pass its id as `starter` to `templates.create`, or to `broadcasts.create` for a broadcast.',
  ask: 'Show me the starter for a sign-in code in the modern look.',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.TEMPLATES_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_TEMPLATE_STARTER },
  input: templateStarterInput,
  output: templateStarterDrawnView,
  sample: { id: DASHBOARD_STARTER_SAMPLE_ID, style: DASHBOARD_STARTER_STYLES.MODERN },
  run: getStarter,
})
