import {
  DASHBOARD_DESIGN_BODY_PATH,
  DASHBOARD_DESIGN_CHILDREN_FIELD,
  DASHBOARD_DESIGN_CONTAINER_KINDS,
  DASHBOARD_DESIGN_FIELD,
  DASHBOARD_DESIGN_INSIDE_MESSAGE,
  DASHBOARD_DESIGN_LOOK_FIELDS,
  DASHBOARD_DESIGN_OPERATION_CHANGES,
  DASHBOARD_DESIGN_OPERATION_FIELDS,
  DASHBOARD_DESIGN_OPERATION_KINDS,
  DASHBOARD_DESIGN_OPERATION_NEEDS,
  DASHBOARD_DESIGN_OPERATION_NOTES,
  DASHBOARD_DESIGN_OPERATION_TAKES,
  DASHBOARD_DESIGN_OPERATIONS_FIELD,
  DASHBOARD_DESIGN_OPERATIONS_MAX,
  DASHBOARD_DESIGN_PAGE_SHIFTS,
  dashboardDesignNoBlockMessage,
  dashboardDesignNoPositionMessage,
  dashboardDesignNoRoomMessage,
  dashboardDesignOperationFieldMessage,
  dashboardDesignOperationIdleMessage,
  dashboardDesignOperationNeededMessage,
} from '#api/constants/dashboard-design'
import { valuesOf } from '#api/constants/sets'
import {
  designBlock,
  designCss,
  designFonts,
  designInput,
  designIssueAt,
  designPreview,
  designStyleChanges,
  designStyleName,
} from '#api/lib/dashboard/design-schemas'
import { invalidBecause, type DashboardError } from '#api/lib/dashboard/errors'
import { inputProblemText } from '#api/lib/input-problems'
import type {
  DashboardDesign,
  DashboardDesignBlockChanges,
  DashboardDesignBlockDraft,
  DashboardDesignDraft,
  DashboardDesignLooks,
  DashboardDesignOperation,
} from '#api/types/interfaces/dashboard-design'
import type {
  DashboardDesignPlace,
  DashboardDesignRoom,
  DashboardDesignShift,
} from '#api/types/interfaces/dashboard-design-kit'
import type {
  DashboardDesignOperationField,
  DashboardDesignStyle,
  DashboardDesignStyleChanges,
  DashboardDesignTrail,
} from '#api/types/types/dashboard-design'
import { z, type ZodError, type ZodIssue } from 'zod'

const changeOf = <Field extends z.ZodTypeAny>(field: z.ZodOptional<Field>) =>
  field
    .unwrap()
    .nullable()
    .optional()
    .describe(field.description ?? '')

const designChanges = z
  .object({
    align: changeOf(designBlock.shape.align),
    className: changeOf(designBlock.shape.className),
    only: changeOf(designBlock.shape.only),
    text: changeOf(designBlock.shape.text),
    href: changeOf(designBlock.shape.href),
    target: changeOf(designBlock.shape.target),
    src: changeOf(designBlock.shape.src),
    alt: changeOf(designBlock.shape.alt),
    width: changeOf(designBlock.shape.width),
    height: changeOf(designBlock.shape.height),
    valign: changeOf(designBlock.shape.valign),
    as: changeOf(designBlock.shape.as),
    language: changeOf(designBlock.shape.language),
    theme: changeOf(designBlock.shape.theme),
    lineNumbers: changeOf(designBlock.shape.lineNumbers),
    stack: changeOf(designBlock.shape.stack),
  })
  .strict()

const noted = (ctx: z.RefinementCtx, path: DashboardDesignTrail, message: string): void =>
  ctx.addIssue({ code: z.ZodIssueCode.custom, path, message })

