import type { ImageCrop } from '@/ts/common/ImageCrop'
import type { BookingBackgroundType } from '@/ts/bookings/BookingBackgroundType'
import type { RequestScope } from '@/ts/core/RequestScope'

export type BookingBackgroundOptions = RequestScope & {
    contentType?: BookingBackgroundType
    crop?: ImageCrop
}