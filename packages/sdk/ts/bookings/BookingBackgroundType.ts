import type { BrandImageTypes } from '@/data/constants/Branding'
import type { BrandImageType } from '@/ts/branding/BrandImageType'

export type BookingBackgroundType = Exclude<BrandImageType, BrandImageTypes['SVG']>