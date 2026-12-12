import type { DashboardDesignImagePlace } from '@/types/interfaces/dashboard-design'
import type { DashboardApiImage } from '@/types/types/dashboard-api'
import type { DashboardImageCopyState } from '@/types/types/dashboard-images'
import type { ImageFitNote } from '@repo/ui/types/interfaces/image-fit'
import type {
  DashboardImageOrigin,
  DashboardImageStatus,
} from '@repo/api/types/types/dashboard-images'
import type { ReactNode, RefObject } from 'react'

export interface DashboardImageCopyStates {
  IDLE: 'idle'
  COPYING: 'copying'
  READY: 'ready'
  FAILED: 'failed'
}

export interface DashboardImageCopy {
  state: DashboardImageCopyState
  reason: string
  reaches: boolean
  retry: () => void
}

export interface DashboardImageHosting {
  connected: boolean
  on: boolean
}

export interface DashboardImageItem {
  id: string
  source: string
  origin: DashboardImageOrigin
  address: string
  host: string
  path: string
  status: DashboardImageStatus
  url: string | null
  size: string
  reason: string
}

export interface DashboardImageThumb {
  value: string
  shown: string
  name: string
}

export interface DashboardImageUploadProblem {
  scope: string
  text: string
}

export interface UseDashboardImageUploadOptions {
  scope: string
  announce?: boolean
  onUploaded?: (image: DashboardApiImage) => void
}

export interface DashboardImageUpload {
  fileRef: RefObject<HTMLInputElement | null>
  accept: string
  busy: boolean
  problem: string
  choose: () => void
  take: (files: File[]) => Promise<void>
  takeOne: (file: File | undefined) => Promise<void>
}

export interface DashboardImageSent {
  ok: true
  image: DashboardApiImage
  change: ImageFitNote | null
}

export interface DashboardImageUnsent {
  ok: false
  name: string
  message: string
  description: string
  line: string
}

export interface DashboardImageNotice {
  failed: boolean
  title: string
  description: string
}

export interface DashboardDesignImageNoteProps {
  state: DashboardImageCopyState
  children: ReactNode
}

export interface DashboardDesignImageThumbsProps {
  label: string
  items: readonly DashboardImageThumb[]
  current: string
  onPick: (src: string) => void
}

export interface DashboardDesignImageHostingProps {
  place: DashboardDesignImagePlace
  loaded: boolean
  others: readonly string[]
  onPick: (src: string) => void
  children: ReactNode
}

export interface DashboardDesignImageCopyProps {
  address: string | null
  seen: boolean
}

export interface DashboardDesignImageLibraryProps {
  current: string
  onPick: (src: string) => void
  onUpload: () => void
  uploading: boolean
}

export interface DashboardImagesDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onPick?: (src: string) => void
}
