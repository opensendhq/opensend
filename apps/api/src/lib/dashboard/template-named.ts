import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_IMPORT_RESOURCES,
  DASHBOARD_TEMPLATE_STATUSES,
} from '#api/constants/dashboard-sets'
import { importedIdOf } from '#api/lib/dashboard/import-refs'
import type { DashboardStore, DashboardTemplateRow } from '#api/types/interfaces/dashboard'

const templateNamed = async (
  store: DashboardStore,
  workspaceId: string,
  name: string,
): Promise<DashboardTemplateRow | null> => {
  const [direct, [aliased], imported] = await Promise.all([
    store.get(DASHBOARD_COLLECTIONS.TEMPLATES, workspaceId, name),
    store.rows(DASHBOARD_COLLECTIONS.TEMPLATES, {
      workspaceId,
      filters: { alias: name },
      limit: 1,
      offset: 0,
    }),
    importedIdOf(store, workspaceId, DASHBOARD_IMPORT_RESOURCES.TEMPLATES, name),
  ])
  if (direct || aliased || !imported) return direct ?? aliased ?? null
  return store.get(DASHBOARD_COLLECTIONS.TEMPLATES, workspaceId, imported)
}

export const publishedTemplateOf = async (
  store: DashboardStore,
  workspaceId: string,
  id: string,
): Promise<DashboardTemplateRow | null> => {
  const own = id.startsWith(`${DASHBOARD_ID_PREFIXES.TEMPLATE}_`)
    ? await store.get(DASHBOARD_COLLECTIONS.TEMPLATES, workspaceId, id)
    : null
  const row = own ?? (await templateNamed(store, workspaceId, id))
  return row?.status === DASHBOARD_TEMPLATE_STATUSES.PUBLISHED ? row : null
}
