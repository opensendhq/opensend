import { Desktop, DeviceMobile, Moon, Sun } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { EMAIL_FRAME_SCHEMES, EMAIL_PREVIEW_DEVICES } from '@repo/ui/constants/mail'
import type {
  EmailPreviewBoardOption,
  EmailPreviewBoardView,
} from '@repo/ui/types/interfaces/mail'
import type { EmailFrameScheme, EmailPreviewDevice } from '@repo/ui/types/types/mail'

export const DASHBOARD_PREVIEW_DEVICES = (): EmailPreviewBoardOption<EmailPreviewDevice>[] => [
  {
    value: EMAIL_PREVIEW_DEVICES.DESKTOP,
    label: m['dashboard.preview.devices.desktop.label'](),
    icon: Desktop,
  },
  {
    value: EMAIL_PREVIEW_DEVICES.PHONE,
    label: m['dashboard.preview.devices.phone.label'](),
    icon: DeviceMobile,
  },
]

export const DASHBOARD_PREVIEW_SCHEMES = (): EmailPreviewBoardOption<EmailFrameScheme>[] => [
  {
    value: EMAIL_FRAME_SCHEMES.LIGHT,
    label: m['dashboard.preview.schemes.light.label'](),
    icon: Sun,
  },
  {
    value: EMAIL_FRAME_SCHEMES.DARK,
    label: m['dashboard.preview.schemes.dark.label'](),
    icon: Moon,
  },
]

export const DASHBOARD_PREVIEW_FIRST_VIEW: EmailPreviewBoardView = {
  device: EMAIL_PREVIEW_DEVICES.DESKTOP,
  scheme: EMAIL_FRAME_SCHEMES.LIGHT,
}

export const DASHBOARD_PREVIEW_SCHEME_LABEL = (): string => m['dashboard.preview.schemeLabel']()

export const DASHBOARD_PREVIEW_DARK_NOTE = (): string => m['dashboard.preview.darkNote']()

export const DASHBOARD_PREVIEW_PLAIN_NOTE = (): string => m['dashboard.preview.plainNote']()

export const DASHBOARD_PREVIEW_DARK_RULE: RegExp = /prefers-color-scheme\s*:\s*dark/i

export const previewNote = (html: string): string =>
  DASHBOARD_PREVIEW_DARK_RULE.test(html) ? DASHBOARD_PREVIEW_DARK_NOTE() : DASHBOARD_PREVIEW_PLAIN_NOTE()