const designOperation = z
  .object({
    op: z
      .nativeEnum({ ...DASHBOARD_DESIGN_OPERATION_KINDS })
      .describe(DASHBOARD_DESIGN_OPERATION_NOTES.op),
    id: z.string().min(1).optional().describe(DASHBOARD_DESIGN_OPERATION_NOTES.id),
    block: designBlock.optional().describe(DASHBOARD_DESIGN_OPERATION_NOTES.block),
    parent: z
      .string()
      .min(1)
      .nullable()
      .optional()
      .describe(DASHBOARD_DESIGN_OPERATION_NOTES.parent),
    index: z.number().int().min(0).optional().describe(DASHBOARD_DESIGN_OPERATION_NOTES.index),
    set: designChanges.optional().describe(DASHBOARD_DESIGN_OPERATION_NOTES.set),
    style: designStyleChanges.optional().describe(DASHBOARD_DESIGN_OPERATION_NOTES.style),
    preview: designPreview
      .nullable()
      .optional()
      .describe(DASHBOARD_DESIGN_OPERATION_NOTES.preview),
    fonts: designFonts.nullable().optional().describe(DASHBOARD_DESIGN_OPERATION_NOTES.fonts),
    phone: designStyleChanges.optional().describe(DASHBOARD_DESIGN_OPERATION_NOTES.phone),
    dark: designStyleChanges.optional().describe(DASHBOARD_DESIGN_OPERATION_NOTES.dark),
    css: designCss.nullable().optional().describe(DASHBOARD_DESIGN_OPERATION_NOTES.css),
  })
  .strict()
  .superRefine((operation, ctx) => {
    const taken = DASHBOARD_DESIGN_OPERATION_TAKES[operation.op]
    for (const field of valuesOf(DASHBOARD_DESIGN_OPERATION_FIELDS)) {
      if (operation[field] !== undefined && !taken.includes(field)) {
        noted(ctx, [field], dashboardDesignOperationFieldMessage(operation.op, field))
      }
    }
    for (const field of DASHBOARD_DESIGN_OPERATION_NEEDS[operation.op]) {
      if (operation[field] === undefined) {
        noted(ctx, [field], dashboardDesignOperationNeededMessage(operation.op, field))
      }
    }
    const changes = DASHBOARD_DESIGN_OPERATION_CHANGES[operation.op]
    if (changes.length > 0 && changes.every((field) => operation[field] === undefined)) {
      noted(ctx, [], dashboardDesignOperationIdleMessage(operation.op, changes))
    }
  })

export const designOperations = z
  .array(designOperation)
  .min(1)
  .max(DASHBOARD_DESIGN_OPERATIONS_MAX)

const blockNamed = (
  blocks: DashboardDesignBlockDraft[],
  id: string,
  trail: DashboardDesignTrail,
): DashboardDesignPlace | null => {
  for (const [index, block] of blocks.entries()) {
    const here = [...trail, index]
    if (block.id === id) return { siblings: blocks, index, block, trail: here }
    const inside = blockNamed(block.children ?? [], id, [...here, DASHBOARD_DESIGN_CHILDREN_FIELD])
    if (inside) return inside
  }
  return null
}

const idsOf = (blocks: DashboardDesignBlockDraft[]): string[] =>
  blocks.flatMap((block) => [
    ...(block.id === undefined ? [] : [block.id]),
    ...idsOf(block.children ?? []),
  ])

const refusedAt = (
  at: number,
  field: DashboardDesignOperationField,
  message: string,
): DashboardError => invalidBecause(`${DASHBOARD_DESIGN_OPERATIONS_FIELD}.${at}.${field}: ${message}`)

const neededOf = <Value>(
  value: Value | undefined,
  operation: DashboardDesignOperation,
  field: DashboardDesignOperationField,
  at: number,
): Value => {
  if (value === undefined) {
    throw refusedAt(at, field, dashboardDesignOperationNeededMessage(operation.op, field))
  }
  return value
}

const placeOf = (
  design: DashboardDesignDraft,
  id: string,
  field: DashboardDesignOperationField,
  at: number,
): DashboardDesignPlace => {
  const place = blockNamed(design.body, id, DASHBOARD_DESIGN_BODY_PATH)
  if (!place) throw refusedAt(at, field, dashboardDesignNoBlockMessage(id, idsOf(design.body)))
  return place
}

const roomOf = (
  design: DashboardDesignDraft,
  parent: string | null,
  at: number,
): DashboardDesignRoom => {
  if (parent === null) return { blocks: design.body, trail: DASHBOARD_DESIGN_BODY_PATH }
  const place = placeOf(design, parent, DASHBOARD_DESIGN_OPERATION_FIELDS.PARENT, at)
  if (!DASHBOARD_DESIGN_CONTAINER_KINDS.includes(place.block.kind)) {
    throw refusedAt(
      at,
      DASHBOARD_DESIGN_OPERATION_FIELDS.PARENT,
      dashboardDesignNoRoomMessage(parent, place.block.kind),
    )
  }
  place.block.children ??= []
  return {
    blocks: place.block.children,
    trail: [...place.trail, DASHBOARD_DESIGN_CHILDREN_FIELD],
  }
}

