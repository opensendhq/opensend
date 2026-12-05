import type { BookingTheme } from '@/ts/bookings/BookingTheme'
import type { BrandingFonts } from '@/ts/branding/BrandingFonts'

export type BookingAppearance = {
    accent: string
    theme: BookingTheme
    showAvatar: boolean
    background: string
    fonts: BrandingFonts
    backgroundImage: string | null
}