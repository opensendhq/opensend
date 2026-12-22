import { API_PATHS } from '#api/constants/api-paths'
import { MCP_HOST_ONLY_PATHS, MCP_HOST_ROUTES } from '#api/constants/mcp-address'
import { PRODUCT_API_HOST, PRODUCT_MCP_HOST } from '#api/constants/product-config'
import { getPath } from 'hono/utils/url'

export const isMcpPath = (path: string): boolean =>
  path === API_PATHS.DASHBOARD_MCP || path === API_PATHS.DASHBOARD_MCP_BEFORE

export const apiRouteOf = (request: Request): string => {
  const path = getPath(request)
  const { host } = new URL(request.url)
  if (host === PRODUCT_MCP_HOST) return MCP_HOST_ROUTES[path] ?? API_PATHS.ROOT
  return host === PRODUCT_API_HOST && MCP_HOST_ONLY_PATHS.includes(path) ? API_PATHS.ROOT : path
}
