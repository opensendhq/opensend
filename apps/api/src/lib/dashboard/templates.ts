import {
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
  DASHBOARD_TEMPLATE_LAYOUTS,
  DASHBOARD_TEMPLATE_STATUSES,
} from '#api/constants/dashboard-sets'
import {
  DASHBOARD_ALIAS_BREAK,
  DASHBOARD_ALIAS_EDGE,
  DASHBOARD_BODY_MAX,
  DASHBOARD_COPY_ALIAS,
  DASHBOARD_DEFAULT_SUBJECT,
  DASHBOARD_NAME_MAX,
  DASHBOARD_TEMPLATE_LAYOUT_ORDER,
  DASHBOARD_TEMPLATE_VARIABLES_MANY,
  DASHBOARD_TEMPLATE_VARIABLES_MAX,
  DASHBOARD_TEMPLATE_VERSIONS_MAX,
  DASHBOARD_TEXT_MAX,
  dashboardTemplateVersionId,
} from '#api/constants/dashboard'
import {
  DASHBOARD_COPY_SUFFIX,
  DASHBOARD_PROPERTY_KEY,
  DASHBOARD_TEST_SUBJECT,
} from '#api/constants/dashboard-automations'
import {
  DASHBOARD_DESIGN_FONT_FORMATS,
  DASHBOARD_DESIGN_KINDS,
  DASHBOARD_DESIGN_OPERATION_KINDS,
  DASHBOARD_DESIGN_OPERATIONS_NOTE,
  DASHBOARD_DESIGNED_BLANK,
  DASHBOARD_TEMPLATE_DESIGN_HOLDER,
} from '#api/constants/dashboard-design'
import { changedRow } from '#api/lib/dashboard/changed-row'
import { htmlWithCopies } from '#api/lib/dashboard/hand-over'
import {
  designAloneWhenChanged,
  designAloneWhenMade,
  designedBodyOf,
  designEdited,
} from '#api/lib/dashboard/design-body'
import { DASHBOARD_VARIABLE_MAX } from '#api/constants/dashboard-emails'
import {
  byId,
  dashboardName,
  dashboardTime,
  listOf,
  pageInput,
  removedView,
} from '#api/lib/dashboard/schemas'
import type {
  DashboardContext,
  DashboardRowRevision,
  DashboardStore,
  DashboardTemplateBody,
  DashboardTemplateRow,
  DashboardTemplateVersionRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardTemplateLayout } from '#api/types/types/dashboard-sets'
import { designOperations } from '#api/lib/dashboard/design-operations'
import { compileDesign } from '#api/lib/dashboard/design-render'
import { designInput, designView, designWithIds } from '#api/lib/dashboard/design-schemas'
import { emailAddress, emailAddresses, emailSender } from '#api/lib/dashboard/email-input'
import { emailView, refuseTestKeyPreview, sendEmail } from '#api/lib/dashboard/emails'
import { charactersIn, storedWithRoom, withTextRoom } from '#api/lib/dashboard/text-room'
import { isoOf, isoOrNull, pageOf, removedOf } from '#api/lib/dashboard/page'
import { gatheredFrom } from '#api/lib/dashboard/row-pages'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { notFound, refused } from '#api/lib/dashboard/errors'
import { API_PATHS } from '#api/constants/api-paths'
import { filledSlots, filledSubject, slotsIn } from '#api/lib/dashboard/slots'
import {
  starterAloneWhenMade,
  starterFields,
  templateFromStarter,
} from '#api/lib/dashboard/starters'
import {
  templateBodyOf,
  templateLiveVersionOf,
  templateVersionOf,
} from '#api/lib/dashboard/template-body'
import { z } from 'zod'

