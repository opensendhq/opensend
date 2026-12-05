import type { DesignSystemMediaPreviewProps } from '@/types/interfaces/design-system-media'
import { useCallback } from 'react'

export function DesignSystemMediaPreview({ file, alt, className }: DesignSystemMediaPreviewProps) {
  const show = useCallback(
    (node: HTMLImageElement | null) => {
      if (!node) return
      const url = URL.createObjectURL(file)
      node.src = url
      return () => URL.revokeObjectURL(url)
    },
    [file],
  )

  return <img ref={show} alt={alt} className={className} />
}
