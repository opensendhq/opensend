import {
  DASHBOARD_DESIGN_CLASS_LONG,
  DASHBOARD_DESIGN_CLASS_PROBLEM,
  DASHBOARD_DESIGN_CLASS_RESERVED,
} from '@/constants/dashboard-design-devices'
import { designBlockAt, designPathOfId } from '@/lib/dashboard-design'
import {
  DASHBOARD_DESIGN_CLASS_MAX,
  DASHBOARD_DESIGN_CLASS_NAMES,
  DASHBOARD_DESIGN_CLASS_SEPARATOR,
  DASHBOARD_DESIGN_DEVICES,
  DASHBOARD_DESIGN_RULE_PREFIX,
} from '@repo/api/constants/dashboard-design'
import type { DashboardDesignBlock } from '@repo/api/types/interfaces/dashboard-design'
import type { DashboardDesignDevice } from '@repo/api/types/types/dashboard-design'
import { WHITESPACE_RUN } from '@repo/ui/constants/lib'
import { EMAIL_PREVIEW_DEVICES } from '@repo/ui/constants/mail'
import type { EmailPreviewDevice } from '@repo/ui/types/types/mail'

export const designDeviceOf = (device: EmailPreviewDevice): DashboardDesignDevice =>
  device === EMAIL_PREVIEW_DEVICES.PHONE
    ? DASHBOARD_DESIGN_DEVICES.PHONE
    : DASHBOARD_DESIGN_DEVICES.DESKTOP

export const designShownOn = (
  body: DashboardDesignBlock[],
  id: string | null,
): DashboardDesignDevice | null => {
  const path = id ? designPathOfId(body, id) : null
  if (!path) return null
  for (let depth = 1; depth <= path.length; depth += 1) {
    const only = designBlockAt(body, path.slice(0, depth))?.only
    if (only) return only
  }
  return null
}

export const designHiddenOn = (
  body: DashboardDesignBlock[],
  id: string | null,
  device: EmailPreviewDevice,
): DashboardDesignDevice | null => {
  const only = designShownOn(body, id)
  return only && only !== designDeviceOf(device) ? only : null
}

export const designClassTidy = (value: string): string =>
  value.trim().split(WHITESPACE_RUN).filter(Boolean).join(DASHBOARD_DESIGN_CLASS_SEPARATOR)

export const designClassProblem = (value: string): string | null => {
  const names = designClassTidy(value)
  if (!names) return null
  if (names.length > DASHBOARD_DESIGN_CLASS_MAX) return DASHBOARD_DESIGN_CLASS_LONG()
  if (!DASHBOARD_DESIGN_CLASS_NAMES.test(names)) return DASHBOARD_DESIGN_CLASS_PROBLEM()
  return names
    .split(DASHBOARD_DESIGN_CLASS_SEPARATOR)
    .some((name) => name.startsWith(DASHBOARD_DESIGN_RULE_PREFIX))
    ? DASHBOARD_DESIGN_CLASS_RESERVED()
    : null
}