export const templateView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.TEMPLATE),
  id: z.string().describe('The id of the template.'),
  name: z.string().describe('The name of the template.'),
  alias: z
    .string()
    .describe('A short name of your own to send with in place of the id, such as `welcome`.'),
  status: z
    .nativeEnum({ ...DASHBOARD_TEMPLATE_STATUSES })
    .describe('`draft` until it is published, `published` after that.'),
  subject: z.string().describe('The subject line, as last saved.'),
  html: z.string().describe('The HTML, as last saved.'),
  text: z
    .string()
    .nullable()
    .describe('The plain text version, as last saved, or `null` when it has none.'),
  from: z
    .string()
    .describe('The sender an email built from it gets when the send names none. Empty for none.'),
  replyTo: z
    .string()
    .describe(
      'The address replies go to when the send names none. Empty to leave it to the default of the workspace.',
    ),
  defaults: z
    .record(z.string(), z.string())
    .describe('A value for a variable, by name, used when a send gives none for it.'),
  design: designView
    .nullable()
    .describe(
      'The blocks the template is built from, or `null` for a template written as HTML. When it is set, `html` and `text` are made from it.',
    ),
  layout: z
    .nativeEnum({ ...DASHBOARD_TEMPLATE_LAYOUTS })
    .describe('How its preview is drawn in the dashboard.'),
  variables: z
    .array(z.string())
    .describe('The names of the `{{NAME}}` variables in the subject, the HTML and the plain text.'),
  version: z
    .number()
    .int()
    .nonnegative()
    .describe('How many times it was published. 0 for a template that never was.'),
  publishedAt: dashboardTime.nullable().describe('When it was last published, or `null`.'),
  changed: z
    .boolean()
    .describe(
      'Whether what is saved differs from what was last published. Emails use the published version until you publish again.',
    ),
  updatedAt: dashboardTime.describe('When it was last saved.'),
  createdAt: dashboardTime.describe('When the template was made.'),
})

export const templateListInput = pageInput.extend({
  status: z
    .nativeEnum({ ...DASHBOARD_TEMPLATE_STATUSES })
    .optional()
    .describe('Only templates in this state: `draft` or `published`.'),
})

const templateSender = z.union([z.literal(''), emailSender])

const templateReplyTo = z.union([z.literal(''), emailAddress])

const templateDefaults = z
  .record(z.string().regex(DASHBOARD_PROPERTY_KEY), z.string().max(DASHBOARD_VARIABLE_MAX))
  .refine(
    (defaults) => Object.keys(defaults).length <= DASHBOARD_TEMPLATE_VARIABLES_MAX,
    DASHBOARD_TEMPLATE_VARIABLES_MANY,
  )

const templateBodyFields = {
  text: z
    .string()
    .max(DASHBOARD_BODY_MAX)
    .nullable()
    .optional()
    .describe(
      'The message as plain text, for mail apps that show no HTML. `{{NAME}}` marks a variable. `null` for none. Leave it out with `design`, and for a template built from blocks.',
    ),
  from: templateSender
    .optional()
    .describe(
      'The sender an email built from it gets when the send names none, such as `Acme <hello@mail.example.com>`. Empty for none.',
    ),
  replyTo: templateReplyTo
    .optional()
    .describe(
      'The address replies go to when the send names none. Empty to leave it to the default of the workspace.',
    ),
  defaults: templateDefaults
    .optional()
    .describe(
      'A value for a variable, by name, used when a send gives none for it, such as `{ "PLAN": "Free" }`. It replaces the defaults saved before.',
    ),
}

const templateCreateFields = z.object({
  name: dashboardName.describe('A name for the template.'),
  alias: z
    .string()
    .trim()
    .max(DASHBOARD_NAME_MAX)
    .optional()
    .describe('A short name of your own to send with. It is kept in lowercase letters, digits and hyphens, so `Order Confirmation` becomes `order-confirmation`. Without it one is made from the name.'),
  subject: z
    .string()
    .trim()
    .max(DASHBOARD_TEXT_MAX)
    .default(DASHBOARD_DEFAULT_SUBJECT)
    .describe('The subject line. `{{NAME}}` marks a variable.'),
  html: z
    .string()
    .max(DASHBOARD_BODY_MAX)
    .default('')
    .describe('The HTML of the message. `{{NAME}}` marks a variable. Leave it out with `design`.'),
  design: designInput
    .nullable()
    .optional()
    .describe(
      'The message as blocks, in place of `html` and `text`, which are then made from it. `null` or nothing for a template written as HTML.',
    ),
  ...starterFields,
  ...templateBodyFields,
})

export const templateCreateInput = templateCreateFields
  .superRefine(designAloneWhenMade(DASHBOARD_TEMPLATE_DESIGN_HOLDER))
  .superRefine(starterAloneWhenMade(DASHBOARD_TEMPLATE_DESIGN_HOLDER))

const templateUpdateFields = byId.extend({
  name: dashboardName.optional().describe('A new name.'),
  alias: z
    .string()
    .trim()
    .min(1)
    .max(DASHBOARD_NAME_MAX)
    .optional()
    .describe('A new alias, kept in lowercase letters, digits and hyphens. It has to be free.'),
  subject: z
    .string()
    .trim()
    .min(1)
    .max(DASHBOARD_TEXT_MAX)
    .optional()
    .describe('A new subject line.'),
  html: z
    .string()
    .max(DASHBOARD_BODY_MAX)
    .optional()
    .describe('New HTML. A template built from blocks takes `design` in its place.'),
  design: designInput
    .nullable()
    .optional()
    .describe(
      'New blocks, as the whole design. The HTML and the plain text are made from them again. To change single blocks, send operations to `templates.edit` in its place. `null` turns the template into one written as HTML, which keeps the HTML it has unless `html` comes with it.',
    ),
  ...templateBodyFields,
})

