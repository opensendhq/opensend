import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_INBOX_NOTHING,
  DASHBOARD_LABEL_COLORS,
  DASHBOARD_LABELS_MAX,
} from '#api/constants/dashboard-inboxes'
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
} from '#api/constants/dashboard-sets'
import { changedRow } from '#api/lib/dashboard/changed-row'
import { notFound, refused } from '#api/lib/dashboard/errors'
import { inboxNamed } from '#api/lib/dashboard/inbox-access'
import { byInbox, byLabel, labelColor, labelName } from '#api/lib/dashboard/inbox-input'
import { inboxLabelOf, inboxLabelView } from '#api/lib/dashboard/inbox-views'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { removedOf } from '#api/lib/dashboard/page'
import { removedView } from '#api/lib/dashboard/schemas'
import { mayReadMail } from '#api/lib/dashboard/tool-preview'
import type { DashboardContext } from '#api/types/interfaces/dashboard'
import type { DashboardToolPreview } from '#api/types/interfaces/dashboard-surfaces'
import type { DashboardInboxLabel, DashboardInboxRow } from '#api/types/interfaces/dashboard-inboxes'
import type { z } from 'zod'

export const labelCreateInput = byInbox.extend({
  name: labelName.describe('The name of the label, 64 characters at most. No two labels share one.'),
  color: labelColor
    .optional()
    .describe('Its colour, as a hex colour such as `#2563EB`. Without it one is picked.'),
})

export const labelUpdateInput = byLabel
  .extend({
    name: labelName.optional().describe('The new name.'),
    color: labelColor.optional().describe('The new colour, as a hex colour such as `#2563EB`.'),
  })
  .refine(({ name, color }) => name !== undefined || color !== undefined, DASHBOARD_INBOX_NOTHING)

const labelsChanged = async (
  { store, ports }: DashboardContext,
  known: DashboardInboxRow,
  change: (labels: DashboardInboxLabel[]) => DashboardInboxLabel[],
): Promise<void> => {
  const changed = await changedRow(store, DASHBOARD_COLLECTIONS.INBOXES, {
    known,
    read: () => store.get(DASHBOARD_COLLECTIONS.INBOXES, known.workspaceId, known.id),
    change: (row) => {
      const now = ports.now()
      return { ...row, updatedAt: now, editedAt: now, labels: change(row.labels) }
    },
  })
  if (!changed) throw notFound(DASHBOARD_OBJECTS.INBOX, known.id)
}

const refuseTaken = (labels: DashboardInboxLabel[], name: string, own?: string): void => {
  const same = name.toLowerCase()
  if (labels.some((label) => label.id !== own && label.name.toLowerCase() === same)) {
    throw refused(DASHBOARD_REFUSALS.LABEL_TAKEN)
  }
}

const colorFor = (labels: DashboardInboxLabel[]): string => {
  const used = new Set(labels.map(({ color }) => color))
  const free = DASHBOARD_LABEL_COLORS.find((color) => !used.has(color))
  return free ?? DASHBOARD_LABEL_COLORS[labels.length % DASHBOARD_LABEL_COLORS.length] ?? ''
}

export const createLabel = async (
  context: DashboardContext,
  { id, name, color }: z.output<typeof labelCreateInput>,
) => {
  const { ports } = context
  const inbox = await inboxNamed(context, id)
  const made: DashboardInboxLabel = {
    id: ports.id(DASHBOARD_ID_PREFIXES.LABEL),
    name,
    color: color ?? '',
    createdAt: ports.now(),
  }
  await labelsChanged(context, inbox, (labels) => {
    refuseTaken(labels, name)
    if (labels.length >= DASHBOARD_LABELS_MAX) throw refused(DASHBOARD_REFUSALS.LABEL_LIMIT)
    made.color = color ?? colorFor(labels)
    return [...labels, { ...made }]
  })
  return inboxLabelOf(made)
}

export const updateLabel = async (
  context: DashboardContext,
  { id, label: labelId, name, color }: z.output<typeof labelUpdateInput>,
) => {
  const inbox = await inboxNamed(context, id)
  let shown: DashboardInboxLabel | null = null
  await labelsChanged(context, inbox, (labels) => {
    const held = labels.find((label) => label.id === labelId)
    if (!held) throw notFound(DASHBOARD_OBJECTS.INBOX_LABEL, labelId)
    if (name !== undefined) refuseTaken(labels, name, labelId)
    const next = { ...held, name: name ?? held.name, color: color ?? held.color }
    shown = next
    return labels.map((label) => (label.id === labelId ? next : label))
  })
  if (!shown) throw notFound(DASHBOARD_OBJECTS.INBOX_LABEL, labelId)
  return inboxLabelOf(shown)
}

export const removeLabelPreview = async (
  context: DashboardContext,
  { id, label: labelId }: z.output<typeof byLabel>,
): Promise<DashboardToolPreview> => {
  const { labels, address } = await inboxNamed(context, id)
  const held = labels.find((label) => label.id === labelId)
  if (!held) throw notFound(DASHBOARD_OBJECTS.INBOX_LABEL, labelId)
  return {
    pinned: {},
    shown: mayReadMail(context) ? { name: held.name, inbox: address } : {},
  }
}

export const removeLabel = async (
  context: DashboardContext,
  { id, label: labelId }: z.output<typeof byLabel>,
) => {
  const inbox = await inboxNamed(context, id)
  await labelsChanged(context, inbox, (labels) => {
    const left = labels.filter((label) => label.id !== labelId)
    if (left.length === labels.length) throw notFound(DASHBOARD_OBJECTS.INBOX_LABEL, labelId)
    return left
  })
  return removedOf(DASHBOARD_OBJECTS.INBOX_LABEL, labelId)
}

export const labelsCreate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.LABELS,
  call: DASHBOARD_CALLS.CREATE,
  title: 'Create label',
  description:
    'Makes a label for the threads of one inbox, such as Billing. An inbox takes 100 labels at most, and `inboxes.get` lists them.',
  ask: 'Create a red label Urgent in the inbox inb_01.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.EMAILS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_INBOX_LABELS },
  input: labelCreateInput,
  output: inboxLabelView,
  sample: { id: 'inb_01', name: 'Refund', color: '#DC2626' },
  run: createLabel,
})

export const labelsUpdate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.LABELS,
  call: DASHBOARD_CALLS.UPDATE,
  title: 'Update label',
  description: 'Changes the name or the colour of a label, on every thread that has it.',
  ask: 'Rename the label lbl_01 to Invoices.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.EMAILS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.PATCH, path: API_PATHS.DASHBOARD_INBOX_LABEL },
  input: labelUpdateInput,
  output: inboxLabelView,
  sample: { id: 'inb_01', label: 'lbl_01', name: 'Invoices' },
  run: updateLabel,
})

export const labelsRemove = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.LABELS,
  call: DASHBOARD_CALLS.REMOVE,
  title: 'Delete label',
  description: 'Deletes a label and takes it off every thread. The threads stay.',
  ask: 'Delete the label lbl_01 of the inbox inb_01.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.EMAILS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_INBOX_LABEL },
  input: byLabel,
  output: removedView,
  sample: { id: 'inb_01', label: 'lbl_01' },
  asToolPreview: removeLabelPreview,
  run: removeLabel,
})
