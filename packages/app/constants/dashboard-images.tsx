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
import { m } from '@repo/messages/paraglide/messages'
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

export const DASHBOARD_IMAGE_LINKED_AS_IS = (): string => m['dashboard.images.imageLinkedAsIs']()

export const DASHBOARD_IMAGE_COPYING = (): string => m['dashboard.images.imageCopying']()

export const DASHBOARD_IMAGE_COPIED = (): string => m['dashboard.images.imageCopied']()

export const DASHBOARD_IMAGE_COPIED_LOCAL = (): string => m['dashboard.images.imageCopiedLocal']()

export const DASHBOARD_IMAGE_NOT_COPIED = (): string => m['dashboard.images.imageNotCopied']()

export const DASHBOARD_IMAGE_GONE = (): string => m['dashboard.images.imageGone']()

export const DASHBOARD_IMAGE_UNKNOWN = (): string => m['dashboard.images.imageUnknown']()

export const DASHBOARD_IMAGE_HOSTING_OFF = (): string => m['dashboard.images.imageHostingOff']()

export const DASHBOARD_IMAGE_PLAIN = (): string => m['dashboard.images.imagePlain']()

export const DASHBOARD_IMAGE_UPLOAD = (): string => m['dashboard.images.imageUpload']()

export const DASHBOARD_IMAGE_UPLOAD_INPUT = (): string => m['dashboard.images.imageUploadInput']()

export const DASHBOARD_IMAGE_UPLOADING = (): string => m['dashboard.images.imageUploading']()

export const DASHBOARD_IMAGE_UPLOADED = (): string => m['dashboard.images.imageUploaded']()

export const DASHBOARD_IMAGE_UPLOADED_LOCAL = (): string =>
  m['dashboard.images.imageUploadedLocal']()

export const DASHBOARD_IMAGE_NOT_UPLOADED = (): string => m['dashboard.images.imageNotUploaded']()

export const DASHBOARD_IMAGE_UPLOAD_FAILED = (): string => m['dashboard.images.imageUploadFailed']()

export const DASHBOARD_IMAGE_UPLOADED_TITLE = (): string =>
  m['dashboard.images.imageUploadedTitle']()

export const DASHBOARD_IMAGE_UPLOADED_DESCRIPTION = (): string =>
  m['dashboard.images.imageUploadedDescription']()

export const DASHBOARD_IMAGE_DROP_TITLE = (): string => m['dashboard.images.imageDropTitle']()

export const DASHBOARD_IMAGE_DROP_HINT = (): string =>
  m['dashboard.images.imageDropHint']({ imageMaxMegabytes: DASHBOARD_IMAGE_MAX_MEGABYTES })

export const DASHBOARD_IMAGE_SMALLER_TITLE = (): string => m['dashboard.images.imageSmallerTitle']()

export const dashboardImageSmallerDescription = (
  size: string,
  limit: string,
  width: number,
  height: number,
): string => m['dashboard.images.imageSmallerDescription']({ size, limit, width, height })

export const DASHBOARD_IMAGE_SVG_TITLE = (): string => m['dashboard.images.imageSvgTitle']()

export const dashboardImageSvgDescription = (width: number, height: number): string =>
  m['dashboard.images.imageSvgDescription']({ width, height })

export const dashboardImagesUploadedTitle = (count: number): string =>
  m['dashboard.images.uploadedTitle']({ count })

export const DASHBOARD_IMAGES_UPLOADED_DESCRIPTION = (): string =>
  m['dashboard.images.uploadedDescription']()

export const DASHBOARD_IMAGES_SMALLER_NOTE = (): string =>
  m['dashboard.images.smallerNote']({ imageMaxMegabytes: DASHBOARD_IMAGE_MAX_MEGABYTES })

export const DASHBOARD_IMAGES_SVG_NOTE = (): string => m['dashboard.images.svgNote']()

export const dashboardImagesNotUploadedTitle = (failed: number, total: number): string =>
  m['dashboard.images.notUploadedTitle']({ failed, total })