export const templateUpdateInput = templateUpdateFields.superRefine(
  designAloneWhenChanged(DASHBOARD_TEMPLATE_DESIGN_HOLDER),
)

export const templateEditInput = byId.extend({
  operations: designOperations.describe(DASHBOARD_DESIGN_OPERATIONS_NOTE),
})

export const templateRenderInput = z.object({
  design: designInput.describe('The blocks to render, shaped like the `design` of a template.'),
  variables: z
    .record(z.string(), z.string().max(DASHBOARD_VARIABLE_MAX))
    .optional()
    .describe(
      'A value for a variable, by name. A variable with no value stays in the result as `{{NAME}}`.',
    ),
  marks: z
    .boolean()
    .optional()
    .describe(
      '`true` to mark every block in the HTML with `data-block` and its id, every variable in text with `data-variable` and its name, and the wrapper of custom code with `data-raw`, so an editor can find them. Leave it out for the HTML a template stores and sends.',
    ),
})

export const templateRenderView = z.object({
  html: z.string().describe('The HTML the design makes, as a whole document.'),
  text: z.string().describe('The same message as plain text.'),
})

export const templateDuplicateInput = byId.extend({
  name: dashboardName
    .optional()
    .describe('A name for the copy. Without it the name gets "(copy)" added.'),
})

export const templateTestInput = byId.extend({
  to: emailAddresses.describe('Who gets the test: one address, or up to 50.'),
  from: emailSender
    .optional()
    .describe('The sender of the test, on a verified domain. Without it, the one of the template.'),
  variables: z
    .record(z.string(), z.string().max(DASHBOARD_VARIABLE_MAX))
    .optional()
    .describe(
      'A value for a variable, by name, for this test only. A variable with no value and no default stays in the message as `{{NAME}}`.',
    ),
})

export const templateVersionsInput = byId.merge(pageInput.pick({ limit: true, offset: true }))

export const templateVersionInput = byId.extend({
  version: z.coerce
    .number<number>()
    .int()
    .min(1)
    .describe('The number of the version. The first publish is 1.'),
})

export const templateVersionSummaryView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.TEMPLATE_VERSION),
  templateId: z.string().describe('The id of the template it is a version of.'),
  version: z.number().int().positive().describe('The number of the version. The first publish is 1.'),
  subject: z.string().describe('The subject line of that version.'),
  publishedAt: dashboardTime.describe('When that version was published.'),
  live: z.boolean().describe('`true` for the version emails are built from now.'),
})

export const templateVersionView = templateVersionSummaryView.extend({
  html: z.string().describe('The HTML of that version.'),
  text: z.string().nullable().describe('The plain text of that version, or `null`.'),
  from: z.string().describe('The sender that version gives an email. Empty for none.'),
  replyTo: z.string().describe('The reply address of that version. Empty for none.'),
  defaults: z
    .record(z.string(), z.string())
    .describe('The default of each variable in that version, by name.'),
  design: designView
    .nullable()
    .describe('The blocks of that version, or `null` when it was written as HTML.'),
})

export const templateAliasOf = (name: string): string =>
  name.toLowerCase().replace(DASHBOARD_ALIAS_BREAK, '-').replace(DASHBOARD_ALIAS_EDGE, '')

const sameBody = (one: DashboardTemplateBody, other: DashboardTemplateBody): boolean => {
  const left = templateBodyOf(one)
  const right = templateBodyOf(other)
  return (
    left.subject === right.subject &&
    left.html === right.html &&
    left.text === right.text &&
    left.from === right.from &&
    left.replyTo === right.replyTo &&
    JSON.stringify(left.design) === JSON.stringify(right.design) &&
    JSON.stringify(Object.entries(left.defaults).sort()) ===
      JSON.stringify(Object.entries(right.defaults).sort())
  )
}

export const templateViewOf = (row: DashboardTemplateRow): z.input<typeof templateView> => {
  const body = templateBodyOf(row)
  return {
    object: DASHBOARD_OBJECTS.TEMPLATE,
    id: row.id,
    name: row.name,
    alias: row.alias,
    status: row.status,
    ...body,
    layout: row.layout,
    variables: [
      ...new Set([...slotsIn(body.subject), ...slotsIn(body.html), ...slotsIn(body.text ?? '')]),
    ],
    version: templateVersionOf(row),
    publishedAt: isoOrNull(row.published?.at ?? null),
    changed: row.published !== null && !sameBody(row.published, row),
    updatedAt: isoOf(row.updatedAt),
    createdAt: isoOf(row.createdAt),
  }
}

