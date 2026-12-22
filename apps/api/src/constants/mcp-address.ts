import { API_PATHS } from '#api/constants/api-paths'
import { PRODUCT_API_URL, PRODUCT_MCP_URL } from '#api/constants/product-config'

export const MCP_HOST_ROUTES: Record<string, string> = {
  [API_PATHS.ROOT]: API_PATHS.DASHBOARD_MCP,
  [API_PATHS.OAUTH_RESOURCE_METADATA]: API_PATHS.OAUTH_RESOURCE_METADATA_MCP,
  [API_PATHS.OAUTH_SERVER_METADATA]: API_PATHS.OAUTH_SERVER_METADATA,
  [API_PATHS.MCP_FAVICON]: API_PATHS.MCP_FAVICON,
}

export const MCP_HOST_ONLY_PATHS: string[] = [
  API_PATHS.DASHBOARD_MCP,
  API_PATHS.OAUTH_RESOURCE_METADATA_MCP,
  API_PATHS.MCP_FAVICON,
]

export const resourceMetadataAddressOf = (resource: string): string => {
  const { origin, pathname } = new URL(resource)
  const path = pathname === API_PATHS.ROOT ? '' : pathname
  return `${origin}${API_PATHS.OAUTH_RESOURCE_METADATA}${path}`
}

export const mcpAddressOf = (apiUrl: string): string =>
  apiUrl === PRODUCT_API_URL ? PRODUCT_MCP_URL : `${apiUrl}${API_PATHS.DASHBOARD_MCP}`
