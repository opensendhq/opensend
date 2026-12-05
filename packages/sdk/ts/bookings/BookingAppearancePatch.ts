import type { BookingAppearance } from '@/ts/bookings/BookingAppearance'
import type { BrandingFontsUpdate } from '@/ts/branding/BrandingFontsUpdate'

export type BookingAppearancePatch = Partial<Omit<BookingAppearance, 'fonts' | 'backgroundImage'>> & {
    fonts?: BrandingFontsUpdate
}