const templateOf = async (context: DashboardContext, id: string): Promise<DashboardTemplateRow> => {
  const row = await context.store.get(
    DASHBOARD_COLLECTIONS.TEMPLATES,
    context.actor.workspaceId,
    id,
  )
  if (!row) throw notFound(DASHBOARD_OBJECTS.TEMPLATE, id)
  return row
}

export const listTemplates = (
  context: DashboardContext,
  input: z.output<typeof templateListInput>,
) =>
  pageOf(context, DASHBOARD_COLLECTIONS.TEMPLATES, input, { status: input.status }, templateViewOf)

export const getTemplate = async (context: DashboardContext, input: z.output<typeof byId>) =>
  templateViewOf(await templateOf(context, input.id))

const templatesHeld = async (
  { store, actor }: DashboardContext,
  filters: Record<string, string> = {},
): Promise<number> =>
  (
    await store.list(DASHBOARD_COLLECTIONS.TEMPLATES, {
      workspaceId: actor.workspaceId,
      filters,
      limit: 1,
      offset: 0,
    })
  ).total

const layoutAt = (position: number): DashboardTemplateLayout =>
  DASHBOARD_TEMPLATE_LAYOUT_ORDER[position % DASHBOARD_TEMPLATE_LAYOUT_ORDER.length] ??
  DASHBOARD_TEMPLATE_LAYOUTS.START

export const createTemplate = async (
  context: DashboardContext,
  given: z.output<typeof templateCreateInput>,
) => {
  const input = await templateFromStarter(given, context.ports.appUrl)
  const alias = templateAliasOf(input.alias || input.name)
  if ((await templatesHeld(context, { alias })) > 0) throw refused(DASHBOARD_REFUSALS.ALIAS_TAKEN)
  const body = await designedBodyOf(
    DASHBOARD_TEMPLATE_DESIGN_HOLDER,
    DASHBOARD_DESIGNED_BLANK,
    input,
  )
  const now = context.ports.now()
  return templateViewOf(
    await context.store.put(DASHBOARD_COLLECTIONS.TEMPLATES, {
      id: context.ports.id(DASHBOARD_ID_PREFIXES.TEMPLATE),
      workspaceId: context.actor.workspaceId,
      createdAt: now,
      updatedAt: now,
      name: input.name,
      alias,
      status: DASHBOARD_TEMPLATE_STATUSES.DRAFT,
      subject: input.subject,
      html: body.html ?? '',
      text: body.text,
      from: input.from ?? '',
      replyTo: input.replyTo ?? '',
      defaults: input.defaults ?? {},
      design: body.design,
      layout: layoutAt(await templatesHeld(context)),
      published: null,
      version: 0,
    }),
  )
}

const templateChanged = async (
  context: DashboardContext,
  id: string,
  change: (row: DashboardTemplateRow) => DashboardTemplateRow | Promise<DashboardTemplateRow>,
): Promise<DashboardRowRevision<DashboardTemplateRow>> => {
  const changed = await changedRow(context.store, DASHBOARD_COLLECTIONS.TEMPLATES, {
    read: () => templateOf(context, id),
    change,
  })
  if (!changed) throw notFound(DASHBOARD_OBJECTS.TEMPLATE, id)
  return changed
}

const templateUpdated = async (
  context: DashboardContext,
  row: DashboardTemplateRow,
  input: z.output<typeof templateUpdateInput>,
): Promise<DashboardTemplateRow> => {
  const alias = input.alias === undefined ? row.alias : templateAliasOf(input.alias)
  if (alias !== row.alias) {
    const taken = await context.store.rows(DASHBOARD_COLLECTIONS.TEMPLATES, {
      workspaceId: context.actor.workspaceId,
      filters: { alias },
      limit: 1,
      offset: 0,
    })
    if (taken.some((other) => other.id !== row.id)) {
      throw refused(DASHBOARD_REFUSALS.ALIAS_TAKEN)
    }
  }
  const held = templateBodyOf(row)
  const body = await designedBodyOf(DASHBOARD_TEMPLATE_DESIGN_HOLDER, held, input)
  return {
    ...row,
    updatedAt: context.ports.now(),
    name: input.name ?? row.name,
    alias,
    ...held,
    subject: input.subject ?? row.subject,
    html: body.html ?? held.html,
    text: body.text,
    design: body.design,
    ...(input.from === undefined ? {} : { from: input.from }),
    ...(input.replyTo === undefined ? {} : { replyTo: input.replyTo }),
    ...(input.defaults === undefined ? {} : { defaults: input.defaults }),
  }
}

