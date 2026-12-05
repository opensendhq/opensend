import type { ImageCrop } from '@/ts/common/ImageCrop'
import type { ContactPhotoType } from '@/ts/contacts/ContactPhotoType'
import type { RequestScope } from '@/ts/core/RequestScope'

export type AccountPhotoOptions = RequestScope & {
    contentType?: ContactPhotoType
    crop?: ImageCrop
}