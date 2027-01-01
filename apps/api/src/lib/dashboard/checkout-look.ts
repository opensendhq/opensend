import { DASHBOARD_SYSTEM_DARK, DASHBOARD_SYSTEM_LIGHT } from '#api/constants/dashboard-system-mail'
import type { DashboardCheckoutLook, DashboardPorts } from '#api/types/interfaces/dashboard'
import { COLOR_THEME_PARAM, COLOR_THEMES } from '#api/constants/settings'
import { systemBrandOf } from '#api/lib/dashboard/system-mail'

const isAskedInDark = (request: Request | undefined): boolean =>
  request !== undefined &&
  new URL(request.url).searchParams.get(COLOR_THEME_PARAM) === COLOR_THEMES.DARK

export const checkoutLookOf = (
  ports: Pick<DashboardPorts, 'appUrl'>,
  request?: Request,
): DashboardCheckoutLook => {
  const { logo, logoDark } = systemBrandOf(ports)
  const { button } = DASHBOARD_SYSTEM_LIGHT
  return isAskedInDark(request)
    ? { ground: DASHBOARD_SYSTEM_DARK.page, button, logo: logoDark }
    : { ground: DASHBOARD_SYSTEM_LIGHT.page, button, logo }
}
