import { QR_CODE_CLASS } from '#ui/constants/ui'
import { qrCodeShapeOf } from '#ui/lib/qr-code'
import type { QrCodeProps } from '#ui/types/interfaces/ui'
import { cn } from '#ui/lib/utils'
import { useMemo } from 'react'

export function QrCode({ value, label, className }: QrCodeProps) {
  const shape = useMemo(() => qrCodeShapeOf(value), [value])

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${shape.size} ${shape.size}`}
      shapeRendering="crispEdges"
      className={cn(QR_CODE_CLASS, className)}
    >
      <path fill="currentColor" d={shape.path} />
    </svg>
  )
}