export const dashboardImageUnsentLine = (name: string, line: string): string => `${name}: ${line}`

export const DASHBOARD_IMAGES_REST_UPLOADED = (): string => m['dashboard.images.restUploaded']()

export const dashboardImageRefusedLine = (message: string): string => `${message}.`

export const dashboardImageUploadedName = (name: string): string =>
  m['dashboard.images.imageUploadedName']({ name })

export const DASHBOARD_IMAGE_LIBRARY_TITLE = (): string => m['dashboard.images.imageLibraryTitle']()

export const DASHBOARD_IMAGE_LIBRARY_EMPTY = (): string => m['dashboard.images.imageLibraryEmpty']()

export const DASHBOARD_IMAGE_LIBRARY_EMPTY_HINT = (): string =>
  m['dashboard.images.imageLibraryEmptyHint']()

export const DASHBOARD_IMAGE_LIBRARY_LOADING = (): string =>
  m['dashboard.images.imageLibraryLoading']()

export const DASHBOARD_IMAGE_MANAGE = (): string => m['dashboard.images.imageManage']()

export const dashboardImageLibraryRest = (shown: number, total: number): string =>
  m['dashboard.images.imageLibraryRest']({ shown, total })

export const DASHBOARD_IMAGES_TITLE = (): string => m['dashboard.images.title']()

export const DASHBOARD_IMAGES_DESCRIPTION = (): string => m['dashboard.images.description']()

export const DASHBOARD_IMAGES_SEARCH = (): string => m['dashboard.images.search']()

export const DASHBOARD_IMAGES_SEARCH_PLACEHOLDER = (): string =>
  m['dashboard.images.searchPlaceholder']()

export const DASHBOARD_IMAGES_NOUN = (): string => m['dashboard.images.noun']()

export const DASHBOARD_IMAGES_CLOSE = (): string => m['common.actions.close']()

export const DASHBOARD_IMAGES_EMPTY = (): DataTableSlot => ({
  icon: ImagesSquare,
  title: DASHBOARD_IMAGE_LIBRARY_EMPTY(),
  description: DASHBOARD_IMAGE_LIBRARY_EMPTY_HINT(),
})

export const DASHBOARD_IMAGES_NO_MATCH = (): DataTableSlot => ({
  icon: MagnifyingGlass,
  title: m['dashboard.images.noMatch.title'](),
  description: m['dashboard.images.noMatch.description'](),
})

export const DASHBOARD_IMAGE_NO_SIZE: string = '-'

export const DASHBOARD_IMAGE_LOOKS = (): Record<DashboardImageStatus, DashboardStatusLook> => ({
  [DASHBOARD_IMAGE_STATUSES.PENDING]: {
    label: m['dashboard.images.imageLooks.pending.label'](),
    badge: 'warning',
  },
  [DASHBOARD_IMAGE_STATUSES.READY]: {
    label: m['dashboard.images.imageLooks.ready.label'](),
    badge: 'success',
  },
  [DASHBOARD_IMAGE_STATUSES.FAILED]: {
    label: m['dashboard.images.imageLooks.failed.label'](),
    badge: 'danger',
  },
})

export const DASHBOARD_IMAGE_UPLOADED_LOOK = (): DashboardStatusLook => ({ label: m['dashboard.images.imageUploadedLook.label'](), badge: 'success' })

const lookOf = (row: DashboardImageItem): DashboardStatusLook =>
  row.origin === DASHBOARD_IMAGE_ORIGINS.UPLOAD && row.status === DASHBOARD_IMAGE_STATUSES.READY
    ? DASHBOARD_IMAGE_UPLOADED_LOOK()
    : DASHBOARD_IMAGE_LOOKS()[row.status]

export const DASHBOARD_IMAGE_THUMB_CLASS: string =
  'bg-muted size-9 shrink-0 overflow-hidden rounded-md border object-cover'

export const DASHBOARD_IMAGE_THUMB_EMPTY_CLASS: string =
  'bg-muted text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-md border'

