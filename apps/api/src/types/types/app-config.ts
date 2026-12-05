import type { AppCopyPlaceholders } from '#api/types/interfaces/app-config'

export type AppCopyPlaceholder = AppCopyPlaceholders[keyof AppCopyPlaceholders]

export type AppCopyValues = Record<AppCopyPlaceholder, string>
