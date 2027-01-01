import { SITE_TOOLS, siteToolPath } from '@/constants/site-tools'
import type { SiteLinkCell } from '@/types/interfaces/site'
import type { SiteTool } from '@/types/interfaces/site-tools'
import type { SiteToolId } from '@/types/types/site-tools'

export const siteToolOf = (id: SiteToolId): SiteTool =>
  SITE_TOOLS.find((tool) => tool.id === id) ?? SITE_TOOLS[0]!

export const siteToolAt = (path: string): SiteTool | undefined =>
  SITE_TOOLS.find((tool) => siteToolPath(tool.id) === path)

export const siteToolCell = (tool: SiteTool): SiteLinkCell => ({
  id: tool.id,
  to: siteToolPath(tool.id),
  title: tool.title(),
  lede: tool.lede(),
  icon: tool.icon,
})

export const siteToolCells = (): SiteLinkCell[] => SITE_TOOLS.map(siteToolCell)

export const siteToolsBeside = (id: SiteToolId): SiteLinkCell[] =>
  SITE_TOOLS.filter((tool) => tool.id !== id).map(siteToolCell)
