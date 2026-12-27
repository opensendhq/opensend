import { DASHBOARD_IMPORT_REF_SEPARATOR } from '#api/constants/dashboard-imports'
import { DASHBOARD_COLLECTIONS, DASHBOARD_IMPORT_SOURCE_IDS } from '#api/constants/dashboard-sets'
import { valuesOf } from '#api/constants/sets'
import type { DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardImportResource } from '#api/types/types/dashboard-sets'

export const importRefId = (source: string, kind: string, externalId: string): string =>
  [source, kind, externalId].join(DASHBOARD_IMPORT_REF_SEPARATOR)

export const importedIdOf = async (
  store: DashboardStore,
  workspaceId: string,
  kind: DashboardImportResource,
  externalId: string,
): Promise<string | null> => {
  const ids = valuesOf(DASHBOARD_IMPORT_SOURCE_IDS).map((source) =>
    importRefId(source, kind, externalId),
  )
  const refs = await store.getMany(DASHBOARD_COLLECTIONS.IMPORT_REFS, workspaceId, ids)
  const held = new Map(refs.map((ref) => [ref.id, ref.localId]))
  return ids.map((id) => held.get(id)).find(Boolean) ?? null
}
