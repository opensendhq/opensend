import type { ImageCrop } from '@/ts/common/ImageCrop'
import type { BrandImageType } from '@/ts/branding/BrandImageType'
import type { RequestScope } from '@/ts/core/RequestScope'

export type BrandImageOptions = RequestScope & {
    contentType?: BrandImageType
    crop?: ImageCrop
}