export const updateTemplate = async (
  context: DashboardContext,
  input: z.output<typeof templateUpdateInput>,
) => {
  const { after } = await templateChanged(context, input.id, (row) =>
    templateUpdated(context, row, input),
  )
  return templateViewOf(after)
}

export const editTemplate = async (
  context: DashboardContext,
  input: z.output<typeof templateEditInput>,
) => {
  const { after } = await templateChanged(context, input.id, (row) => {
    const { design } = templateBodyOf(row)
    return templateUpdated(context, row, {
      id: row.id,
      design: designEdited(DASHBOARD_TEMPLATE_DESIGN_HOLDER, design, input.operations),
    })
  })
  return templateViewOf(after)
}

const versionKept = async (
  store: DashboardStore,
  before: DashboardTemplateRow,
  after: DashboardTemplateRow,
): Promise<void> => {
  const held = templateLiveVersionOf(before)
  if (held && !(await store.get(DASHBOARD_COLLECTIONS.TEMPLATE_VERSIONS, held.workspaceId, held.id))) {
    await store.put(DASHBOARD_COLLECTIONS.TEMPLATE_VERSIONS, held)
  }
  const live = templateLiveVersionOf(after)
  if (live) await store.put(DASHBOARD_COLLECTIONS.TEMPLATE_VERSIONS, live)
  if (after.version <= DASHBOARD_TEMPLATE_VERSIONS_MAX) return
  await store.remove(
    DASHBOARD_COLLECTIONS.TEMPLATE_VERSIONS,
    after.workspaceId,
    dashboardTemplateVersionId(after.id, after.version - DASHBOARD_TEMPLATE_VERSIONS_MAX),
  )
}

export const publishTemplate = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const row = await templateOf(context, input.id)
  if (row.published && sameBody(row.published, row)) return templateViewOf(row)
  const now = context.ports.now()
  return withTextRoom(context, charactersIn(row), async () => {
    const { before, after } = await templateChanged(context, input.id, (draft) => ({
      ...draft,
      updatedAt: now,
      status: DASHBOARD_TEMPLATE_STATUSES.PUBLISHED,
      version: templateVersionOf(draft) + 1,
      published: { ...templateBodyOf(draft), at: now },
    }))
    await versionKept(context.store, before, after)
    return templateViewOf(after)
  })
}

const versionRowsOf = async (
  context: DashboardContext,
  row: DashboardTemplateRow,
): Promise<DashboardTemplateVersionRow[]> => {
  const stored = await context.store.rows(DASHBOARD_COLLECTIONS.TEMPLATE_VERSIONS, {
    workspaceId: row.workspaceId,
    filters: { templateId: row.id },
    limit: Number.MAX_SAFE_INTEGER,
    offset: 0,
  })
  const live = templateLiveVersionOf(row)
  const rows = stored.length === 0 && live ? [live] : stored
  return rows.toSorted((one, other) => other.version - one.version)
}

const versionSummaryOf = (
  row: DashboardTemplateRow,
  version: DashboardTemplateVersionRow,
): z.input<typeof templateVersionSummaryView> => ({
  object: DASHBOARD_OBJECTS.TEMPLATE_VERSION,
  templateId: row.id,
  version: version.version,
  subject: version.subject,
  publishedAt: isoOf(version.publishedAt),
  live: row.published !== null && version.version === templateVersionOf(row),
})

const versionRowOf = async (
  context: DashboardContext,
  row: DashboardTemplateRow,
  version: number,
): Promise<DashboardTemplateVersionRow> => {
  const id = dashboardTemplateVersionId(row.id, version)
  const stored = await context.store.get(
    DASHBOARD_COLLECTIONS.TEMPLATE_VERSIONS,
    row.workspaceId,
    id,
  )
  const found = stored ?? (version === templateVersionOf(row) ? templateLiveVersionOf(row) : null)
  if (!found) throw notFound(DASHBOARD_OBJECTS.TEMPLATE_VERSION, id)
  return found
}

export const listTemplateVersions = async (
  context: DashboardContext,
  input: z.output<typeof templateVersionsInput>,
) => {
  const row = await templateOf(context, input.id)
  const versions = await versionRowsOf(context, row)
  const page = versions.slice(input.offset, input.offset + input.limit)
  return {
    object: DASHBOARD_OBJECTS.LIST,
    data: page.map((version) => versionSummaryOf(row, version)),
    total: versions.length,
    hasMore: input.offset + page.length < versions.length,
  }
}

