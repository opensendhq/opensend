import type {
  DashboardDownloadFailure,
  DashboardDownloadedImage,
  DashboardFontTypes,
  DashboardHostedKinds,
  DashboardImageCopied,
  DashboardImageFaults,
  DashboardImageOrigins,
  DashboardImageRow,
  DashboardImageStatuses,
  DashboardImageTypes,
} from '#api/types/interfaces/dashboard-images'

export type DashboardImageStatus = DashboardImageStatuses[keyof DashboardImageStatuses]

export type DashboardImageOrigin = DashboardImageOrigins[keyof DashboardImageOrigins]

export type DashboardImageType = DashboardImageTypes[keyof DashboardImageTypes]

export type DashboardFontType = DashboardFontTypes[keyof DashboardFontTypes]

export type DashboardHostedType = DashboardImageType | DashboardFontType

export type DashboardHostedKind = DashboardHostedKinds[keyof DashboardHostedKinds]

export type DashboardImageFault = DashboardImageFaults[keyof DashboardImageFaults]

export type DashboardDownload = DashboardDownloadedImage | DashboardDownloadFailure

export type DashboardImageOutcome = DashboardImageCopied | DashboardDownloadFailure

export type DashboardImageChange = Pick<
  DashboardImageRow,
  'kind' | 'status' | 'key' | 'type' | 'size' | 'reason' | 'attempts' | 'dueAt'
>

export type DashboardBytes = Uint8Array<ArrayBuffer>

export type DashboardFileBody = ReadableStream<Uint8Array> | DashboardBytes

export type DashboardImageFetch = (url: string, init: RequestInit) => Promise<Response>
