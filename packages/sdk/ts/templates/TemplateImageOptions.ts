import type { ImageCrop } from '@/ts/common/ImageCrop'
import type { RequestScope } from '@/ts/core/RequestScope'
import type { TemplateImageType } from '@/ts/templates/TemplateImageType'

export type TemplateImageOptions = RequestScope & {
    contentType?: TemplateImageType
    crop?: ImageCrop
}