export const getTemplateVersion = async (
  context: DashboardContext,
  input: z.output<typeof templateVersionInput>,
): Promise<z.input<typeof templateVersionView>> => {
  const row = await templateOf(context, input.id)
  const version = await versionRowOf(context, row, input.version)
  return { ...versionSummaryOf(row, version), ...templateBodyOf(version) }
}

export const restoreTemplate = async (
  context: DashboardContext,
  input: z.output<typeof templateVersionInput>,
) => {
  const { after } = await templateChanged(context, input.id, async (row) => ({
    ...row,
    updatedAt: context.ports.now(),
    ...templateBodyOf(await versionRowOf(context, row, input.version)),
  }))
  return templateViewOf(after)
}

const freeAlias = (wanted: string, taken: Set<string>): string => {
  const base = `${wanted}${DASHBOARD_COPY_ALIAS}`
  if (!taken.has(base)) return base
  let count = 2
  while (taken.has(`${base}-${count}`)) count += 1
  return `${base}-${count}`
}

export const duplicateTemplate = async (
  context: DashboardContext,
  input: z.output<typeof templateDuplicateInput>,
) => {
  const row = await templateOf(context, input.id)
  const aliases = await gatheredFrom(
    context.store,
    DASHBOARD_COLLECTIONS.TEMPLATES,
    row.workspaceId,
    (other) => [other.alias],
  )
  const now = context.ports.now()
  return templateViewOf(
    await storedWithRoom(context, DASHBOARD_COLLECTIONS.TEMPLATES, {
      id: context.ports.id(DASHBOARD_ID_PREFIXES.TEMPLATE),
      workspaceId: context.actor.workspaceId,
      createdAt: now,
      updatedAt: now,
      name: input.name ?? `${row.name}${DASHBOARD_COPY_SUFFIX}`.slice(0, DASHBOARD_NAME_MAX),
      alias: freeAlias(row.alias, new Set(aliases)),
      status: DASHBOARD_TEMPLATE_STATUSES.DRAFT,
      ...templateBodyOf(row),
      layout: row.layout,
      published: null,
      version: 0,
    }),
  )
}

export const testTemplate = async (
  context: DashboardContext,
  input: z.output<typeof templateTestInput>,
) => {
  refuseTestKeyPreview(context, input.to)
  const row = await templateOf(context, input.id)
  const body = templateBodyOf(row)
  const from = input.from ?? body.from
  if (!from) throw refused(DASHBOARD_REFUSALS.EMAIL_NO_SENDER)
  const values = { ...body.defaults, ...input.variables }
  const subject = filledSubject(body.subject, values)
  if (!subject) throw refused(DASHBOARD_REFUSALS.EMAIL_NO_SUBJECT)
  return sendEmail(
    context,
    {
      from,
      to: input.to,
      ...(body.replyTo ? { replyTo: body.replyTo } : {}),
      subject: `${DASHBOARD_TEST_SUBJECT}${subject}`,
      ...(body.html ? { html: filledSlots(body.html, values, true) } : {}),
      ...(body.text ? { text: filledSlots(body.text, values, false) } : {}),
    },
    { joins: false },
  )
}

export const removeTemplate = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const row = await templateOf(context, input.id)
  const { store } = context
  const versions = await store.rows(DASHBOARD_COLLECTIONS.TEMPLATE_VERSIONS, {
    workspaceId: row.workspaceId,
    filters: { templateId: row.id },
    limit: Number.MAX_SAFE_INTEGER,
    offset: 0,
  })
  await store.removeMany(
    DASHBOARD_COLLECTIONS.TEMPLATE_VERSIONS,
    row.workspaceId,
    versions.map((version) => version.id),
  )
  await store.remove(DASHBOARD_COLLECTIONS.TEMPLATES, row.workspaceId, row.id)
  return removedOf(DASHBOARD_OBJECTS.TEMPLATE, row.id)
}

export const renderTemplate = async (
  context: DashboardContext,
  input: z.output<typeof templateRenderInput>,
) => {
  const compiled = await compileDesign(designWithIds(input.design), { marks: input.marks === true })
  const values = input.variables ?? {}
  return {
    html: await htmlWithCopies(
      context.store,
      context.ports,
      context.actor.workspaceId,
      filledSlots(compiled.html, values, true),
    ),
    text: filledSlots(compiled.text, values, false),
  }
}

