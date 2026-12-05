import type { BrandingFontsUpdate } from '@/ts/branding/BrandingFontsUpdate'
import type { LoginBackgroundInput } from '@/ts/branding/LoginBackgroundInput'

export type BrandingUpdate = {
    fonts?: BrandingFontsUpdate
    loginBackground?: LoginBackgroundInput | null
}