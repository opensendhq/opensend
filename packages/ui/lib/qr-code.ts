import { QR_CODE_OPTIONS } from '#ui/constants/ui'
import type { QrCodeShape } from '#ui/types/interfaces/ui'
import { encode } from 'uqr'

export const qrCodeShapeOf = (value: string): QrCodeShape => {
  const { size, data } = encode(value, QR_CODE_OPTIONS)
  const path = data
    .flatMap((row, y) => row.flatMap((dark, x) => (dark ? [`M${x} ${y}h1v1h-1z`] : [])))
    .join('')
  return { size, path }
}
