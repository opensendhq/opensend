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
import { EMAIL_FRAME_SCHEMES } from '@repo/ui/constants/mail'
import type { EmailFrameScheme } from '@repo/ui/types/types/mail'
import type { SegmentedTabItem } from '@repo/ui/types/types/ui'

export const DASHBOARD_DESIGN_SCHEME_ITEMS: SegmentedTabItem<EmailFrameScheme>[] = [
  { value: EMAIL_FRAME_SCHEMES.LIGHT, label: 'Light', icon: Sun },
  { value: EMAIL_FRAME_SCHEMES.DARK, label: 'Dark', icon: Moon },
]

export const DASHBOARD_DESIGN_SCHEME_LABEL: string = 'Colours of the canvas'

export const DASHBOARD_DESIGN_VISIBILITIES: DashboardDesignVisibilities = {
  ALL: 'all',
  DESKTOP: 'desktop',
  PHONE: 'phone',
}

export const DASHBOARD_DESIGN_VISIBILITY_ITEMS: SegmentedTabItem<DashboardDesignVisibility>[] = [
  { value: DASHBOARD_DESIGN_VISIBILITIES.ALL, label: 'All devices', icon: Devices },
  { value: DASHBOARD_DESIGN_VISIBILITIES.DESKTOP, label: 'Desktop only', icon: Desktop },
  { value: DASHBOARD_DESIGN_VISIBILITIES.PHONE, label: 'Phone only', icon: DeviceMobile },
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

export const DASHBOARD_DESIGN_SECTION_PHONE: string = 'Phone'

export const DASHBOARD_DESIGN_LABEL_SHOW_ON: string = 'Show on'

export const DASHBOARD_DESIGN_LABEL_STACK: string = 'Stack columns on a phone'

export const DASHBOARD_DESIGN_ONLY_LABELS: Record<DashboardDesignDevice, string> = {
  [DASHBOARD_DESIGN_DEVICES.DESKTOP]: 'Shows on desktop only',
  [DASHBOARD_DESIGN_DEVICES.PHONE]: 'Shows on phones only',
}

export const DASHBOARD_DESIGN_ONLY_ICONS: Record<DashboardDesignDevice, Icon> = {
  [DASHBOARD_DESIGN_DEVICES.DESKTOP]: Desktop,
  [DASHBOARD_DESIGN_DEVICES.PHONE]: DeviceMobile,
}

export const DASHBOARD_DESIGN_HIDDEN_NOTES: Record<DashboardDesignDevice, string> = {
  [DASHBOARD_DESIGN_DEVICES.DESKTOP]:
    'The selected block shows on desktop only, so it is not on the canvas now. Switch to the desktop view to see it.',
  [DASHBOARD_DESIGN_DEVICES.PHONE]:
    'The selected block shows on phones only, so it is not on the canvas now. Switch to the phone view to see it.',
}

export const DASHBOARD_DESIGN_SECTION_ADVANCED: string = 'Advanced'

export const DASHBOARD_DESIGN_CLASS_LABEL: string = 'Class names'

export const DASHBOARD_DESIGN_CLASS_PLACEHOLDER: string = 'hero-title'

export const DASHBOARD_DESIGN_CLASS_HINT: string = `Names for your custom CSS, with a space between them. Names that start with ${DASHBOARD_DESIGN_RULE_PREFIX} are kept for the email.`

export const DASHBOARD_DESIGN_CLASS_PROBLEM: string =
  'A name is letters, digits, hyphens and underscores, and starts with a letter.'

export const DASHBOARD_DESIGN_CLASS_RESERVED: string = `Names that start with ${DASHBOARD_DESIGN_RULE_PREFIX} are kept for the rules of the email. Pick another start.`

export const DASHBOARD_DESIGN_CLASS_LONG: string = `Keep this to ${DASHBOARD_DESIGN_CLASS_MAX} characters.`