export const templatesCreate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.TEMPLATES,
  call: DASHBOARD_CALLS.CREATE,
  title: 'Create template',
  description:
    'Creates a draft template: a subject and HTML, and when you want them a plain text version, a sender, a reply address and defaults for its variables. Give `design` to build it from blocks, or `starter` to begin with a ready-made one. Its alias is made from its name unless you give one, and a template whose alias is taken is refused with `alias_taken`.',
  ask: 'Create a template called order-confirmation with a PRICE variable.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.TEMPLATES_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_TEMPLATES },
  input: templateCreateInput,
  output: templateView,
  sample: {
    name: 'order-confirmation',
    subject: 'Your order is on its way',
    html: '<p>Total: {{PRICE}}</p>',
  },
  run: createTemplate,
})

export const templatesGet = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.TEMPLATES,
  call: DASHBOARD_CALLS.GET,
  title: 'Get template',
  description: 'One template with its subject, HTML, plain text, sender and defaults.',
  ask: 'Show me the welcome template.',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.TEMPLATES_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_TEMPLATE },
  input: byId,
  output: templateView,
  sample: { id: 'tmpl_06' },
  run: getTemplate,
})

export const templatesList = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.TEMPLATES,
  call: DASHBOARD_CALLS.LIST,
  title: 'List templates',
  description: 'The templates of the workspace, newest first, by status and search.',
  ask: 'Which templates are still drafts?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.TEMPLATES_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_TEMPLATES },
  input: templateListInput,
  output: listOf(templateView),
  sample: { status: DASHBOARD_TEMPLATE_STATUSES.DRAFT },
  run: listTemplates,
})

export const templatesUpdate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.TEMPLATES,
  call: DASHBOARD_CALLS.UPDATE,
  title: 'Update template',
  description:
    'Changes a template: its name, alias, subject, HTML, plain text, design, sender, reply address or the defaults of its variables. What was published keeps being sent until the template is published again.',
  ask: 'Give tmpl_06 the subject Welcome aboard and the sender Acme <hello@mail.example.com>.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.TEMPLATES_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.PATCH, path: API_PATHS.DASHBOARD_TEMPLATE },
  asTool: {
    brief: {
      design: 'It is shaped like the `design` of `templates_create`.',
    },
  },
  input: templateUpdateInput,
  output: templateView,
  sample: {
    id: 'tmpl_06',
    subject: 'Welcome aboard',
    from: 'Acme <hello@mail.example.com>',
    defaults: { NAME: 'there' },
  },
  run: updateTemplate,
})

export const templatesEdit = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.TEMPLATES,
  call: DASHBOARD_CALLS.EDIT,
  title: 'Edit template design',
  description:
    'Changes single blocks of a template built from blocks, in place of sending its whole design: add a block, change its fields, its style, its phone style or its dark mode colours, move it, take it out or copy it, or change the style, the dark mode colours, the preview, the fonts or the CSS of the whole message. The operations run in order, and when one is refused nothing is saved. The HTML and the plain text are made from the design again.',
  ask: 'Change the headline of the weekly digest template to Your week in review.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.TEMPLATES_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_TEMPLATE_EDIT },
  asTool: {
    brief: {
      'operations.block': 'It is shaped like a block in the `design.body` of `templates_create`.',
      'operations.fonts': 'They are shaped like the `fonts` in the `design` of `templates_create`.',
    },
  },
  input: templateEditInput,
  output: templateView,
  sample: {
    id: 'tmpl_02',
    operations: [
      {
        op: DASHBOARD_DESIGN_OPERATION_KINDS.UPDATE,
        id: 'headline',
        set: { text: 'Your week in review' },
        style: { color: '#111111' },
      },
    ],
  },
  run: editTemplate,
})

export const templatesPublish = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.TEMPLATES,
  call: DASHBOARD_CALLS.PUBLISH,
  title: 'Publish template',
  description:
    'Publishes a template as it is now, so emails can use it. Later edits are not sent until it is published again.',
  ask: 'Publish tmpl_02.',
  effect: DASHBOARD_EFFECTS.WRITE,
  hints: { idempotent: true },
  scope: DASHBOARD_SCOPES.TEMPLATES_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_TEMPLATE_PUBLISH },
  input: byId,
  output: templateView,
  sample: { id: 'tmpl_02' },
  run: publishTemplate,
})

export const templatesDuplicate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.TEMPLATES,
  call: DASHBOARD_CALLS.DUPLICATE,
  title: 'Duplicate template',
  description:
    'Copies a template as it is saved now into a new draft, with a free alias. The copy is not published.',
  ask: 'Make a copy of the welcome template.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.TEMPLATES_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_TEMPLATE_DUPLICATE },
  input: templateDuplicateInput,
  output: templateView,
  sample: { id: 'tmpl_06' },
  run: duplicateTemplate,
})

