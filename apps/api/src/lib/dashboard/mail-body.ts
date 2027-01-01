import { DASHBOARD_BODY_KEY_JOIN, DASHBOARD_BODY_KEY_ROOT } from '#api/constants/dashboard-bodies'
import type { DashboardLetterParts, DashboardPorts } from '#api/types/interfaces/dashboard'
import type { DashboardFilesPort } from '#api/types/interfaces/dashboard-images'

export const bodiesPrefixOf = (workspaceId: string): string =>
  [DASHBOARD_BODY_KEY_ROOT, workspaceId, ''].join(DASHBOARD_BODY_KEY_JOIN)

export const bodyRead = async (
  files: Pick<DashboardFilesPort, 'get'>,
  key: string,
): Promise<DashboardLetterParts | null> => {
  const file = await files.get(key)
  return file ? ((await new Response(file.body).json()) as DashboardLetterParts) : null
}

export const removeBodiesOf = async (
  ports: Pick<DashboardPorts, 'files'>,
  workspaceId: string,
): Promise<number> => (await ports.files?.removeUnder(bodiesPrefixOf(workspaceId))) ?? 0
