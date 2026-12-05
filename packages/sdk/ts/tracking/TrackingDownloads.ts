export type TrackingDownloads = {
    shares: number
    downloaded: number
    downloadRate: number
    totalDownloads: number
    byDay: Array<{ day: string, downloads: number }>
    topFiles: Array<{ shareId: string, filename: string, downloadCount: number }>
}