export const DASHBOARD_IMAGE_COLUMNS = (): DataColumn<DashboardImageItem>[] => [
  {
    id: 'image',
    header: m['dashboard.images.imageColumns.image.header'](),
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
    header: m['dashboard.images.imageColumns.status.header'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => <Badge variant={lookOf(row).badge}>{lookOf(row).label}</Badge>,
  },
  {
    id: 'size',
    header: m['dashboard.images.imageColumns.size.header'](),
    kind: DATA_CELL_KINDS.TEXT,
    width: 'w-[88px]',
    hideBelow: DATA_HIDE_BELOWS.SM,
    cell: (row) => row.size,
  },
]

export const DASHBOARD_IMAGE_USE = (): string => m['dashboard.images.imageUse']()

export const DASHBOARD_IMAGE_REMOVE = (): string => m['dashboard.images.imageRemove']()

export const dashboardImageActions = (host: string): string =>
  m['dashboard.images.imageActions']({ host })

export const dashboardUploadActions = (name: string): string =>
  m['dashboard.images.uploadActions']({ name })

export const DASHBOARD_IMAGE_REMOVE_TITLE = (): string => m['dashboard.images.imageRemoveTitle']()

export const DASHBOARD_IMAGE_REMOVE_DESCRIPTION = (): string =>
  m['dashboard.images.imageRemoveDescription']()

export const DASHBOARD_IMAGE_REMOVE_UPLOAD_DESCRIPTION = (): string =>
  m['dashboard.images.imageRemoveUploadDescription']()

export const DASHBOARD_IMAGE_REMOVE_ACTION = (): string => m['dashboard.images.imageRemoveAction']()

export const DASHBOARD_IMAGE_REMOVED_TITLE = (): string => m['dashboard.images.imageRemovedTitle']()

export const DASHBOARD_IMAGE_REMOVED_DESCRIPTION = (): string =>
  m['dashboard.images.imageRemovedDescription']()

export const DASHBOARD_IMAGE_REMOVED_UPLOAD_DESCRIPTION = (): string =>
  m['dashboard.images.imageRemovedUploadDescription']()

export const DASHBOARD_IMAGE_REMOVE_FAILED = (): string => m['dashboard.images.imageRemoveFailed']()

export const DASHBOARD_IMAGE_RETRIED_TITLE = (): string => m['dashboard.images.imageRetriedTitle']()

export const DASHBOARD_IMAGE_RETRIED_DESCRIPTION = (): string =>
  m['dashboard.images.imageRetriedDescription']()

export const DASHBOARD_IMAGE_RETRY_FAILED = (): string => m['dashboard.images.imageRetryFailed']()

export const DASHBOARD_IMAGE_HOSTING_LABEL = (): string => m['dashboard.images.imageHostingLabel']()

export const DASHBOARD_IMAGE_HOSTING_HINT = (): string => m['dashboard.images.imageHostingHint']()

export const DASHBOARD_IMAGE_HOSTING_WARNING = (): string =>
  m['dashboard.images.imageHostingWarning']()

export const DASHBOARD_IMAGE_HOSTING_UNCONNECTED = (): string =>
  m['dashboard.images.imageHostingUnconnected']()

export const DASHBOARD_IMAGE_HOSTING_ON_TITLE = (): string =>
  m['dashboard.images.imageHostingOnTitle']()

export const DASHBOARD_IMAGE_HOSTING_ON_DESCRIPTION = (): string =>
  m['dashboard.images.imageHostingOnDescription']()

export const DASHBOARD_IMAGE_HOSTING_OFF_TITLE = (): string =>
  m['dashboard.images.imageHostingOffTitle']()

export const DASHBOARD_IMAGE_HOSTING_OFF_DESCRIPTION = (): string =>
  m['dashboard.images.imageHostingOffDescription']()

export const DASHBOARD_IMAGE_HOSTING_FAILED = (): string =>
  m['dashboard.images.imageHostingFailed']()
