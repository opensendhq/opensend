export type TemplateAnalyticsResource = {
    object: 'template_analytics'
    templateId: string
    sends: number
    matched: number
    trackedForOpens: number
    trackedForClicks: number
    opened: number
    clicked: number
    openRate: number
    clickRate: number
    totalOpens: number
    totalClicks: number
    bySource: Array<{ source: string, sends: number }>
    byDay: Array<{
        day: string
        sent: number
        trackedForOpens: number
        trackedForClicks: number
        opened: number
        clicked: number
    }>
    byVersion: Array<{
        version: number
        sends: number
        trackedForOpens: number
        trackedForClicks: number
        opened: number
        clicked: number
    }>
    recent: Array<{
        id: string
        version: number
        source: string
        createdAt: string
        matched: boolean
        opens: boolean
        clicks: boolean
        openCount: number
        clickCount: number
    }>
    lifetime: { sends: number, testSends: number, firstAt: string | null, lastAt: string | null }
}