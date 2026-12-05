import type { BrandingFonts } from '@/ts/branding/BrandingFonts'
import type { BrandingImages } from '@/ts/branding/BrandingImages'
import type { LoginBackground } from '@/ts/branding/LoginBackground'

export type BrandingResource = {
    object: 'branding'
    editable: boolean
    images: BrandingImages
    fonts: BrandingFonts
    loginBackground: LoginBackground | null
}