import type { ImageCrop } from '@/ts'

import { IMAGE_CROP_DECIMALS, IMAGE_CROP_SEPARATOR, QUERY_KEYS } from '@/data/runtime'

const Side = (value: number): string =>
    typeof value === 'number' ? String(Number(value.toFixed(IMAGE_CROP_DECIMALS))) : String(value)

export const CropQuery = (crop: ImageCrop | undefined) => ({
    [QUERY_KEYS.CROP]: crop ? [crop.x, crop.y, crop.width, crop.height].map(Side).join(IMAGE_CROP_SEPARATOR) : undefined
})