import type { LoginBackgroundKind } from '@/ts/branding/LoginBackgroundKind'
import type { LoginBackgroundPreset } from '@/ts/branding/LoginBackgroundPreset'
import type { LoginLogo } from '@/ts/branding/LoginLogo'

export type LoginBackgroundInput = {
    kind: LoginBackgroundKind
    preset?: LoginBackgroundPreset | null
    color?: string | null
    logo?: LoginLogo | null
}