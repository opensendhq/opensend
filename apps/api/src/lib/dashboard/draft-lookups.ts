import { DASHBOARD_COLLECTIONS, DASHBOARD_MODES } from '#api/constants/dashboard-sets'
import { askedOnce, begun } from '#api/lib/dashboard/ask-once'
import { contactsByEmail } from '#api/lib/dashboard/contact-rows'
import type { emailSendInput } from '#api/lib/dashboard/email-input'
import { sandboxDomainOf } from '#api/lib/dashboard/sandbox'
import { senderDomainName, sendingDomainOf } from '#api/lib/dashboard/sender'
import { publishedTemplateOf } from '#api/lib/dashboard/template-named'
import type {
  DashboardContext,
  DashboardSendingDomain,
  DashboardTemplateRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardTopicRow } from '#api/types/interfaces/dashboard-people'
import type { DashboardDraftLookups } from '#api/types/interfaces/dashboard-trips'
import type { z } from 'zod'

export const manyOf = (value: string | string[] | undefined): string[] => {
  if (value === undefined) return []
  return Array.isArray(value) ? value : [value]
}

export const senderAsked = (
  context: DashboardContext,
  { domains }: DashboardDraftLookups,
  from: string,
): Promise<DashboardSendingDomain> =>
  askedOnce(domains, senderDomainName(from), () =>
    context.actor.mode === DASHBOARD_MODES.TEST
      ? sandboxDomainOf(context, from)
      : sendingDomainOf(context, from),
  )

export const templateAsked = (
  { store, actor }: DashboardContext,
  { templates }: DashboardDraftLookups,
  id: string,
): Promise<DashboardTemplateRow | null> =>
  askedOnce(templates, id, () => publishedTemplateOf(store, actor.workspaceId, id))

export const topicAsked = (
  { store, actor }: DashboardContext,
  { topics }: DashboardDraftLookups,
  id: string,
): Promise<DashboardTopicRow | null> =>
  askedOnce(topics, id, () => store.get(DASHBOARD_COLLECTIONS.TOPICS, actor.workspaceId, id))

export const draftLookups = (
  context: DashboardContext,
  letters: z.output<typeof emailSendInput>[],
): DashboardDraftLookups => {
  const topical = letters.filter((letter) => letter.topicId)
  const lookups: DashboardDraftLookups = {
    domains: new Map(),
    templates: new Map(),
    topics: new Map(),
    contacts: begun(
      contactsByEmail(
        context.store,
        context.actor.workspaceId,
        topical.flatMap(({ to, cc, bcc }) => [...manyOf(to), ...manyOf(cc), ...manyOf(bcc)]),
      ),
    ),
  }
  for (const { from, template, topicId } of letters) {
    if (template) templateAsked(context, lookups, template.id)
    if (from) senderAsked(context, lookups, from)
    if (topicId) topicAsked(context, lookups, topicId)
  }
  return lookups
}
