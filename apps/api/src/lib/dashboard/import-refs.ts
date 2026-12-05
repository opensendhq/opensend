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
  for (const source of valuesOf(DASHBOARD_IMPORT_SOURCE_IDS)) {
    const ref = await store.get(
      DASHBOARD_COLLECTIONS.IMPORT_REFS,
      workspaceId,
      importRefId(source, kind, externalId),
    )
    if (ref?.localId) return ref.localId
  }
  return null
}
