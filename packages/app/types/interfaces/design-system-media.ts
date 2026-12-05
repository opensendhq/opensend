export interface DesignSystemMediaAttachment {
  id: string
  name: string
  size: number
  file: File | null
}

export interface DesignSystemMediaPhoto {
  name: string
  type: string
  width: number
  height: number
}

export interface DesignSystemMediaPreviewProps {
  file: File
  alt: string
  className?: string
}
