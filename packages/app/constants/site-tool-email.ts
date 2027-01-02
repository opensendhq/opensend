import type { EmailFrameScheme, EmailPreviewDevice } from '@repo/ui/types/types/mail'
import { EMAIL_FRAME_SCHEMES, EMAIL_PREVIEW_DEVICES } from '@repo/ui/constants/mail'
import { Desktop, DeviceMobile, Moon, Sun } from '@phosphor-icons/react'
import type { SegmentedTabItem } from '@repo/ui/types/types/ui'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_TOOL_EMAIL_NARROW_QUERY: string = '(max-width: 767px)'

export const SITE_TOOL_EMAIL_DRAWN_MOST: number = 1_048_576

export const SITE_TOOL_EMAIL_PICTURES_MOST: number = 50_331_648

export const SITE_TOOL_EMAIL_PICTURE_MARK: string = 'data:,email-picture-'

export const SITE_TOOL_EMAIL_PICTURE_PLACE: RegExp = /data:,email-picture-(\d{1,4})/g

export const SITE_TOOL_EMAIL_DROP_CLASS: string =
  'rounded-surface flex flex-col items-center gap-1 border border-dashed px-5 py-6 text-center'

export const SITE_TOOL_EMAIL_SOURCE_CLASS: string =
  'flex min-w-0 flex-col gap-5 lg:sticky lg:top-20'

export const SITE_TOOL_EMAIL_CODE_CLASS: string =
  'scroll-mt-20 font-mono leading-5 md:pointer-fine:text-xs [tab-size:2]'

export const SITE_TOOL_EMAIL_TEXT_CLASS: string =
  'rounded-surface focus-visible:ring-ring max-h-[600px] overflow-y-auto whitespace-pre-wrap border p-4 font-mono text-[13px] leading-6 outline-none [overflow-wrap:anywhere] focus-visible:ring-2 sm:p-5'

export const SITE_TOOL_EMAIL_TEXT_TYPE: string = 'text/plain;charset=utf-8'

export const SITE_TOOL_EMAIL_STAGE_CLASS: string = 'rounded-surface overflow-x-auto border sm:p-5'

export const SITE_TOOL_EMAIL_STAGE_CLASSES: Record<EmailFrameScheme, string> = {
  [EMAIL_FRAME_SCHEMES.LIGHT]: 'bg-[#f1f1f3]',
  [EMAIL_FRAME_SCHEMES.DARK]: 'bg-[#1d1d20]',
}

export const SITE_TOOL_EMAIL_FRAME_CLASS: string = 'mx-auto block h-[600px] border-0'

export const SITE_TOOL_EMAIL_GROUND_CLASSES: Record<EmailFrameScheme, string> = {
  [EMAIL_FRAME_SCHEMES.LIGHT]: 'bg-white [color-scheme:light]',
  [EMAIL_FRAME_SCHEMES.DARK]: 'bg-[#0a0a0b] [color-scheme:dark]',
}

export const SITE_TOOL_EMAIL_DEVICE_CLASSES: Record<EmailPreviewDevice, string> = {
  [EMAIL_PREVIEW_DEVICES.PHONE]: 'w-[375px] max-w-full',
  [EMAIL_PREVIEW_DEVICES.DESKTOP]: 'w-full min-w-[680px]',
}

export const SITE_TOOL_EMAIL_STYLE: string =
  'html,body{margin:0}body{min-height:100vh;box-sizing:border-box;padding:16px;font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;overflow-wrap:anywhere}:where(a[data-link]){color:LinkText;text-decoration:underline;cursor:help}:where(img:not([src])){outline:1px dashed #9ca3af;outline-offset:-1px}'

export const SITE_TOOL_EMAIL_SCHEME_STYLES: Record<EmailFrameScheme, string> = {
  [EMAIL_FRAME_SCHEMES.LIGHT]: 'html{color:#111827}',
  [EMAIL_FRAME_SCHEMES.DARK]: `:root{color-scheme:dark!important}html{color:#edeef0}`,
}

export const siteToolEmailDevices = (): SegmentedTabItem<EmailPreviewDevice>[] => [
  {
    value: EMAIL_PREVIEW_DEVICES.DESKTOP,
    label: m['site.tools.email.desktop'](),
    icon: Desktop,
  },
  {
    value: EMAIL_PREVIEW_DEVICES.PHONE,
    label: m['site.tools.email.phone'](),
    icon: DeviceMobile,
  },
]

export const siteToolEmailGrounds = (): SegmentedTabItem<EmailFrameScheme>[] => [
  { value: EMAIL_FRAME_SCHEMES.LIGHT, label: m['site.tools.email.light'](), icon: Sun },
  { value: EMAIL_FRAME_SCHEMES.DARK, label: m['site.tools.email.dark'](), icon: Moon },
]
