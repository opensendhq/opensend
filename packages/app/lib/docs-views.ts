import { DOCS_FACES, DOCS_SURFACES, docsNumber } from '@/constants/docs'
import { DOCS_VIEWS } from '@/constants/docs-views'
import { docsFaceMethodPath, docsFaceMethods, docsSdkName } from '@/constants/docs-faces'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_RESOURCES } from '@/constants/docs-resources.generated'
import { DASHBOARD_CENTS_PER_DOLLAR, DASHBOARD_LIMIT_LABELS } from '@/constants/dashboard-live'
import { dashboardSettingsMoney } from '@/constants/dashboard-money'
import { dashboardLimitValue } from '@/lib/dashboard-format'
import type { DocsTableView } from '@/types/interfaces/docs'
import type { DocsFace, DocsSurface, DocsView } from '@/types/types/docs'
import {
  DASHBOARD_EXTRA_EMAILS_UNIT,
  DASHBOARD_PLAN_ORDER,
  DASHBOARD_PLANS,
  dashboardPlanMonthlyCents,
} from '@repo/api/constants/dashboard-plans'
import { DASHBOARD_BILLING_INTERVALS, DASHBOARD_KEY_ACCESS } from '@repo/api/constants/dashboard-sets'
import type { DashboardPlanOffer } from '@repo/api/types/interfaces/dashboard'
import type {
  DashboardDocsError,
  DashboardDocsMethodSummary,
} from '@repo/api/types/interfaces/dashboard-docs'
import type { DashboardBillingInterval } from '@repo/api/types/types/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'

const coded = (text: string): string => `\`${text}\``

export const docsScopesTable = (): DocsTableView => ({
  label: m['docs.tables.scopesLabel'](),
  head: [
    m['docs.tables.scope'](),
    m['docs.tables.opens'](),
    m['docs.tables.sendingKey'](),
    m['docs.tables.roles'](),
  ],
  rows: DOCS_INDEX.scopes.map((scope) => [
    coded(scope.id),
    scope.description,
    scope.access.includes(DASHBOARD_KEY_ACCESS.SENDING) ? m['docs.tables.yes']() : m['docs.tables.no'](),
    scope.roles.join(', '),
  ]),
})

export const docsErrorsTable = (label: string, errors: DashboardDocsError[]): DocsTableView => ({
  label,
  head: [m['docs.tables.code'](), m['docs.tables.status'](), m['docs.tables.meaning']()],
  rows: errors.map((error) => [coded(error.code), String(error.status), error.message]),
})

const nameOn = (surface: DocsSurface, method: DashboardDocsMethodSummary): string => {
  if (surface === DOCS_SURFACES.CLI) return method.command ?? ''
  if (surface === DOCS_SURFACES.MCP) return method.tool ?? ''
  return `${docsSdkName(method)}()`
}

const faceOn = (surface: DocsSurface): DocsFace => {
  if (surface === DOCS_SURFACES.MCP) return DOCS_FACES.MCP
  if (surface === DOCS_SURFACES.CLI) return DOCS_FACES.CLI
  return DOCS_FACES.SDK
}

const headOn = (surface: DocsSurface): string => {
  if (surface === DOCS_SURFACES.CLI) return m['docs.tables.command']()
  if (surface === DOCS_SURFACES.MCP) return m['docs.tables.tool']()
  return m['docs.tables.method']()
}

export const docsSurfaceTable = (surface: DocsSurface): DocsTableView => {
  const groups = DOCS_RESOURCES.map((resource) => ({
    resource,
    methods: docsFaceMethods(faceOn(surface), resource.methods),
  }))
  const listed = groups.filter((group) => group.methods.length > 0)
  const starts = listed.map((_, index) =>
    listed.slice(0, index).reduce((sum, group) => sum + group.methods.length, 0),
  )
  return {
    label: m['docs.tables.methodsLabel'](),
    head: [headOn(surface), m['docs.tables.does']()],
    rows: listed.flatMap((group) =>
      group.methods.map((method) => [nameOn(surface, method), method.title]),
    ),
    links: listed.flatMap((group) =>
      group.methods.map((method) =>
        docsFaceMethodPath(faceOn(surface), group.resource.id, method.call),
      ),
    ),
    groups: listed.map((group, index) => ({
      label: group.resource.title,
      start: starts[index] ?? 0,
    })),
  }
}

const monthlyText = (plan: DashboardPlanOffer, interval: DashboardBillingInterval): string =>
  dashboardSettingsMoney(dashboardPlanMonthlyCents(plan, interval) / DASHBOARD_CENTS_PER_DOLLAR)

export const docsPlansTable = (): DocsTableView => {
  const plans = DASHBOARD_PLAN_ORDER.map((id) => DASHBOARD_PLANS[id])
  const [first] = plans
  return {
    label: m['docs.tables.plansLabel'](),
    head: [m['docs.tables.limit'](), ...plans.map((plan) => plan.name)],
    rows: [
      [
        m['docs.tables.priceYear'](),
        ...plans.map((plan) => monthlyText(plan, DASHBOARD_BILLING_INTERVALS.YEAR)),
      ],
      [
        m['docs.tables.priceMonth'](),
        ...plans.map((plan) => monthlyText(plan, DASHBOARD_BILLING_INTERVALS.MONTH)),
      ],
      ...Object.keys(first?.limits ?? {}).map((limit) => [
        DASHBOARD_LIMIT_LABELS[limit]?.() ?? limit,
        ...plans.map((plan) => {
          const value = plan.limits[limit as keyof typeof plan.limits]
          return value === undefined ? m['docs.tables.unlimited']() : dashboardLimitValue(limit, value)
        }),
      ]),
      [
        m['docs.tables.pastLimit'](),
        ...plans.map((plan) =>
          plan.extraEmailCents === null
            ? m['docs.tables.stops']()
            : m['docs.tables.extraRate']({
                price: dashboardSettingsMoney(plan.extraEmailCents / DASHBOARD_CENTS_PER_DOLLAR),
                unit: docsNumber(DASHBOARD_EXTRA_EMAILS_UNIT),
              }),
        ),
      ],
      [m['docs.tables.agentPerDay'](), ...plans.map((plan) => String(plan.aiPerDay))],
      [m['docs.tables.writingPerDay'](), ...plans.map((plan) => String(plan.aiPerDay))],
      [m['docs.tables.aiStepsPerDay'](), ...plans.map((plan) => String(plan.aiStepsPerDay))],
    ],
  }
}

export const docsViewTable = (view: DocsView): DocsTableView => {
  if (view === DOCS_VIEWS.SCOPES) return docsScopesTable()
  if (view === DOCS_VIEWS.KINDS) {
    return docsErrorsTable(m['docs.tables.kindsLabel'](), DOCS_INDEX.kinds)
  }
  if (view === DOCS_VIEWS.ERRORS) {
    return docsErrorsTable(m['docs.tables.errorsLabel'](), DOCS_INDEX.errors)
  }
  if (view === DOCS_VIEWS.COMMANDS) return docsSurfaceTable(DOCS_SURFACES.CLI)
  if (view === DOCS_VIEWS.TOOLS) return docsSurfaceTable(DOCS_SURFACES.MCP)
  if (view === DOCS_VIEWS.PLANS) return docsPlansTable()
  return docsSurfaceTable(DOCS_SURFACES.SDK)
}