const slotOf = (room: DashboardDesignRoom, index: number | undefined, at: number): number => {
  if (index === undefined) return room.blocks.length
  if (index > room.blocks.length) {
    throw refusedAt(
      at,
      DASHBOARD_DESIGN_OPERATION_FIELDS.INDEX,
      dashboardDesignNoPositionMessage(room.blocks.length),
    )
  }
  return index
}

const withFields = (block: DashboardDesignBlockDraft, set: DashboardDesignBlockChanges): void => {
  for (const [field, value] of Object.entries(set)) {
    if (value === null) Reflect.deleteProperty(block, field)
    else if (value !== undefined) Object.assign(block, { [field]: value })
  }
}

const mergedStyle = (
  held: DashboardDesignStyle | undefined,
  changes: DashboardDesignStyleChanges,
): DashboardDesignStyle => {
  const merged: DashboardDesignStyle = { ...held }
  for (const [property, value] of Object.entries(changes)) {
    const name = designStyleName(property)
    if (value === null) delete merged[name]
    else merged[name] = value
  }
  return merged
}

const restyled = (
  holder: DashboardDesignLooks,
  field: keyof DashboardDesignLooks,
  changes: DashboardDesignStyleChanges | undefined,
): void => {
  if (!changes) return
  const merged = mergedStyle(holder[field], changes)
  if (Object.keys(merged).length > 0) holder[field] = merged
  else delete holder[field]
}

const withoutIds = (block: DashboardDesignBlockDraft): DashboardDesignBlockDraft => {
  const { id: _id, children, ...own } = block
  return { ...own, ...(children ? { children: children.map(withoutIds) } : {}) }
}

const inserted = (
  design: DashboardDesignDraft,
  operation: DashboardDesignOperation,
  at: number,
): DashboardDesignShift[] => {
  const block = neededOf(operation.block, operation, DASHBOARD_DESIGN_OPERATION_FIELDS.BLOCK, at)
  const room = roomOf(design, operation.parent ?? null, at)
  const slot = slotOf(room, operation.index, at)
  room.blocks.splice(slot, 0, block as DashboardDesignBlockDraft)
  return [
    { from: [...room.trail, slot], to: [DASHBOARD_DESIGN_OPERATION_FIELDS.BLOCK], deep: true },
  ]
}

const updated = (
  design: DashboardDesignDraft,
  operation: DashboardDesignOperation,
  at: number,
): DashboardDesignShift[] => {
  const id = neededOf(operation.id, operation, DASHBOARD_DESIGN_OPERATION_FIELDS.ID, at)
  const place = placeOf(design, id, DASHBOARD_DESIGN_OPERATION_FIELDS.ID, at)
  withFields(place.block, operation.set ?? {})
  for (const field of DASHBOARD_DESIGN_LOOK_FIELDS) restyled(place.block, field, operation[field])
  return [
    ...DASHBOARD_DESIGN_LOOK_FIELDS.map(
      (field): DashboardDesignShift => ({
        from: [...place.trail, field],
        to: [field],
        deep: true,
      }),
    ),
    { from: place.trail, to: [DASHBOARD_DESIGN_OPERATION_FIELDS.SET], deep: true },
  ]
}

const moved = (
  design: DashboardDesignDraft,
  operation: DashboardDesignOperation,
  at: number,
): DashboardDesignShift[] => {
  const id = neededOf(operation.id, operation, DASHBOARD_DESIGN_OPERATION_FIELDS.ID, at)
  const place = placeOf(design, id, DASHBOARD_DESIGN_OPERATION_FIELDS.ID, at)
  const parent = operation.parent ?? null
  if (parent !== null && (parent === id || blockNamed(place.block.children ?? [], parent, []))) {
    throw refusedAt(at, DASHBOARD_DESIGN_OPERATION_FIELDS.PARENT, DASHBOARD_DESIGN_INSIDE_MESSAGE)
  }
  roomOf(design, parent, at)
  place.siblings.splice(place.index, 1)
  const room = roomOf(design, parent, at)
  const slot = slotOf(room, operation.index, at)
  room.blocks.splice(slot, 0, place.block)
  return [
    { from: [...room.trail, slot], to: [DASHBOARD_DESIGN_OPERATION_FIELDS.PARENT], deep: false },
  ]
}

