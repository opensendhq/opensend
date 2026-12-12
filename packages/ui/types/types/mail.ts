import type { EmailFrameSchemes, EmailPreviewDevices } from '#ui/types/interfaces/mail'
import type { FILE_ICON_NAMES } from '#ui/constants/mail'

export type FileIconName = (typeof FILE_ICON_NAMES)[keyof typeof FILE_ICON_NAMES]

export type EmailPreviewDevice = EmailPreviewDevices[keyof EmailPreviewDevices]

export type EmailFrameScheme = EmailFrameSchemes[keyof EmailFrameSchemes]

export type EmailFrameImages = (source: string) => string | null
