import type {
  DashboardApiSection,
  DesignSystemApiOperation,
  DesignSystemApiResource,
} from '@/types/interfaces/design-system-api'
import {
  DASHBOARD_API_ID_FIELD,
  DASHBOARD_API_ID_SLOT,
  DASHBOARD_API_LEADING_SLASH,
} from '@/constants/dashboard-api'
import type { DesignSystemApiParams, DesignSystemApiValue } from '@/types/types/design-system-api'
import { DOCS_RESOURCES } from '@/constants/docs-resources.generated'
import type { DashboardApiMethod } from '@/types/types/dashboard-api'

const isShown = (value: unknown): value is DesignSystemApiValue =>
  typeof value === 'string' ||
  typeof value === 'number' ||
  typeof value === 'boolean' ||
  (Array.isArray(value) && value.every((item) => typeof item === 'string'))

const paramsOf = (sample: Record<string, unknown>): DesignSystemApiParams | undefined => {
  const shown = Object.entries(sample).filter(
    (entry): entry is [string, DesignSystemApiValue] =>
      entry[0] !== DASHBOARD_API_ID_FIELD && isShown(entry[1]),
  )
  return shown.length > 0 ? Object.fromEntries(shown) : undefined
}

const inSdk = (name: string): boolean =>
  DOCS_RESOURCES.some((resource) =>
    resource.methods.some((method) => method.name === name && method.sdk),
  )

const operationOf = (method: DashboardApiMethod): DesignSystemApiOperation => {
  const id = method.sample[DASHBOARD_API_ID_FIELD]
  const target = typeof id === 'string' ? id : undefined
  return {
    id: method.name,
    title: method.title,
    ask: method.ask,
    method: method.http.method,
    path: method.http.path
      .replace(DASHBOARD_API_ID_SLOT, target ?? DASHBOARD_API_ID_SLOT)
      .replace(DASHBOARD_API_LEADING_SLASH, ''),
    call: method.call,
    namespace: method.namespace,
    target,
    params: paramsOf(method.sample),
    tool: method.tool,
    sdk: inSdk(method.name),
  }
}

export const dashboardApiResourceOf = (
  screen: string,
  section: DashboardApiSection,
  methods: DashboardApiMethod[],
): DesignSystemApiResource => ({
  id: screen,
  title: section.title,
  namespace: section.namespaces[0] ?? screen,
  operations: section.namespaces.flatMap((namespace) =>
    methods.filter((method) => method.namespace === namespace).map(operationOf),
  ),
})