export const templatesTest = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.TEMPLATES,
  call: DASHBOARD_CALLS.TEST,
  title: 'Send test of template',
  description:
    'Sends the template as it is saved now, published or not, to the addresses you give, with "[Test]" before the subject. It needs a subject, a message and a sender, given here or saved on the template. It is a real email and counts as one. A test key may send it to test addresses only, and the email is then simulated.',
  ask: 'Send me a test of the welcome template.',
  effect: DASHBOARD_EFFECTS.SEND,
  scope: DASHBOARD_SCOPES.EMAILS_SEND,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_TEMPLATE_TEST },
  input: templateTestInput,
  output: emailView,
  sample: {
    id: 'tmpl_06',
    to: 'you@example.com',
    from: 'Acme <hello@mail.example.com>',
    variables: { NAME: 'Ada' },
  },
  run: testTemplate,
})

export const templatesRender = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.TEMPLATES,
  call: DASHBOARD_CALLS.RENDER,
  title: 'Render template design',
  description:
    'Turns a design, the blocks a template can be built from, into the HTML and the plain text an email gets from it. Nothing is saved and nothing is sent. Give values for variables to see the message filled in.',
  ask: 'Show me the HTML this design makes.',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.TEMPLATES_READ,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_TEMPLATE_RENDER },
  asTool: {
    brief: {
      design: 'It has the fields of the `design` of `templates_create`.',
    },
  },
  input: templateRenderInput,
  output: templateRenderView,
  sample: {
    design: {
      fonts: [
        {
          family: 'Inter',
          fallback: 'Helvetica, Arial, sans-serif',
          url: 'https://cdn.example.com/fonts/inter.woff2',
          format: DASHBOARD_DESIGN_FONT_FORMATS.WOFF2,
        },
      ],
      body: [
        {
          kind: DASHBOARD_DESIGN_KINDS.HEADING,
          text: 'Welcome, {{NAME}}',
          style: { fontFamily: 'Inter' },
        },
        { kind: DASHBOARD_DESIGN_KINDS.TEXT, text: 'Your plan is {{PLAN}}.' },
        { kind: DASHBOARD_DESIGN_KINDS.BUTTON, text: 'Open your account', href: '{{URL}}' },
      ],
    },
    variables: { NAME: 'Ada' },
  },
  run: renderTemplate,
})

export const templatesVersions = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.TEMPLATES,
  call: DASHBOARD_CALLS.VERSIONS,
  title: 'List template versions',
  description:
    'The versions of one template, newest first. Every publish that changes something makes one, and the last 50 are kept.',
  ask: 'Show me the earlier versions of the welcome template.',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.TEMPLATES_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_TEMPLATE_VERSIONS },
  input: templateVersionsInput,
  output: listOf(templateVersionSummaryView),
  sample: { id: 'tmpl_06' },
  run: listTemplateVersions,
})

export const templatesVersion = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.TEMPLATES,
  call: DASHBOARD_CALLS.VERSION,
  title: 'Get template version',
  description:
    'One version of a template with everything it holds: the subject, the HTML, the plain text, the sender, the reply address, the defaults and the design.',
  ask: 'Show me version 1 of the welcome template.',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.TEMPLATES_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_TEMPLATE_VERSION },
  input: templateVersionInput,
  output: templateVersionView,
  sample: { id: 'tmpl_06', version: 1 },
  run: getTemplateVersion,
})

export const templatesRestore = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.TEMPLATES,
  call: DASHBOARD_CALLS.RESTORE,
  title: 'Restore template version',
  description:
    'Copies a version back into the template as the copy you edit. What is published keeps being sent until you publish again.',
  ask: 'Put the welcome template back to version 1.',
  effect: DASHBOARD_EFFECTS.WRITE,
  hints: { idempotent: true },
  scope: DASHBOARD_SCOPES.TEMPLATES_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_TEMPLATE_RESTORE },
  input: templateVersionInput,
  output: templateView,
  sample: { id: 'tmpl_06', version: 1 },
  run: restoreTemplate,
})

export const templatesRemove = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.TEMPLATES,
  call: DASHBOARD_CALLS.REMOVE,
  title: 'Delete template',
  description: 'Deletes a template and its versions. Emails already sent with it keep their content. A send that names it is refused with `template_missing`, and an automation that sends it pauses when a run reaches that step.',
  ask: 'Delete tmpl_01.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.TEMPLATES_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_TEMPLATE },
  input: byId,
  output: removedView,
  sample: { id: 'tmpl_01' },
  run: removeTemplate,
})