const removed = (
  design: DashboardDesignDraft,
  operation: DashboardDesignOperation,
  at: number,
): DashboardDesignShift[] => {
  const id = neededOf(operation.id, operation, DASHBOARD_DESIGN_OPERATION_FIELDS.ID, at)
  const place = placeOf(design, id, DASHBOARD_DESIGN_OPERATION_FIELDS.ID, at)
  place.siblings.splice(place.index, 1)
  return []
}

const duplicated = (
  design: DashboardDesignDraft,
  operation: DashboardDesignOperation,
  at: number,
): DashboardDesignShift[] => {
  const id = neededOf(operation.id, operation, DASHBOARD_DESIGN_OPERATION_FIELDS.ID, at)
  const place = placeOf(design, id, DASHBOARD_DESIGN_OPERATION_FIELDS.ID, at)
  place.siblings.splice(place.index + 1, 0, withoutIds(structuredClone(place.block)))
  return []
}

const paged = (
  design: DashboardDesignDraft,
  operation: DashboardDesignOperation,
): DashboardDesignShift[] => {
  restyled(design, DASHBOARD_DESIGN_OPERATION_FIELDS.STYLE, operation.style)
  restyled(design, DASHBOARD_DESIGN_OPERATION_FIELDS.DARK, operation.dark)
  if (operation.preview === null) delete design.preview
  else if (operation.preview !== undefined) design.preview = operation.preview
  if (operation.fonts === null) delete design.fonts
  else if (operation.fonts !== undefined) design.fonts = operation.fonts
  if (operation.css === null) delete design.css
  else if (operation.css !== undefined) design.css = operation.css
  return DASHBOARD_DESIGN_PAGE_SHIFTS
}

const shiftsOf = (
  design: DashboardDesignDraft,
  operation: DashboardDesignOperation,
  at: number,
): DashboardDesignShift[] => {
  switch (operation.op) {
    case DASHBOARD_DESIGN_OPERATION_KINDS.INSERT:
      return inserted(design, operation, at)
    case DASHBOARD_DESIGN_OPERATION_KINDS.UPDATE:
      return updated(design, operation, at)
    case DASHBOARD_DESIGN_OPERATION_KINDS.MOVE:
      return moved(design, operation, at)
    case DASHBOARD_DESIGN_OPERATION_KINDS.REMOVE:
      return removed(design, operation, at)
    case DASHBOARD_DESIGN_OPERATION_KINDS.DUPLICATE:
      return duplicated(design, operation, at)
    default:
      return paged(design, operation)
  }
}

const shiftedTrail = (
  trail: DashboardDesignTrail,
  shifts: DashboardDesignShift[],
): DashboardDesignTrail | null => {
  const shift = shifts.find(
    ({ from, deep }) =>
      from.every((part, depth) => trail[depth] === part) && (deep || trail.length === from.length),
  )
  return shift ? [...shift.to, ...trail.slice(shift.from.length)] : null
}

const problemOf = (issue: ZodIssue, at: number, shifts: DashboardDesignShift[]): string => {
  const head = [DASHBOARD_DESIGN_OPERATIONS_FIELD, at]
  if (!shiftedTrail(issue.path, shifts)) {
    return `${head.join('.')}: ${inputProblemText(issue, { root: DASHBOARD_DESIGN_FIELD })}`
  }
  return inputProblemText(
    designIssueAt(issue, (trail) => [...head, ...(shiftedTrail(trail, shifts) ?? trail)]),
  )
}

const refusedBy = (error: ZodError, at: number, shifts: DashboardDesignShift[]): DashboardError => {
  const [first] = error.issues
  return invalidBecause(
    first ? problemOf(first, at, shifts) : `${DASHBOARD_DESIGN_OPERATIONS_FIELD}.${at}`,
  )
}

export const designAfter = (
  design: DashboardDesign,
  operations: DashboardDesignOperation[],
): DashboardDesignDraft => {
  let held: DashboardDesignDraft = structuredClone(design)
  for (const [at, operation] of operations.entries()) {
    const shifts = shiftsOf(held, operation, at)
    const checked = designInput.safeParse(held)
    if (!checked.success) throw refusedBy(checked.error, at, shifts)
    held = checked.data
  }
  return held
}
