import type { DashboardDesignVisibilities } from '@/types/interfaces/dashboard-design-panels'
import type { DashboardDesignVisibility } from '@/types/types/dashboard-design-panels'
import { Desktop, DeviceMobile, Devices, Moon, Sun } from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'
import {
  DASHBOARD_DESIGN_CLASS_MAX,
  DASHBOARD_DESIGN_DEVICES,
  DASHBOARD_DESIGN_RULE_PREFIX,
} from '@repo/api/constants/dashboard-design'
import type { DashboardDesignDevice } from '@repo/api/types/types/dashboard-design'
import { m } from '@repo/messages/paraglide/messages'
import { EMAIL_FRAME_SCHEMES } from '@repo/ui/constants/mail'
import type { EmailFrameScheme } from '@repo/ui/types/types/mail'
import type { SegmentedTabItem } from '@repo/ui/types/types/ui'

export const DASHBOARD_DESIGN_SCHEME_ITEMS = (): SegmentedTabItem<EmailFrameScheme>[] => [
  {
    value: EMAIL_FRAME_SCHEMES.LIGHT,
    label: m['dashboard.designDevices.designSchemeItems.light.label'](),
    icon: Sun,
  },
  {
    value: EMAIL_FRAME_SCHEMES.DARK,
    label: m['dashboard.designDevices.designSchemeItems.dark.label'](),
    icon: Moon,
  },
]

export const DASHBOARD_DESIGN_SCHEME_LABEL = (): string =>
  m['dashboard.designDevices.designSchemeLabel']()

export const DASHBOARD_DESIGN_VISIBILITIES: DashboardDesignVisibilities = {
  ALL: 'all',
  DESKTOP: 'desktop',
  PHONE: 'phone',
}

export const DASHBOARD_DESIGN_VISIBILITY_ITEMS =
  (): SegmentedTabItem<DashboardDesignVisibility>[] => [
    {
      value: DASHBOARD_DESIGN_VISIBILITIES.ALL,
      label: m['dashboard.designDevices.designVisibilityItems.all.label'](),
      icon: Devices,
    },
    {
      value: DASHBOARD_DESIGN_VISIBILITIES.DESKTOP,
      label: m['dashboard.designDevices.designVisibilityItems.desktop.label'](),
      icon: Desktop,
    },
    {
      value: DASHBOARD_DESIGN_VISIBILITIES.PHONE,
      label: m['dashboard.designDevices.designVisibilityItems.phone.label'](),
      icon: DeviceMobile,
    },
  ]

export const DASHBOARD_DESIGN_VISIBILITY_DEVICES: Record<
  DashboardDesignVisibility,
  DashboardDesignDevice | undefined
> = {
  [DASHBOARD_DESIGN_VISIBILITIES.ALL]: undefined,
  [DASHBOARD_DESIGN_VISIBILITIES.DESKTOP]: DASHBOARD_DESIGN_DEVICES.DESKTOP,
  [DASHBOARD_DESIGN_VISIBILITIES.PHONE]: DASHBOARD_DESIGN_DEVICES.PHONE,
}

export const DASHBOARD_DESIGN_DEVICE_VISIBILITIES: Record<
  DashboardDesignDevice,
  DashboardDesignVisibility
> = {
  [DASHBOARD_DESIGN_DEVICES.DESKTOP]: DASHBOARD_DESIGN_VISIBILITIES.DESKTOP,
  [DASHBOARD_DESIGN_DEVICES.PHONE]: DASHBOARD_DESIGN_VISIBILITIES.PHONE,
}

export const DASHBOARD_DESIGN_SECTION_PHONE = (): string =>
  m['dashboard.designDevices.designSectionPhone']()

export const DASHBOARD_DESIGN_LABEL_SHOW_ON = (): string =>
  m['dashboard.designDevices.designLabelShowOn']()

export const DASHBOARD_DESIGN_LABEL_STACK = (): string =>
  m['dashboard.designDevices.designLabelStack']()

export const DASHBOARD_DESIGN_ONLY_LABELS: Record<DashboardDesignDevice, () => string> = {
  [DASHBOARD_DESIGN_DEVICES.DESKTOP]: () => m['dashboard.designDevices.designOnlyLabels.desktop'](),
  [DASHBOARD_DESIGN_DEVICES.PHONE]: () => m['dashboard.designDevices.designOnlyLabels.phone'](),
}

export const DASHBOARD_DESIGN_ONLY_ICONS: Record<DashboardDesignDevice, Icon> = {
  [DASHBOARD_DESIGN_DEVICES.DESKTOP]: Desktop,
  [DASHBOARD_DESIGN_DEVICES.PHONE]: DeviceMobile,
}

export const DASHBOARD_DESIGN_HIDDEN_NOTES: Record<DashboardDesignDevice, () => string> = {
  [DASHBOARD_DESIGN_DEVICES.DESKTOP]: () =>
    m['dashboard.designDevices.designHiddenNotes.desktop'](),
  [DASHBOARD_DESIGN_DEVICES.PHONE]: () => m['dashboard.designDevices.designHiddenNotes.phone'](),
}

export const DASHBOARD_DESIGN_SECTION_ADVANCED = (): string =>
  m['dashboard.designDevices.designSectionAdvanced']()

export const DASHBOARD_DESIGN_CLASS_LABEL = (): string =>
  m['dashboard.designDevices.designClassLabel']()

export const DASHBOARD_DESIGN_CLASS_PLACEHOLDER: string = 'hero-title'

export const DASHBOARD_DESIGN_CLASS_HINT = (): string =>
  m['dashboard.designDevices.designClassHint']({ designRulePrefix: DASHBOARD_DESIGN_RULE_PREFIX })

export const DASHBOARD_DESIGN_CLASS_PROBLEM = (): string =>
  m['dashboard.designDevices.designClassProblem']()

export const DASHBOARD_DESIGN_CLASS_RESERVED = (): string =>
  m['dashboard.designDevices.designClassReserved']({
    designRulePrefix: DASHBOARD_DESIGN_RULE_PREFIX,
  })

export const DASHBOARD_DESIGN_CLASS_LONG = (): string =>
  m['dashboard.designDevices.designClassLong']({ designClassMax: DASHBOARD_DESIGN_CLASS_MAX })
