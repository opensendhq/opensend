import {
  dashboardMethods,
  dashboardSdkMethods,
  dashboardToolMethods,
} from '#api/lib/dashboard/methods'
import { dashboardOpenApi } from '#api/lib/dashboard/openapi'

const written = new Map<string | null, string>()

export const openApiText = (siteUrl: string | null): string => {
  const known = written.get(siteUrl)
  if (known !== undefined) return known
  const text = JSON.stringify(
    dashboardOpenApi(dashboardMethods(), dashboardToolMethods(), dashboardSdkMethods(), siteUrl),
  )
  written.set(siteUrl, text)
  return text
}
