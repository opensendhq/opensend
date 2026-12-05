import type {
  DashboardImageCopy,
  DashboardImageCopyStates,
  DashboardImageItem,
} from '@/types/interfaces/dashboard-images'
import type { DashboardStatusLook } from '@/types/interfaces/dashboard-lists'
import type { DashboardApiImageQuery } from '@/types/types/dashboard-api'
import { ImageBroken, ImagesSquare, MagnifyingGlass } from '@phosphor-icons/react'
import {
  DASHBOARD_IMAGE_MAX_MEGABYTES,
  DASHBOARD_IMAGE_ORIGINS,
  DASHBOARD_IMAGE_STATUSES,
} from '@repo/api/constants/dashboard-images'
import type { DashboardImageStatus } from '@repo/api/types/types/dashboard-images'
import { Badge } from '@repo/ui/components/badge'
import { DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type { DataColumn, DataTableSlot } from '@repo/ui/types/types/ui'

export const DASHBOARD_IMAGE_COPY_STATES: DashboardImageCopyStates = {
  IDLE: 'idle',
  COPYING: 'copying',
  READY: 'ready',
  FAILED: 'failed',
}

export const DASHBOARD_IMAGE_SETTLE_MS: number = 600

export const DASHBOARD_IMAGE_LIBRARY_LIMIT: number = 24

export const DASHBOARD_IMAGE_LIBRARY_QUERY: DashboardApiImageQuery = {
  status: DASHBOARD_IMAGE_STATUSES.READY,
  limit: DASHBOARD_IMAGE_LIBRARY_LIMIT,
}

export const DASHBOARD_IMAGE_COPY_KEY: string = 'dashboard-image-copy'

const idle = (): void => undefined

export const DASHBOARD_IMAGE_COPY_IDLE: DashboardImageCopy = {
  state: DASHBOARD_IMAGE_COPY_STATES.IDLE,
  reason: '',
  reaches: true,
  retry: idle,
}

export const DASHBOARD_IMAGE_COPY_BUSY: DashboardImageCopy = {
  state: DASHBOARD_IMAGE_COPY_STATES.COPYING,
  reason: '',
  reaches: true,
  retry: idle,
}

export const DASHBOARD_IMAGE_COPY_DONE: DashboardImageCopy = {
  state: DASHBOARD_IMAGE_COPY_STATES.READY,
  reason: '',
  reaches: true,
  retry: idle,
}

export const DASHBOARD_IMAGE_COPY_DONE_LOCAL: DashboardImageCopy = {
  state: DASHBOARD_IMAGE_COPY_STATES.READY,
  reason: '',
  reaches: false,
  retry: idle,
}

export const DASHBOARD_IMAGE_STATE_CLASS: string = 'flex items-start gap-1.5'

export const DASHBOARD_IMAGE_LINKED_AS_IS: string = 'Emails link the address as it is.'

export const DASHBOARD_IMAGE_COPYING: string = 'Copying this image'

export const DASHBOARD_IMAGE_COPIED: string = 'Copied. Emails link our copy.'

export const DASHBOARD_IMAGE_COPIED_LOCAL: string =
  'Copied. This API runs on a local address, so emails link the image where it is.'

export const DASHBOARD_IMAGE_NOT_COPIED: string = 'Not copied.'

export const DASHBOARD_IMAGE_GONE: string = 'Its copy was removed.'

export const DASHBOARD_IMAGE_UNKNOWN: string = 'The copy could not be made.'

export const DASHBOARD_IMAGE_HOSTING_OFF: string = 'Image hosting is off.'

export const DASHBOARD_IMAGE_PLAIN: string = 'Only https addresses are copied.'

export const DASHBOARD_IMAGE_UPLOAD: string = 'Upload'

export const DASHBOARD_IMAGE_UPLOAD_INPUT: string = 'Choose an image to upload'

export const DASHBOARD_IMAGE_UPLOADING: string = 'Uploading this image'

export const DASHBOARD_IMAGE_UPLOADED: string = 'Uploaded. Emails link this file.'

export const DASHBOARD_IMAGE_UPLOADED_LOCAL: string =
  'Uploaded. This API runs on a local address, so only this computer can open the image in an email.'

export const DASHBOARD_IMAGE_NOT_UPLOADED: string = 'Not uploaded.'

export const DASHBOARD_IMAGE_UPLOAD_FAILED: string = 'Image not uploaded'

export const DASHBOARD_IMAGE_UPLOADED_TITLE: string = 'Image uploaded'

export const DASHBOARD_IMAGE_UPLOADED_DESCRIPTION: string =
  'It is in your images now. Use it in any email.'

export const DASHBOARD_IMAGE_DROP_TITLE: string = 'Drop to upload'

export const DASHBOARD_IMAGE_DROP_HINT: string = `PNG, JPEG, GIF or WebP, ${DASHBOARD_IMAGE_MAX_MEGABYTES} MB at most`

export const dashboardImageRefusedLine = (message: string): string => `${message}.`

export const dashboardImageUploadedName = (name: string): string => `${name}, uploaded`

export const DASHBOARD_IMAGE_LIBRARY_TITLE: string = 'Your images'

export const DASHBOARD_IMAGE_LIBRARY_EMPTY: string = 'No images yet'

export const DASHBOARD_IMAGE_LIBRARY_EMPTY_HINT: string = 'Images you add show here.'

export const DASHBOARD_IMAGE_LIBRARY_LOADING: string = 'Loading your images'

export const DASHBOARD_IMAGE_MANAGE: string = 'Manage images'

export const dashboardImageLibraryRest = (shown: number, total: number): string =>
  `The newest ${shown} of ${total}. The rest are under Manage images.`

export const DASHBOARD_IMAGES_TITLE: string = 'Images'

export const DASHBOARD_IMAGES_DESCRIPTION: string = 'The images of your emails, copied or uploaded.'

export const DASHBOARD_IMAGES_SEARCH: string = 'Search images'

export const DASHBOARD_IMAGES_SEARCH_PLACEHOLDER: string = 'Search by address or name'

export const DASHBOARD_IMAGES_NOUN: string = 'images'

export const DASHBOARD_IMAGES_CLOSE: string = 'Close'

export const DASHBOARD_IMAGES_EMPTY: DataTableSlot = {
  icon: ImagesSquare,
  title: DASHBOARD_IMAGE_LIBRARY_EMPTY,
  description: DASHBOARD_IMAGE_LIBRARY_EMPTY_HINT,
}

export const DASHBOARD_IMAGES_NO_MATCH: DataTableSlot = {
  icon: MagnifyingGlass,
  title: 'No image matches',
  description: 'Try another search.',
}

export const DASHBOARD_IMAGE_NO_SIZE: string = '-'

export const DASHBOARD_IMAGE_LOOKS: Record<DashboardImageStatus, DashboardStatusLook> = {
  [DASHBOARD_IMAGE_STATUSES.PENDING]: { label: 'Copying', badge: 'warning' },
  [DASHBOARD_IMAGE_STATUSES.READY]: { label: 'Copied', badge: 'success' },
  [DASHBOARD_IMAGE_STATUSES.FAILED]: { label: 'Not copied', badge: 'danger' },
}

export const DASHBOARD_IMAGE_UPLOADED_LOOK: DashboardStatusLook = { label: 'Uploaded', badge: 'success' }

const lookOf = (row: DashboardImageItem): DashboardStatusLook =>
  row.origin === DASHBOARD_IMAGE_ORIGINS.UPLOAD && row.status === DASHBOARD_IMAGE_STATUSES.READY
    ? DASHBOARD_IMAGE_UPLOADED_LOOK
    : DASHBOARD_IMAGE_LOOKS[row.status]

export const DASHBOARD_IMAGE_THUMB_CLASS: string =
  'bg-muted size-9 shrink-0 overflow-hidden rounded-md border object-cover'

export const DASHBOARD_IMAGE_THUMB_EMPTY_CLASS: string =
  'bg-muted text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-md border'

export const DASHBOARD_IMAGE_COLUMNS: DataColumn<DashboardImageItem>[] = [
  {
    id: 'image',
    header: 'Image',
    kind: DATA_CELL_KINDS.PRIMARY,
    className: 'max-w-[300px]',
    cell: (row) => (
      <span className="flex min-w-0 items-center gap-2.5" title={row.source}>
        {row.url ? (
          <img src={row.url} alt="" loading="lazy" className={DASHBOARD_IMAGE_THUMB_CLASS} />
        ) : (
          <span className={DASHBOARD_IMAGE_THUMB_EMPTY_CLASS}>
            <ImageBroken aria-hidden className="size-4" />
          </span>
        )}
        <span className="min-w-0">
          <span className="block truncate">{row.host}</span>
          {row.path ? (
            <span className="text-muted-foreground block truncate text-xs font-normal">
              {row.path}
            </span>
          ) : null}
          {row.reason ? (
            <span className="text-muted-foreground block text-xs font-normal whitespace-normal">
              {row.reason}
            </span>
          ) : null}
        </span>
      </span>
    ),
  },
  {
    id: 'status',
    header: 'Status',
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => <Badge variant={lookOf(row).badge}>{lookOf(row).label}</Badge>,
  },
  {
    id: 'size',
    header: 'Size',
    kind: DATA_CELL_KINDS.TEXT,
    width: 'w-[88px]',
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => row.size,
  },
]

export const DASHBOARD_IMAGE_USE: string = 'Use in this email'

export const DASHBOARD_IMAGE_REMOVE: string = 'Remove'

export const dashboardImageActions = (host: string): string => `Actions for the image on ${host}`

export const dashboardUploadActions = (name: string): string => `Actions for ${name}`

export const DASHBOARD_IMAGE_REMOVE_TITLE: string = 'Remove this image?'

export const DASHBOARD_IMAGE_REMOVE_DESCRIPTION: string =
  'Its copy is deleted, so emails that were already sent stop showing it. An image an email still uses is copied again the next time that email is saved.'

export const DASHBOARD_IMAGE_REMOVE_UPLOAD_DESCRIPTION: string =
  'The file is deleted, so every email that links it stops showing it. Uploading the same file again brings it back.'

export const DASHBOARD_IMAGE_REMOVE_ACTION: string = 'Remove image'

export const DASHBOARD_IMAGE_REMOVED_TITLE: string = 'Image removed'

export const DASHBOARD_IMAGE_REMOVED_DESCRIPTION: string =
  'Its copy is deleted. Emails link the address the image came from.'

export const DASHBOARD_IMAGE_REMOVED_UPLOAD_DESCRIPTION: string =
  'The file is deleted. Emails that link it show no image.'

export const DASHBOARD_IMAGE_REMOVE_FAILED: string = 'Image not removed'

export const DASHBOARD_IMAGE_RETRIED_TITLE: string = 'Image copied'

export const DASHBOARD_IMAGE_RETRIED_DESCRIPTION: string = 'Emails link our copy from now on.'

export const DASHBOARD_IMAGE_RETRY_FAILED: string = 'Image not copied'

export const DASHBOARD_IMAGE_HOSTING_LABEL: string = 'Image hosting'

export const DASHBOARD_IMAGE_HOSTING_HINT: string =
  'We keep a copy of every image in your emails and link the copy, so an image keeps loading when it moves or disappears on its own site.'

export const DASHBOARD_IMAGE_HOSTING_WARNING: string =
  'Not recommended. An image that moves or is deleted on its own site stops loading in every email you have sent.'

export const DASHBOARD_IMAGE_HOSTING_UNCONNECTED: string =
  'Storage is not connected on this installation, so every image is linked where it is.'

export const DASHBOARD_IMAGE_HOSTING_ON_TITLE: string = 'Image hosting switched on'

export const DASHBOARD_IMAGE_HOSTING_ON_DESCRIPTION: string =
  'Images are copied as templates and broadcasts are saved, and emails link the copies.'

export const DASHBOARD_IMAGE_HOSTING_OFF_TITLE: string = 'Image hosting switched off'

export const DASHBOARD_IMAGE_HOSTING_OFF_DESCRIPTION: string =
  'Emails link every image where it is. The copies made so far are kept.'

export const DASHBOARD_IMAGE_HOSTING_FAILED: string = 'Image hosting not changed'
