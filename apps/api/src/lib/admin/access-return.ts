import { ADMIN_APP_PATHS } from '#api/constants/admin-app-paths'

export const adminAccessReturnUrl = (appOrigin: string, to: string | undefined): string => {
  const home = new URL(appOrigin)
  if (!to?.startsWith(ADMIN_APP_PATHS.HOME)) return home.href
  try {
    const target = new URL(to, home)
    if (target.origin !== home.origin) return home.href
    return `${home.origin}${target.pathname}${target.search}${target.hash}`
  } catch {
    return home.href
  }
}
